import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import JSZip from 'jszip';
import {
  buildFordPlantLightAnchors,
  FORD_DIMS,
  FordSectionMode,
  FordVenueMetrics,
  FordVisibilityOptions,
} from './fordPlantSpecs';

export interface FordExportResult {
  filename: string;
  bytes: number;
  expandedInstances: number;
}

export interface FordZipExportResult {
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
  return raw.replace(/[^a-zA-Z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'FordRougeNode';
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
  staticMesh.name = sanitizeUnityName(inst.name || 'Static_ExpandedFordMesh');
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
  cloned.name = sanitizeUnityName(mat.name || 'FordRouge_Mat');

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

export function prepareFordPlantForUnityExport(
  sourceRoot: THREE.Group,
  mode: FordSectionMode,
  options: Pick<FordVisibilityOptions, 'showVehicles' | 'showRobotsAndWorkers' | 'showMezzanineAndGear'>,
): {
  exportScene: THREE.Group;
  expandedInstances: number;
  dispose: () => void;
} {
  const exportScene = new THREE.Group();
  exportScene.name =
    mode === 'interior'
      ? 'FordRouge_Dearborn_Interior_Level'
      : mode === 'exterior'
        ? 'FordRouge_Dearborn_Exterior_Shell'
        : 'FordRouge_Dearborn_Full';

  const matCache = new Map<THREE.Material, THREE.Material>();
  const createdGeos: THREE.BufferGeometry[] = [];
  let expandedInstances = 0;

  const shouldIncludeNode = (node: THREE.Object3D): boolean => {
    if (!options.showVehicles && node.name === 'Props_AssemblyLine_Vehicles') return false;
    if (!options.showRobotsAndWorkers && node.name === 'Props_Robotics_And_PlantWorkers') return false;
    if (!options.showMezzanineAndGear && node.name === 'Props_CatwalkMezzanine_And_Logistics') return false;
    if (mode === 'interior') {
      if (node.name === 'Static_Exterior_FordRougeShell') return false;
      if (node.name === 'Context_MillerRd_And_Powerhouse') return false;
    } else if (mode === 'exterior') {
      if (node.name === 'FordPlant_Interior_Root') return false;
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
      clonedMesh.name = sanitizeUnityName(mesh.name || 'FordRouge_Mesh');
      clonedMesh.position.copy(mesh.position);
      clonedMesh.rotation.copy(mesh.rotation);
      clonedMesh.scale.copy(mesh.scale);
      clonedMesh.castShadow = mesh.castShadow;
      clonedMesh.receiveShadow = mesh.receiveShadow;
      dstParent.add(clonedMesh);
      return;
    }

    const group = new THREE.Group();
    group.name = sanitizeUnityName(src.name || 'FordRouge_Group');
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

export async function exportFordPlantGlb(
  sourceRoot: THREE.Group,
  mode: FordSectionMode,
  options: Pick<FordVisibilityOptions, 'showVehicles' | 'showRobotsAndWorkers' | 'showMezzanineAndGear'>,
): Promise<FordExportResult> {
  const prepared = prepareFordPlantForUnityExport(sourceRoot, mode, options);
  try {
    const buffer = await serializeToGlbBuffer(prepared.exportScene);
    const filename =
      mode === 'interior'
        ? 'FordRouge_Dearborn_Interior_Level.glb'
        : mode === 'exterior'
          ? 'FordRouge_Dearborn_Exterior_Shell.glb'
          : 'FordRouge_Dearborn_Full.glb';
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

export function buildFordPlantUnityManifest(
  options: FordVisibilityOptions,
  metrics?: FordVenueMetrics | null,
): Record<string, unknown> {
  const anchors = buildFordPlantLightAnchors(options);
  return {
    schemaVersion: '1.0.0',
    facility: 'Ford Rouge Complex / Dearborn Assembly Plant — Final Chassis & Trim Hall',
    address: '3001 Miller Rd, Dearborn / Detroit, MI',
    unityTarget: 'Unity 6 (URP / HDRP — Progressive GPU Lightmapper)',
    scaleMeters: {
      widthX: FORD_DIMS.width,
      heightY: FORD_DIMS.sawtoothPeakY,
      depthZ: FORD_DIMS.depth,
      unitsPerMeter: 1.0,
      pivot: [0, 0, 0],
    },
    zones: [
      'Miller Rd Albert Kahn Brick & Steel-Sash Curtain Facade + Living Green Sedum Edge (110m)',
      '8-Bay North-Light Sawtooth Monitor Clerestory Roof & 108m Steel Warren Trusses',
      'West Brick Powerhouse Annex, Rail Freight Spur (3 Auto-Racks) & Twin 42m Tapered Smokestacks',
      'Dual 102m Moving Skillet Final Assembly Lines (14 Multi-Stage F-Series Trucks + Dual Powertrain Lifts)',
      '8 Articulated 6-Axis FANUC Robotics Glass & Spot-Weld Cells + Torque-Arm Stations',
      'Dual LED Quality Light Tunnel Inspection Bays & Dual Overhead Andon Scoreboards',
      '64m East Rouge Tour Catwalk Mezzanine, Glass SCADA Control Room, Tire Carousels & 4 AGVs',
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
      lightmapResolutionTexelsPerUnit: 20,
      lightmapPadding: 4,
      maxLightmapSize: 2048,
      ambientOcclusion: true,
      bounces: 3,
      reflectionProbes: 4,
    },
  };
}

export function buildFordPlantUnityBakedLightScript(): string {
  return `// FordRougeUnityBakedLightSetup.cs
// Drop into Assets/Editor/ in Unity 6 (URP or HDRP).
// 1) Automatically enables Lightmap UV2 generation on every imported FordRouge*.glb
// 2) Run Tools -> Ford Rouge Assembly -> Setup Baked Lighting Level (Unity 6)

#if UNITY_EDITOR
using System;
using System.IO;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

public class FordRougeGlbLightmapPostprocessor : AssetPostprocessor
{
    void OnPreprocessModel()
    {
        if (!assetPath.Contains("FordRouge")) return;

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

public static class FordRougeUnityBakedLightSetup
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

    [MenuItem("Tools/Ford Rouge Assembly/Setup Baked Lighting Level (Unity 6)")]
    public static void SetupSelectedFordPlantForBakedGI()
    {
        GameObject root = Selection.activeGameObject;
        if (root == null)
        {
            EditorUtility.DisplayDialog(
                "Ford Rouge Plant Setup",
                "Select your instantiated FordRouge_Dearborn GLB root GameObject in the Hierarchy first.",
                "OK"
            );
            return;
        }

        Undo.RegisterFullObjectHierarchyUndo(root, "Setup Ford Rouge Baked GI");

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
            bool isDynamic = n.StartsWith("Vehicle_") || n.StartsWith("Robot_") || n.StartsWith("Worker_");

            if (!isDynamic)
            {
                GameObjectUtility.SetStaticEditorFlags(mr.gameObject, bakedStaticFlags);
                mr.receiveGI = ReceiveGI.Lightmaps;
                mr.scaleInLightmap = n.Contains("Truss") || n.Contains("Duct") ? 0.5f : 1.0f;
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

            bool isSolid =
                n.Contains("Floor") || n.Contains("Wall") || n.Contains("Skillet") ||
                n.Contains("Catwalk") || n.Contains("Rack") || n.Contains("Tunnel");

            if (isSolid && mr.GetComponent<Collider>() == null)
            {
                mr.gameObject.AddComponent<MeshCollider>();
                colliderCount++;
            }
        }

        int spawnedLights = SpawnBakedLightsFromJson(root);
        SpawnReflectionProbes(root);

        EditorUtility.DisplayDialog(
            "Ford Rouge Plant Ready for Baked GI",
            $"Configured {staticMeshCount} Lightmap-Static meshes, {colliderCount} MeshColliders, {emissiveMatCount} BakedEmissive fixtures, {spawnedLights} Baked Lights, and 4 Reflection Probes.\\n\\nNext: Open Window -> Rendering -> Lighting and click Generate Lighting.",
            "OK"
        );
    }

    private static int SpawnBakedLightsFromJson(GameObject root)
    {
        string[] guids = AssetDatabase.FindAssets("FordRouge_Dearborn_LightAnchors");
        if (guids.Length == 0) return 0;

        string jsonPath = AssetDatabase.GUIDToAssetPath(guids[0]);
        string rawJson = File.ReadAllText(jsonPath);
        LightAnchorListWrapper wrapper = JsonUtility.FromJson<LightAnchorListWrapper>(rawJson);
        if (wrapper == null || wrapper.anchors == null) return 0;

        Transform existing = root.transform.Find("FordRouge_UnityBakedLights");
        if (existing != null) Undo.DestroyObjectImmediate(existing.gameObject);

        GameObject lightRig = new GameObject("FordRouge_UnityBakedLights");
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
        Transform existing = root.transform.Find("FordRouge_BakedReflectionProbes");
        if (existing != null) Undo.DestroyObjectImmediate(existing.gameObject);

        GameObject probeParent = new GameObject("FordRouge_BakedReflectionProbes");
        probeParent.transform.SetParent(root.transform, false);

        (string name, Vector3 pos, Vector3 size)[] specs = new[]
        {
            ("ReflectionProbe_AssemblyLinesMain", new Vector3(0f, 4.5f, 4f), new Vector3(36f, 11f, 74f)),
            ("ReflectionProbe_DualQualityTunnels", new Vector3(0f, 2.5f, -42.5f), new Vector3(26f, 5f, 16f)),
            ("ReflectionProbe_WestLogistics", new Vector3(36f, 4.5f, 0f), new Vector3(28f, 11f, 96f)),
            ("ReflectionProbe_EastCatwalk", new Vector3(-34f, 6.2f, 0f), new Vector3(28f, 11f, 96f)),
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

export function buildFordPlantUnityGuideText(): string {
  return `FORD ROUGE COMPLEX / DEARBORN ASSEMBLY PLANT — UNITY 6 BAKED LIGHTING PACKAGE
==================================================================================
Facility: Ford Motor Company — Dearborn Assembly / Rouge Complex (3001 Miller Rd, Dearborn, MI)
Scale:    1.0 Unity Unit = 1.0 Meter | Hall: 110m (W) x 16.0m Sawtooth Peak x 110m (D) | Stacks: 42.0m

FILES INCLUDED
--------------
1. FordRouge_Dearborn_Interior_Level.glb  — Dual 102m skillet assembly lines, 14 multi-stage trucks,
                                            8 FANUC robotics cells, dual LED Quality Light Tunnels,
                                            64m East Catwalk & SCADA room, 4 AGVs & tire carousels.
2. FordRouge_Dearborn_Exterior_Shell.glb  — 110m Albert Kahn red brick & steel-sash curtain wall,
                                            8 sawtooth north-light roof bays, living sedum strip,
                                            West Rail Spur (3 Auto-Racks), Powerhouse & twin 42m stacks.
3. FordRouge_Dearborn_Full.glb            — Complete combined exterior + interior plant scene.
4. FordRouge_Dearborn_LightAnchors.json   — Coordinates for 44+ high-bay LEDs, dual Quality Tunnel
                                            strips, robotics spots, catwalk lamps, and floodlights.
5. Editor/FordRougeUnityBakedLightSetup.cs — Unity 6 Editor automation script.
`;
}

export async function exportFordPlantUnityPackageZip(
  sourceRoot: THREE.Group,
  options: FordVisibilityOptions,
  metrics?: FordVenueMetrics | null,
): Promise<FordZipExportResult> {
  const zip = new JSZip();
  const modes: Array<{ mode: FordSectionMode; file: string }> = [
    { mode: 'interior', file: 'FordRouge_Dearborn_Interior_Level.glb' },
    { mode: 'exterior', file: 'FordRouge_Dearborn_Exterior_Shell.glb' },
    { mode: 'full', file: 'FordRouge_Dearborn_Full.glb' },
  ];

  let fileCount = 0;
  for (const entry of modes) {
    const prepared = prepareFordPlantForUnityExport(sourceRoot, entry.mode, options);
    try {
      const glbBuffer = await serializeToGlbBuffer(prepared.exportScene);
      zip.file(entry.file, glbBuffer);
      fileCount += 1;
    } finally {
      prepared.dispose();
    }
  }

  const anchors = buildFordPlantLightAnchors(options);
  zip.file('FordRouge_Dearborn_LightAnchors.json', JSON.stringify({ anchors }, null, 2));
  fileCount += 1;

  zip.file(
    'FordRouge_Dearborn_Manifest.json',
    JSON.stringify(buildFordPlantUnityManifest(options, metrics), null, 2),
  );
  fileCount += 1;

  zip.file('Editor/FordRougeUnityBakedLightSetup.cs', buildFordPlantUnityBakedLightScript());
  fileCount += 1;

  zip.file('UNITY6_BAKED_LIGHTING_GUIDE.txt', buildFordPlantUnityGuideText());
  fileCount += 1;

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = 'FordRouge_Dearborn_Unity6_BakedLighting_Kit.zip';
  triggerDownload(blob, filename);

  return {
    filename,
    bytes: blob.size,
    fileCount,
  };
}
