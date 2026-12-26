import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import JSZip from 'jszip';
import {
  buildOaklandJailLightAnchors,
  JAIL_DIMS,
  JailSectionMode,
  JailVenueMetrics,
  JailVisibilityOptions,
} from './oaklandJailSpecs';

export interface JailExportResult {
  filename: string;
  bytes: number;
  expandedInstances: number;
}

export interface JailZipExportResult {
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
  return raw.replace(/[^a-zA-Z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'OCJailNode';
}

function normalizeGeometryForMerge(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const geo = src.index ? src.toNonIndexed() : src.clone();
  if (!geo.getAttribute('normal')) {
    geo.computeVertexNormals();
  }
  const posCount = geo.getAttribute('position').count;
  if (!geo.getAttribute('uv')) {
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(posCount * 2), 2));
  }
  for (const key of Object.keys(geo.attributes)) {
    if (key !== 'position' && key !== 'normal' && key !== 'uv') {
      geo.deleteAttribute(key);
    }
  }
  return geo;
}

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
  staticMesh.name = sanitizeUnityName(inst.name || 'Static_ExpandedBars');
  staticMesh.position.copy(inst.position);
  staticMesh.rotation.copy(inst.rotation);
  staticMesh.scale.copy(inst.scale);
  staticMesh.castShadow = inst.castShadow;
  staticMesh.receiveShadow = inst.receiveShadow;
  return staticMesh;
}

function sanitizeMaterialForUnityGltf(
  mat: THREE.Material,
  cache: Map<THREE.Material, THREE.Material>,
): THREE.Material {
  const existing = cache.get(mat);
  if (existing) return existing;

  const cloned = mat.clone();
  cloned.name = sanitizeUnityName(mat.name || 'OCJail_Mat');

  if (cloned instanceof THREE.MeshPhysicalMaterial) {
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
      opacity: cloned.transparent ? Math.max(0.26, cloned.opacity) : 1.0,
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

export function prepareOaklandJailForUnityExport(
  sourceRoot: THREE.Group,
  mode: JailSectionMode,
  options: Pick<JailVisibilityOptions, 'showInmates' | 'showPropsAndGear'>,
): {
  exportScene: THREE.Group;
  expandedInstances: number;
  dispose: () => void;
} {
  const exportScene = new THREE.Group();
  exportScene.name =
    mode === 'interior'
      ? 'OaklandCountyJail_1F_Interior_Level'
      : mode === 'exterior'
        ? 'OaklandCountyJail_1F_Exterior_Shell'
        : 'OaklandCountyJail_1F_Full';

  const matCache = new Map<THREE.Material, THREE.Material>();
  const createdGeos: THREE.BufferGeometry[] = [];
  let expandedInstances = 0;

  const shouldIncludeNode = (node: THREE.Object3D): boolean => {
    if (!options.showInmates && node.name === 'Props_Detainees_InCells') return false;
    if (!options.showPropsAndGear && node.name === 'Props_BookingEquipment_And_Gear') return false;
    if (mode === 'interior') {
      if (node.name === 'Static_Exterior_OaklandJailShell') return false;
      if (node.name === 'Context_TelegraphRd_SallyPortApron') return false;
    } else if (mode === 'exterior') {
      if (node.name === 'OaklandJail_Interior_Root') return false;
    }
    return true;
  };

  const cloneRecursive = (src: THREE.Object3D, dstParent: THREE.Object3D) => {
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
      clonedMesh.name = sanitizeUnityName(mesh.name || 'OCJail_Mesh');
      clonedMesh.position.copy(mesh.position);
      clonedMesh.rotation.copy(mesh.rotation);
      clonedMesh.scale.copy(mesh.scale);
      clonedMesh.castShadow = mesh.castShadow;
      clonedMesh.receiveShadow = mesh.receiveShadow;
      dstParent.add(clonedMesh);
      return;
    }

    const group = new THREE.Group();
    group.name = sanitizeUnityName(src.name || 'OCJail_Group');
    group.position.copy(src.position);
    group.rotation.copy(src.rotation);
    group.scale.copy(src.scale);
    dstParent.add(group);

    for (const child of src.children) {
      cloneRecursive(child, group);
    }
  };

  for (const child of sourceRoot.children) {
    cloneRecursive(child, exportScene);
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
        onlyVisible: false,
        includeCustomExtensions: false,
      },
    );
  });
}

export async function exportOaklandJailGlb(
  sourceRoot: THREE.Group,
  mode: JailSectionMode,
  options: Pick<JailVisibilityOptions, 'showInmates' | 'showPropsAndGear'>,
): Promise<JailExportResult> {
  const prepared = prepareOaklandJailForUnityExport(sourceRoot, mode, options);
  try {
    const buffer = await serializeToGlbBuffer(prepared.exportScene);
    const filename =
      mode === 'interior'
        ? 'OaklandCountyJail_1F_Interior_Level.glb'
        : mode === 'exterior'
          ? 'OaklandCountyJail_1F_Exterior_Shell.glb'
          : 'OaklandCountyJail_1F_Full.glb';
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

export function buildOaklandJailUnityManifest(
  options: JailVisibilityOptions,
  metrics?: JailVenueMetrics | null,
): Record<string, unknown> {
  const anchors = buildOaklandJailLightAnchors(options);
  return {
    schemaVersion: '1.0.0',
    facility: 'Oakland County Main Jail — 1st Floor Intake, Booking & Holding',
    address: '1201 N. Telegraph Rd., Pontiac, MI 48341 (Est. 1973)',
    unityTarget: 'Unity 6 (URP / HDRP — Progressive GPU Lightmapper)',
    scaleMeters: {
      widthX: JAIL_DIMS.width,
      heightY: JAIL_DIMS.parapetY,
      depthZ: JAIL_DIMS.depth,
      unitsPerMeter: 1.0,
      pivot: [0, 0, 0],
    },
    zones: [
      'Sally Port & Security Airlock Entry',
      'Main Opening Booking Hall',
      '4 Holding Tanks & Observation Cells (Bars, Polycarbonate, Benches, Stainless Combi-Units, Phones)',
      'Armored Glass Check-In Counter (Windows 1-3) & CCTV Control Booth',
      'Mugshot Height Chart & Livescan Fingerprinting Alcove',
      'Clothing Exchange, Property Bags & Intake Showers Room',
      'Institutional Stainless-Steel Intake Bathroom',
    ],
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
      lightmapResolutionTexelsPerUnit: 24,
      lightmapPadding: 4,
      maxLightmapSize: 2048,
      ambientOcclusion: true,
      bounces: 3,
      reflectionProbes: 4,
    },
  };
}

export function buildOaklandJailUnityBakedLightScript(): string {
  return `// OaklandJailUnityBakedLightSetup.cs
// Drop into Assets/Editor/ in Unity 6 (URP or HDRP).
// 1) Automatically enables Lightmap UV2 generation on every imported OaklandCountyJail*.glb
// 2) Run Tools -> Oakland County Jail -> Setup 1st Floor Baked Lighting Level (Unity 6)

#if UNITY_EDITOR
using System;
using System.IO;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

public class OaklandJailGlbLightmapPostprocessor : AssetPostprocessor
{
    void OnPreprocessModel()
    {
        if (!assetPath.Contains("OaklandCountyJail")) return;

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

public static class OaklandJailUnityBakedLightSetup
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

    [MenuItem("Tools/Oakland County Jail/Setup 1st Floor Baked Lighting Level (Unity 6)")]
    public static void SetupSelectedJailForBakedGI()
    {
        GameObject root = Selection.activeGameObject;
        if (root == null)
        {
            EditorUtility.DisplayDialog(
                "Oakland County Jail Setup",
                "Select your instantiated OaklandCountyJail_1F GLB root GameObject in the Hierarchy first.",
                "OK"
            );
            return;
        }

        Undo.RegisterFullObjectHierarchyUndo(root, "Setup Oakland County Jail Baked GI");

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
            bool isDynamic = n.StartsWith("Dynamic_") || n.StartsWith("Detainee_") || n.StartsWith("Deputy_");

            if (!isDynamic)
            {
                GameObjectUtility.SetStaticEditorFlags(mr.gameObject, bakedStaticFlags);
                mr.receiveGI = ReceiveGI.Lightmaps;
                mr.scaleInLightmap = n.Contains("Bars") || n.Contains("Uniform") ? 0.5f : 1.0f;
                staticMeshCount++;
            }

            foreach (Material mat in mr.sharedMaterials)
            {
                if (mat == null) continue;
                if (mat.name.Contains("Emissive"))
                {
                    mat.globalIlluminationFlags = MaterialGlobalIlluminationFlags.BakedEmissive;
                    emissiveMatCount++;
                }
            }

            bool isSolidWalkableOrBarrier =
                n.Contains("Floor") || n.Contains("Wall") || n.Contains("Bench") ||
                n.Contains("Counter") || n.Contains("Bars") || n.Contains("Door") ||
                n.Contains("Partition") || n.Contains("Desk") || n.Contains("Rack") ||
                n.Contains("Combi") || n.Contains("Sink");

            if (isSolidWalkableOrBarrier && mr.GetComponent<Collider>() == null)
            {
                mr.gameObject.AddComponent<MeshCollider>();
                colliderCount++;
            }
        }

        int spawnedLights = SpawnBakedLightsFromJson(root);
        SpawnReflectionProbes(root);

        EditorUtility.DisplayDialog(
            "Oakland County Jail 1F Ready for Baked GI",
            $"Configured {staticMeshCount} Lightmap-Static meshes, {colliderCount} MeshColliders, {emissiveMatCount} BakedEmissive fixtures, {spawnedLights} Baked Lights, and 4 Reflection Probes.\\n\\nNext: Open Window -> Rendering -> Lighting and click Generate Lighting.",
            "OK"
        );
    }

    private static int SpawnBakedLightsFromJson(GameObject root)
    {
        string[] guids = AssetDatabase.FindAssets("OaklandCountyJail_1F_LightAnchors");
        if (guids.Length == 0) return 0;

        string jsonPath = AssetDatabase.GUIDToAssetPath(guids[0]);
        string rawJson = File.ReadAllText(jsonPath);
        LightAnchorListWrapper wrapper = JsonUtility.FromJson<LightAnchorListWrapper>(rawJson);
        if (wrapper == null || wrapper.anchors == null) return 0;

        Transform existing = root.transform.Find("OaklandJail_UnityBakedLights");
        if (existing != null) Undo.DestroyObjectImmediate(existing.gameObject);

        GameObject lightRig = new GameObject("OaklandJail_UnityBakedLights");
        lightRig.transform.SetParent(root.transform, false);

        int count = 0;
        foreach (LightAnchorData a in wrapper.anchors)
        {
            if (a.position == null || a.position.Length < 3) continue;

            GameObject go = new GameObject(string.IsNullOrEmpty(a.name) ? a.id : a.name);
            go.transform.SetParent(lightRig.transform, false);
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
        Transform existing = root.transform.Find("OaklandJail_BakedReflectionProbes");
        if (existing != null) Undo.DestroyObjectImmediate(existing.gameObject);

        GameObject probeParent = new GameObject("OaklandJail_BakedReflectionProbes");
        probeParent.transform.SetParent(root.transform, false);

        (string name, Vector3 pos, Vector3 size)[] specs = new[]
        {
            ("ReflectionProbe_BookingHall", new Vector3(0.2f, 1.85f, 1.8f), new Vector3(13f, 4f, 12f)),
            ("ReflectionProbe_HoldingCells", new Vector3(-9.8f, 1.85f, 1.8f), new Vector3(8f, 4f, 12f)),
            ("ReflectionProbe_ClothingRoom", new Vector3(9.6f, 1.85f, 2.0f), new Vector3(8.5f, 4f, 11f)),
            ("ReflectionProbe_IntakeBathroom", new Vector3(9.6f, 1.85f, -7.4f), new Vector3(8.5f, 4f, 8.5f)),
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

export function buildOaklandJailUnityGuideText(): string {
  return `OAKLAND COUNTY JAIL (PONTIAC, MI) — 1ST FLOOR INTAKE & BOOKING UNITY 6 PACKAGE
==============================================================================
Facility: Oakland County Sheriff's Office Main Jail (1201 N. Telegraph Rd., Pontiac, MI)
Scope:    1st Floor Intake / Booking / Holding Cells / Clothing Change / Intake Bathroom
Scale:    1.0 Unity Unit = 1.0 Meter | Footprint: 28.0m (W) x 4.85m (H) x 24.0m (D) | Pivot: (0,0,0)

FILES INCLUDED
--------------
1. OaklandCountyJail_1F_Interior_Level.glb  — Complete playable 1st floor interior (Sally Port airlock,
                                              Main Booking Hall, 4 Holding Tanks/Cells, 3 Armored Check-In
                                              Windows, CCTV Control Booth, Mugshot/Livescan, Clothing &
                                              Property Room with Intake Showers, and Stainless Bathroom).
2. OaklandCountyJail_1F_Exterior_Shell.glb  — 1973 buff-brown brick exterior & Sally Port vehicular gate.
3. OaklandCountyJail_1F_Full.glb            — Seamless Exterior + Interior combined 1st floor level.
4. OaklandCountyJail_1F_LightAnchors.json   — Exact 3D coordinates for every fluorescent ceiling troffer,
                                              cell lamp, mugshot flash, and sally port wall-pack.
5. Editor/OaklandJailUnityBakedLightSetup.cs — Unity 6 Editor automation script.

UNITY 6 BAKED LIGHTING STEPS
----------------------------
1. Install 'glTFast' (com.unity.cloud.gltfast) from Unity Package Manager.
2. Copy 'Editor/OaklandJailUnityBakedLightSetup.cs' into Assets/Editor/ and copy the GLB(s) +
   'OaklandCountyJail_1F_LightAnchors.json' into Assets/OaklandCountyJail/.
3. Drag the GLB into your Scene at (0,0,0), select it, and click:
     Tools -> Oakland County Jail -> Setup 1st Floor Baked Lighting Level (Unity 6)
4. Open Window -> Rendering -> Lighting, pick Progressive GPU Lightmapper, and click Generate Lighting.
`;
}

export async function exportOaklandJailUnityPackageZip(
  sourceRoot: THREE.Group,
  options: JailVisibilityOptions,
  metrics?: JailVenueMetrics | null,
): Promise<JailZipExportResult> {
  const zip = new JSZip();
  const modes: Array<{ mode: JailSectionMode; file: string }> = [
    { mode: 'interior', file: 'OaklandCountyJail_1F_Interior_Level.glb' },
    { mode: 'exterior', file: 'OaklandCountyJail_1F_Exterior_Shell.glb' },
    { mode: 'full', file: 'OaklandCountyJail_1F_Full.glb' },
  ];

  let fileCount = 0;
  for (const entry of modes) {
    const prepared = prepareOaklandJailForUnityExport(sourceRoot, entry.mode, options);
    try {
      const glbBuffer = await serializeToGlbBuffer(prepared.exportScene);
      zip.file(entry.file, glbBuffer);
      fileCount += 1;
    } finally {
      prepared.dispose();
    }
  }

  const anchors = buildOaklandJailLightAnchors(options);
  zip.file('OaklandCountyJail_1F_LightAnchors.json', JSON.stringify({ anchors }, null, 2));
  fileCount += 1;

  zip.file(
    'OaklandCountyJail_1F_Manifest.json',
    JSON.stringify(buildOaklandJailUnityManifest(options, metrics), null, 2),
  );
  fileCount += 1;

  zip.file('Editor/OaklandJailUnityBakedLightSetup.cs', buildOaklandJailUnityBakedLightScript());
  fileCount += 1;

  zip.file('UNITY6_BAKED_LIGHTING_GUIDE.txt', buildOaklandJailUnityGuideText());
  fileCount += 1;

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = 'OaklandCountyJail_1F_Unity6_BakedLighting_Kit.zip';
  triggerDownload(blob, filename);

  return {
    filename,
    bytes: blob.size,
    fileCount,
  };
}
