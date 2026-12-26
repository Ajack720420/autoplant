import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import JSZip from 'jszip';
import {
  buildFillmoreLightAnchors,
  FILLMORE_DIMS,
  VenueMetrics,
  VenueSectionMode,
  VenueVisibilityOptions,
} from './fillmoreSpecs';

export interface FillmoreExportResult {
  filename: string;
  bytes: number;
  expandedInstances: number;
}

export interface FillmoreZipExportResult {
  filename: string;
  bytes: number;
  fileCount: number;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function sanitizeUnityName(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'FillmoreNode';
}

/**
 * Normalizes a BufferGeometry so mergeGeometries succeeds cleanly across every expanded instance
 * (ensuring matching position, normal, uv attributes and non-indexed triangles).
 */
function normalizeGeometryForMerge(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const geo = src.index ? src.toNonIndexed() : src.clone();
  if (!geo.getAttribute('normal')) {
    geo.computeVertexNormals();
  }
  const posCount = geo.getAttribute('position').count;
  if (!geo.getAttribute('uv')) {
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(posCount * 2), 2));
  }
  // Keep only position, normal, uv so attributes match across merges and export cleanly to glTF
  for (const key of Object.keys(geo.attributes)) {
    if (key !== 'position' && key !== 'normal' && key !== 'uv') {
      geo.deleteAttribute(key);
    }
  }
  return geo;
}

/**
 * Expands a THREE.InstancedMesh into a single static merged THREE.Mesh so Unity 6
 * receives every balcony seat, marquee bulb, and cornice modillion for Baked GI lightmapping.
 */
function expandInstancedMeshToStaticMesh(inst: THREE.InstancedMesh): THREE.Mesh | null {
  const count = inst.count;
  if (count <= 0 || !inst.geometry) return null;

  const baseNorm = normalizeGeometryForMerge(inst.geometry);
  const parts: THREE.BufferGeometry[] = [];
  const mat4 = new THREE.Matrix4();

  for (let i = 0; i < count; i++) {
    inst.getMatrixAt(i, mat4);
    const part = baseNorm.clone();
    part.applyMatrix4(mat4);
    parts.push(part);
  }
  baseNorm.dispose();

  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();

  if (!merged) return null;

  const staticMesh = new THREE.Mesh(merged, inst.material);
  staticMesh.name = sanitizeUnityName(inst.name || 'Static_ExpandedInstances');
  staticMesh.position.copy(inst.position);
  staticMesh.rotation.copy(inst.rotation);
  staticMesh.scale.copy(inst.scale);
  staticMesh.castShadow = inst.castShadow;
  staticMesh.receiveShadow = inst.receiveShadow;
  return staticMesh;
}

/**
 * Converts transmissive/clearcoat materials to clean glTF 2.0 BLEND PBR materials
 * so Unity 6 URP/HDRP renders architectural glass & chandelier crystal reliably.
 */
function sanitizeMaterialForUnityGltf(
  mat: THREE.Material,
  cache: Map<THREE.Material, THREE.Material>,
): THREE.Material {
  const existing = cache.get(mat);
  if (existing) return existing;

  const cloned = mat.clone();
  cloned.name = sanitizeUnityName(mat.name || 'Fillmore_Mat');

  if (cloned instanceof THREE.MeshPhysicalMaterial) {
    // Convert physical glass/crystal into clean MeshStandardMaterial for broad Unity glTFast compatibility
    const std = new THREE.MeshStandardMaterial({
      name: cloned.name,
      color: cloned.color.clone(),
      map: cloned.map,
      normalMap: cloned.normalMap,
      roughnessMap: cloned.roughnessMap,
      emissive: cloned.emissive.clone(),
      emissiveMap: cloned.emissiveMap,
      emissiveIntensity: cloned.emissiveIntensity,
      roughness: cloned.roughness,
      metalness: cloned.metalness,
      transparent: cloned.transparent,
      opacity: cloned.transparent ? Math.max(0.28, cloned.opacity) : 1.0,
      depthWrite: !cloned.transparent,
      side: cloned.side,
    });
    cloned.dispose();
    cache.set(mat, std);
    return std;
  }

  cache.set(mat, cloned);
  return cloned;
}

/**
 * Prepares a clean, Unity 6 Baked-Lighting-ready clone of The Fillmore Detroit:
 * - Honors export mode ('full' | 'interior' | 'exterior')
 * - Strips preview stage light beam cones (and street context when exporting interior-only)
 * - Restores real PBR materials if Bake Clay preview mode was active
 * - Expands every InstancedMesh into static merged meshes for Unity Lightmap UV generation
 */
export function prepareFillmoreForUnityExport(
  sourceRoot: THREE.Group,
  mode: VenueSectionMode,
): {
  exportScene: THREE.Group;
  expandedInstances: number;
  dispose: () => void;
} {
  const exportScene = new THREE.Group();
  exportScene.name =
    mode === 'interior'
      ? 'FillmoreDetroit_Interior_Level'
      : mode === 'exterior'
        ? 'FillmoreDetroit_Exterior_Shell'
        : 'FillmoreDetroit_FullVenue';

  const matCache = new Map<THREE.Material, THREE.Material>();
  const createdGeos: THREE.BufferGeometry[] = [];
  let expandedInstances = 0;

  const shouldIncludeNode = (node: THREE.Object3D): boolean => {
    if (node.name.startsWith('Preview_')) return false;
    if (mode === 'interior') {
      if (node.name === 'Fillmore_Exterior_Root') return false;
      if (node.name === 'Context_WoodwardAve_Street') return false;
    } else if (mode === 'exterior') {
      if (node.name === 'Fillmore_Interior_Root') return false;
    }
    return true;
  };

  const cloneNodeRecursive = (src: THREE.Object3D, dstParent: THREE.Object3D) => {
    if (!shouldIncludeNode(src)) return;

    if ((src as THREE.InstancedMesh).isInstancedMesh) {
      const inst = src as THREE.InstancedMesh;
      const origMat = (inst.userData._origMat as THREE.Material | THREE.Material[] | undefined) ?? inst.material;
      const tempMat = inst.material;
      inst.material = origMat;
      const expanded = expandInstancedMeshToStaticMesh(inst);
      inst.material = tempMat;

      if (expanded) {
        expandedInstances += inst.count;
        createdGeos.push(expanded.geometry);
        expanded.material = Array.isArray(expanded.material)
          ? expanded.material.map((m) => sanitizeMaterialForUnityGltf(m, matCache))
          : sanitizeMaterialForUnityGltf(expanded.material, matCache);
        dstParent.add(expanded);
      }
      return;
    }

    if ((src as THREE.Mesh).isMesh) {
      const mesh = src as THREE.Mesh;
      const origMat = (mesh.userData._origMat as THREE.Material | THREE.Material[] | undefined) ?? mesh.material;
      const sanitizedMat = Array.isArray(origMat)
        ? origMat.map((m) => sanitizeMaterialForUnityGltf(m, matCache))
        : sanitizeMaterialForUnityGltf(origMat, matCache);

      const clonedGeo = mesh.geometry.clone();
      createdGeos.push(clonedGeo);

      const clonedMesh = new THREE.Mesh(clonedGeo, sanitizedMat);
      clonedMesh.name = sanitizeUnityName(mesh.name || 'Fillmore_Mesh');
      clonedMesh.position.copy(mesh.position);
      clonedMesh.rotation.copy(mesh.rotation);
      clonedMesh.scale.copy(mesh.scale);
      clonedMesh.castShadow = mesh.castShadow;
      clonedMesh.receiveShadow = mesh.receiveShadow;
      dstParent.add(clonedMesh);
      return;
    }

    const group = new THREE.Group();
    group.name = sanitizeUnityName(src.name || 'Fillmore_Group');
    group.position.copy(src.position);
    group.rotation.copy(src.rotation);
    group.scale.copy(src.scale);
    dstParent.add(group);

    for (const child of src.children) {
      cloneNodeRecursive(child, group);
    }
  };

  for (const child of sourceRoot.children) {
    cloneNodeRecursive(child, exportScene);
  }

  exportScene.updateMatrixWorld(true);

  const dispose = () => {
    for (const g of createdGeos) g.dispose();
    for (const m of matCache.values()) m.dispose();
    matCache.clear();
  };

  return { exportScene, expandedInstances, dispose };
}

function serializeToGlbBuffer(scene: THREE.Object3D): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      scene,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          const json = JSON.stringify(result);
          resolve(new TextEncoder().encode(json).buffer);
        }
      },
      (err) => reject(err instanceof Error ? err : new Error(String(err))),
      {
        binary: true,
        onlyVisible: false, // We explicitly filter cutaway/mode during prepareFillmoreForUnityExport
        includeCustomExtensions: false,
      },
    );
  });
}

export async function exportFillmoreGlb(
  sourceRoot: THREE.Group,
  mode: VenueSectionMode,
): Promise<FillmoreExportResult> {
  const prepared = prepareFillmoreForUnityExport(sourceRoot, mode);
  try {
    const buffer = await serializeToGlbBuffer(prepared.exportScene);
    const filename =
      mode === 'interior'
        ? 'FillmoreDetroit_Interior_Level.glb'
        : mode === 'exterior'
          ? 'FillmoreDetroit_Exterior_Shell.glb'
          : 'FillmoreDetroit_FullVenue.glb';

    const blob = new Blob([buffer], { type: 'model/gltf-binary' });
    triggerDownload(blob, filename);

    return {
      filename,
      bytes: buffer.byteLength,
      expandedInstances: prepared.expandedInstances,
    };
  } finally {
    prepared.dispose();
  }
}

export function buildFillmoreUnityManifest(
  options: VenueVisibilityOptions,
  metrics?: VenueMetrics | null,
): Record<string, unknown> {
  const anchors = buildFillmoreLightAnchors(options);
  return {
    schemaVersion: '1.0.0',
    venue: 'The Fillmore Detroit',
    address: '2115 Woodward Ave, Detroit, MI 48201',
    architecturalStyle: '1925 Italian Renaissance Revival (C. Howard Crane)',
    unityTarget: 'Unity 6 (URP / HDRP — Progressive GPU Lightmapper)',
    scaleMeters: {
      widthX: FILLMORE_DIMS.width,
      heightY: FILLMORE_DIMS.stagehouseRoofY,
      depthZ: FILLMORE_DIMS.totalDepth,
      unitsPerMeter: 1.0,
      pivot: [0, 0, 0],
    },
    configuration: {
      seatingMode: options.seatingMode,
      marqueeHeadline: options.marqueeHeadline,
      marqueeSubline: options.marqueeSubline,
      stageAccentColor: options.stageAccentColor,
      warmthIntensity: options.warmthIntensity,
    },
    geometrySummary: metrics
      ? {
          triangles: metrics.triangleCount,
          vertices: metrics.vertexCount,
          meshes: metrics.meshCount,
          staticGroups: metrics.staticGroupCount,
        }
      : null,
    bakedLightAnchorsCount: anchors.length,
    recommendedLightmapSettings: {
      lightmapper: 'Progressive GPU',
      lightmapResolutionTexelsPerUnit: 20,
      lightmapPadding: 4,
      maxLightmapSize: 2048,
      ambientOcclusion: true,
      bounces: 3,
      reflectionProbes: 3,
    },
  };
}

/**
 * Pure generator for the Unity 6 C# Editor tool that automates:
 * 1) ModelImporter Lightmap UV2 generation (generateSecondaryUV = true)
 * 2) ContributeGI + ReflectionProbeStatic flags on Static_* architecture
 * 3) BakedEmissive GI flag on marquee bulbs, sconces, and chandeliers
 * 4) Automatic walkable MeshColliders for level gameplay
 * 5) Spawning Baked Point / Spot / Area lights & Reflection Probes from FillmoreDetroit_LightAnchors.json
 */
export function buildFillmoreUnityBakedLightScript(): string {
  return `// FillmoreUnityBakedLightSetup.cs
// Drop this script into Assets/Editor/ in Unity 6 (URP or HDRP).
// 1) Automatically enables Lightmap UV2 generation on every imported FillmoreDetroit*.glb
// 2) Run Tools -> Fillmore Detroit -> Setup Baked Lighting Level (Unity 6) with the venue selected.

#if UNITY_EDITOR
using System;
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

public class FillmoreGlbLightmapPostprocessor : AssetPostprocessor
{
    void OnPreprocessModel()
    {
        if (!assetPath.Contains("FillmoreDetroit")) return;

        ModelImporter importer = assetImporter as ModelImporter;
        if (importer == null) return;

        importer.globalScale = 1.0f;
        importer.importCameras = false;
        importer.importLights = false;
        importer.generateSecondaryUV = true;
        importer.secondaryUVHardAngle = 88f;
        importer.secondaryUVPackMargin = 4f;
        importer.secondaryUVAngleDistortion = 8f;
        importer.secondaryUVAreaDistortion = 15f;
        importer.materialImportMode = ModelImporterMaterialImportMode.ImportStandard;
    }
}

public static class FillmoreUnityBakedLightSetup
{
    [Serializable]
    private class LightAnchorListWrapper
    {
        public LightAnchorData[] anchors;
    }

    [Serializable]
    private class LightAnchorData
    {
        public string id;
        public string name;
        public string zone;
        public string kind;
        public float[] position;
        public float[] direction;
        public string colorHex;
        public float intensity;
        public float range;
        public float spotAngleDeg;
        public float[] areaSize;
        public string mode;
    }

    [MenuItem("Tools/Fillmore Detroit/Setup Baked Lighting Level (Unity 6)")]
    public static void SetupSelectedFillmoreForBakedGI()
    {
        GameObject root = Selection.activeGameObject;
        if (root == null)
        {
            EditorUtility.DisplayDialog(
                "Fillmore Detroit Setup",
                "Select your instantiated FillmoreDetroit GLB root GameObject in the Hierarchy first.",
                "OK"
            );
            return;
        }

        Undo.RegisterFullObjectHierarchyUndo(root, "Setup Fillmore Detroit Baked GI");

        int staticMeshCount = 0;
        int colliderCount = 0;
        int emissiveMatCount = 0;

        StaticEditorFlags bakedStaticFlags =
            StaticEditorFlags.ContributeGI |
            StaticEditorFlags.ReflectionProbeStatic |
            StaticEditorFlags.OccluderStatic |
            StaticEditorFlags.OccludeeStatic |
            StaticEditorFlags.BatchingStatic;

        foreach (MeshRenderer mr in root.GetComponentsInChildren<MeshRenderer>(true))
        {
            string n = mr.gameObject.name;
            bool isDynamicProp = n.StartsWith("Props_") || n.StartsWith("Preview_");

            if (!isDynamicProp)
            {
                GameObjectUtility.SetStaticEditorFlags(mr.gameObject, bakedStaticFlags);
                mr.receiveGI = ReceiveGI.Lightmaps;
                mr.scaleInLightmap = n.Contains("Seats") || n.Contains("Baluster") || n.Contains("Bulb") ? 0.45f : 1.0f;
                staticMeshCount++;
            }

            // Enable BakedEmissive on all Fillmore emissive fixtures so bulbs/marquee bounce GI
            foreach (Material mat in mr.sharedMaterials)
            {
                if (mat == null) continue;
                if (mat.name.Contains("Emissive") || mat.name.Contains("Chandelier_Crystal"))
                {
                    mat.globalIlluminationFlags = MaterialGlobalIlluminationFlags.BakedEmissive;
                    emissiveMatCount++;
                }
            }

            // Add walkable MeshColliders for level exploration
            bool isWalkableOrWall =
                n.Contains("Floor") || n.Contains("Terrace") || n.Contains("Stair") ||
                n.Contains("Wall") || n.Contains("Stage") || n.Contains("Balcony") ||
                n.Contains("Mezzanine") || n.Contains("Lobby") || n.Contains("Sidewalk") ||
                n.Contains("Pillar") || n.Contains("BarCounter");

            if (isWalkableOrWall && mr.GetComponent<Collider>() == null)
            {
                mr.gameObject.AddComponent<MeshCollider>();
                colliderCount++;
            }
        }

        // Spawn Baked Lights from FillmoreDetroit_LightAnchors.json if present anywhere in Assets/
        int spawnedLights = SpawnBakedLightsFromJson(root);

        // Spawn 3 Baked Reflection Probes for metallic brass, gold leaf & polished terrazzo
        SpawnReflectionProbes(root);

        EditorUtility.DisplayDialog(
            "Fillmore Detroit Ready for Baked GI",
            $"Configured {staticMeshCount} Lightmap-Static meshes, {colliderCount} MeshColliders, {emissiveMatCount} BakedEmissive materials, {spawnedLights} Baked Lights, and 3 Reflection Probes.\\n\\nNext: Open Window -> Rendering -> Lighting and click Generate Lighting.",
            "OK"
        );
    }

    private static int SpawnBakedLightsFromJson(GameObject root)
    {
        string[] guids = AssetDatabase.FindAssets("FillmoreDetroit_LightAnchors");
        if (guids.Length == 0) return 0;

        string jsonPath = AssetDatabase.GUIDToAssetPath(guids[0]);
        string rawJson = File.ReadAllText(jsonPath);
        LightAnchorListWrapper wrapper = JsonUtility.FromJson<LightAnchorListWrapper>(rawJson);
        if (wrapper == null || wrapper.anchors == null) return 0;

        Transform existing = root.transform.Find("Fillmore_UnityBakedLights");
        if (existing != null) Undo.DestroyObjectImmediate(existing.gameObject);

        GameObject lightRig = new GameObject("Fillmore_UnityBakedLights");
        lightRig.transform.SetParent(root.transform, false);

        int count = 0;
        foreach (LightAnchorData a in wrapper.anchors)
        {
            if (a.position == null || a.position.Length < 3) continue;

            GameObject go = new GameObject(string.IsNullOrEmpty(a.name) ? a.id : a.name);
            go.transform.SetParent(lightRig.transform, false);

            // Match glTFast right-handed -> Unity left-handed X-axis convention
            go.transform.localPosition = new Vector3(-a.position[0], a.position[1], a.position[2]);

            if (a.direction != null && a.direction.Length >= 3)
            {
                Vector3 dir = new Vector3(-a.direction[0], a.direction[1], a.direction[2]);
                if (dir.sqrMagnitude > 0.001f)
                {
                    go.transform.localRotation = Quaternion.LookRotation(dir.normalized, Vector3.up);
                }
            }

            Light l = go.AddComponent<Light>();
            if (a.kind == "Spot")
            {
                l.type = LightType.Spot;
                l.spotAngle = a.spotAngleDeg > 1f ? a.spotAngleDeg : 60f;
            }
            else if (a.kind == "Area")
            {
                l.type = LightType.Rectangle;
                if (a.areaSize != null && a.areaSize.Length >= 2)
                {
                    l.areaSize = new Vector2(a.areaSize[0], a.areaSize[1]);
                }
            }
            else
            {
                l.type = LightType.Point;
            }

            if (ColorUtility.TryParseHtmlString(a.colorHex, out Color parsedCol))
            {
                l.color = parsedCol;
            }
            l.intensity = a.intensity;
            l.range = a.range;
            l.lightmapBakeType = a.mode == "Mixed" ? LightmapBakeType.Mixed : LightmapBakeType.Baked;
            l.shadows = LightShadows.Soft;
            count++;
        }

        return count;
    }

    private static void SpawnReflectionProbes(GameObject root)
    {
        Transform existing = root.transform.Find("Fillmore_BakedReflectionProbes");
        if (existing != null) Undo.DestroyObjectImmediate(existing.gameObject);

        GameObject probeParent = new GameObject("Fillmore_BakedReflectionProbes");
        probeParent.transform.SetParent(root.transform, false);

        (string name, Vector3 pos, Vector3 size)[] specs = new[]
        {
            ("ReflectionProbe_GrandLobby", new Vector3(0f, 3.2f, 12.6f), new Vector3(22f, 9f, 9f)),
            ("ReflectionProbe_AuditoriumMain", new Vector3(0f, 6.2f, -0.8f), new Vector3(24f, 16f, 20f)),
            ("ReflectionProbe_ConcertStage", new Vector3(0f, 4.6f, -12.6f), new Vector3(18f, 12f, 10f)),
        };

        foreach (var s in specs)
        {
            GameObject go = new GameObject(s.name);
            go.transform.SetParent(probeParent.transform, false);
            go.transform.localPosition = s.pos;
            ReflectionProbe rp = go.AddComponent<ReflectionProbe>();
            rp.mode = ReflectionProbeMode.Baked;
            rp.boxProjection = true;
            rp.size = s.size;
            rp.resolution = 256;
        }
    }
}
#endif
`;
}

export function buildFillmoreUnityGuideText(): string {
  return `THE FILLMORE DETROIT — UNITY 6 BAKED LIGHTING LEVEL PACKAGE
=============================================================
Address: 2115 Woodward Ave, Detroit, MI 48201 (1925 Italian Renaissance Revival)
Scale:   1.0 Unity Unit = 1.0 Meter | Footprint: 24.0m (W) x 21.8m (H) x 38.0m (D) | Pivot: (0,0,0)

FILES INCLUDED IN THIS PACKAGE
------------------------------
1. FillmoreDetroit_Interior_Level.glb  — Complete playable interior (Grand Lobby, Mezzanine, Stairs, Bar,
                                         Terraced Auditorium, Balcony & Seats, Opera Boxes, Proscenium,
                                         Concert Stage, Backstage, Coffered Dome & Crystal Chandeliers).
2. FillmoreDetroit_Exterior_Shell.glb  — Historic Woodward Ave Terra Cotta Facade, Palladian Windows,
                                         Marquee, Vertical Blade Sign, Box Office, Brick Elevations & Fly Tower.
3. FillmoreDetroit_FullVenue.glb       — Combined Exterior + Interior seamless architectural level.
4. FillmoreDetroit_LightAnchors.json   — Exact 3D coordinates, Kelvin hex colors, ranges & intensities for
                                         every baked Point, Spot, and Area light fixture.
5. Editor/FillmoreUnityBakedLightSetup.cs — Unity 6 Editor automation script.

QUICK UNITY 6 BAKED-GI WORKFLOW (3 STEPS)
-----------------------------------------
STEP 1: Install 'glTFast' (com.unity.cloud.gltfast) from Unity Package Manager if not already installed.
STEP 2: Copy 'Editor/FillmoreUnityBakedLightSetup.cs' into Assets/Editor/, and copy the GLB(s) +
        'FillmoreDetroit_LightAnchors.json' into Assets/FillmoreDetroit/.
        (The ModelImporter postprocessor automatically enables Generate Lightmap UVs / UV2!)
STEP 3: Drag 'FillmoreDetroit_Interior_Level.glb' (or FullVenue.glb) into your Scene at (0,0,0),
        select it in the Hierarchy, and click:
          Tools -> Fillmore Detroit -> Setup Baked Lighting Level (Unity 6)

This automatically marks all architecture ContributeGI, enables BakedEmissive on chandeliers/sconces/marquee,
adds walkable MeshColliders, places 3 Baked Reflection Probes, and spawns all 30+ Baked Lights!
Finally, open Window -> Rendering -> Lighting, choose Progressive GPU Lightmapper, and click Generate Lighting.
`;
}

export async function exportFillmoreUnityPackageZip(
  sourceRoot: THREE.Group,
  options: VenueVisibilityOptions,
  metrics?: VenueMetrics | null,
): Promise<FillmoreZipExportResult> {
  const zip = new JSZip();

  const modes: Array<{ mode: VenueSectionMode; file: string }> = [
    { mode: 'interior', file: 'FillmoreDetroit_Interior_Level.glb' },
    { mode: 'exterior', file: 'FillmoreDetroit_Exterior_Shell.glb' },
    { mode: 'full', file: 'FillmoreDetroit_FullVenue.glb' },
  ];

  let fileCount = 0;

  for (const entry of modes) {
    const prepared = prepareFillmoreForUnityExport(sourceRoot, entry.mode);
    try {
      const glbBuffer = await serializeToGlbBuffer(prepared.exportScene);
      zip.file(entry.file, glbBuffer);
      fileCount += 1;
    } finally {
      prepared.dispose();
    }
  }

  const anchors = buildFillmoreLightAnchors(options);
  zip.file(
    'FillmoreDetroit_LightAnchors.json',
    JSON.stringify({ anchors }, null, 2),
  );
  fileCount += 1;

  zip.file(
    'FillmoreDetroit_Manifest.json',
    JSON.stringify(buildFillmoreUnityManifest(options, metrics), null, 2),
  );
  fileCount += 1;

  zip.file('Editor/FillmoreUnityBakedLightSetup.cs', buildFillmoreUnityBakedLightScript());
  fileCount += 1;

  zip.file('UNITY6_BAKED_LIGHTING_GUIDE.txt', buildFillmoreUnityGuideText());
  fileCount += 1;

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = 'FillmoreDetroit_Unity6_BakedLighting_Kit.zip';
  triggerDownload(blob, filename);

  return {
    filename,
    bytes: blob.size,
    fileCount,
  };
}
