import * as THREE from 'three';
import {
  buildFordPlantLightAnchors,
  FORD_DIMS,
  FordVenueMetrics,
  FordVisibilityOptions,
} from './fordPlantSpecs';
import { FordPlantMaterials } from './fordPlantMaterials';
import { buildFordPlantExterior } from './buildFordPlantExterior';
import { buildFordPlantInterior } from './buildFordPlantInterior';

export interface BuiltFordPlant {
  root: THREE.Group;
  applyVisibilityAndLook: (opts: FordVisibilityOptions, mats: FordPlantMaterials) => void;
  computeMetrics: (opts: FordVisibilityOptions) => FordVenueMetrics;
  dispose: () => void;
}

function countGroupTrisAndVerts(obj: THREE.Object3D): { triangles: number; vertices: number; meshes: number } {
  let triangles = 0;
  let vertices = 0;
  let meshes = 0;
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      meshes += 1;
      const geo = (child as THREE.Mesh).geometry;
      if (!geo) return;
      const pos = geo.getAttribute('position');
      const vCount = pos ? pos.count : 0;
      const tCount = geo.index ? geo.index.count / 3 : vCount / 3;
      const mult = (child as THREE.InstancedMesh).isInstancedMesh
        ? (child as THREE.InstancedMesh).count
        : 1;
      vertices += vCount * mult;
      triangles += Math.round(tCount * mult);
    }
  });
  return { triangles, vertices, meshes };
}

export function buildFordPlantVenue(
  mats: FordPlantMaterials,
  initialOptions: FordVisibilityOptions,
): BuiltFordPlant {
  const root = new THREE.Group();
  root.name = 'FordRouge_DearbornPlant_Root';

  const ext = buildFordPlantExterior(mats);
  const intr = buildFordPlantInterior(mats);

  root.add(ext.exteriorRoot);
  root.add(intr.interiorRoot);

  // Cache original materials on every mesh for clean Bake Clay GI toggle + Unity GLB export
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.userData._origMat = mesh.material;
    }
  });

  const applyVisibilityAndLook = (opts: FordVisibilityOptions, materials: FordPlantMaterials) => {
    const showExt = opts.sectionMode === 'full' || opts.sectionMode === 'exterior';
    const showInt = opts.sectionMode === 'full' || opts.sectionMode === 'interior';

    ext.exteriorRoot.visible = showExt;
    ext.frontWallGroup.visible = showExt && !opts.frontWallCutaway;
    ext.roofGroup.visible = showExt && !opts.roofCutaway;
    ext.contextGroup.visible = showExt && opts.showExteriorContext;

    intr.interiorRoot.visible = showInt;
    intr.highBayFixturesGroup.visible = showInt && !opts.roofCutaway;
    intr.vehiclesGroup.visible = showInt && opts.showVehicles;
    intr.robotsAndWorkersGroup.visible = showInt && opts.showRobotsAndWorkers;
    intr.mezzanineAndGearGroup.visible = showInt && opts.showMezzanineAndGear;

    const isClay = opts.lightingPreset === 'bake_clay';
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const orig = mesh.userData._origMat as THREE.Material | THREE.Material[] | undefined;
        if (!orig) return;
        const name = typeof orig === 'object' && !Array.isArray(orig) ? orig.name : '';
        if (isClay && !name.includes('Emissive') && !name.includes('Sign') && !name.includes('AO')) {
          mesh.material = materials.clayBakeMat;
        } else {
          mesh.material = orig;
        }
      }
    });

    materials.setHighBayIntensity(opts.highBayIntensity);
    materials.setInteriorTrimFinish(opts.interiorTrimFinish, opts.carbonWeaveScale);
  };

  const computeMetrics = (opts: FordVisibilityOptions): FordVenueMetrics => {
    const allStats = countGroupTrisAndVerts(root);
    const groups: FordVenueMetrics['groups'] = [];

    const pushGroup = (
      name: string,
      obj: THREE.Object3D,
      category: 'Exterior' | 'Interior' | 'Fixtures' | 'Props',
      lightmapStatic: boolean,
    ) => {
      if (!obj.visible) return;
      const stats = countGroupTrisAndVerts(obj);
      groups.push({ name, category, triangles: stats.triangles, lightmapStatic });
    };

    pushGroup('Static_Exterior_MillerRd_CurtainFacade', ext.frontWallGroup, 'Exterior', true);
    pushGroup('Static_Exterior_SawtoothMonitorRoof', ext.roofGroup, 'Exterior', true);
    pushGroup('Context_Powerhouse_Stacks_MillerRd', ext.contextGroup, 'Exterior', true);
    pushGroup('Static_Interior_AssemblyHall_Skillet_Tunnel', intr.interiorRoot, 'Interior', true);
    pushGroup('Fixtures_HighBayLEDs_Trusses_Monorail', intr.highBayFixturesGroup, 'Fixtures', true);
    pushGroup('Props_FordFSeries_AssemblyVehicles', intr.vehiclesGroup, 'Props', false);
    pushGroup('Props_Robotics_And_PlantWorkers', intr.robotsAndWorkersGroup, 'Props', false);
    pushGroup('Props_CatwalkMezzanine_And_AGVs', intr.mezzanineAndGearGroup, 'Props', true);

    const anchors = buildFordPlantLightAnchors(opts);
    return {
      triangleCount: allStats.triangles,
      vertexCount: allStats.vertices,
      meshCount: allStats.meshes,
      staticGroupCount: groups.filter((g) => g.lightmapStatic).length,
      bakedLightCount: anchors.length,
      dimensionsMeters: [FORD_DIMS.width, FORD_DIMS.sawtoothPeakY, FORD_DIMS.depth],
      groups,
    };
  };

  applyVisibilityAndLook(initialOptions, mats);

  const dispose = () => {
    const geometries = new Set<THREE.BufferGeometry>();
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const g = (obj as THREE.Mesh).geometry;
        if (g) geometries.add(g);
      }
    });
    for (const g of geometries) g.dispose();
  };

  return {
    root,
    applyVisibilityAndLook,
    computeMetrics,
    dispose,
  };
}
