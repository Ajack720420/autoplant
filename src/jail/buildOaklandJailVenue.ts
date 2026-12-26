import * as THREE from 'three';
import {
  buildOaklandJailLightAnchors,
  JAIL_DIMS,
  JailVenueMetrics,
  JailVisibilityOptions,
} from './oaklandJailSpecs';
import { OaklandJailMaterials } from './oaklandJailMaterials';
import { buildOaklandJailExterior, JailExteriorHandles } from './buildOaklandJailExterior';
import { buildOaklandJailInterior, JailInteriorHandles } from './buildOaklandJailInterior';

export interface BuiltOaklandJail {
  root: THREE.Group;
  exterior: JailExteriorHandles;
  interior: JailInteriorHandles;
  applyVisibilityAndLook: (options: JailVisibilityOptions, mats: OaklandJailMaterials) => void;
  computeMetrics: (options: JailVisibilityOptions) => JailVenueMetrics;
  dispose: () => void;
}

const CLAY_KEEP_MATERIALS = new Set<string>([
  'OCJail_Emissive_FluorescentTube',
  'OCJail_Emissive_ExitSignRed',
  'OCJail_Emissive_InterlockGreen',
  'OCJail_Emissive_AmberWallPack',
  'OCJail_Emissive_CCTVWall',
  'OCJail_Emissive_CLEMISTerminal',
  'OCJail_Emissive_DigitalClock',
  'OCJail_Ballistic_SecurityGlass',
  'OCJail_Prop_ShowerVinylCurtain',
  'OCJail_AO_FloorContactStrip',
  'OCJail_AO_FloorContactCircle',
]);

function countGeometryStats(obj: THREE.Object3D): {
  triangles: number;
  vertices: number;
  meshes: number;
} {
  let triangles = 0;
  let vertices = 0;
  let meshes = 0;

  obj.traverse((child) => {
    if (!child.visible) return;
    let p: THREE.Object3D | null = child.parent;
    while (p) {
      if (!p.visible) return;
      p = p.parent;
    }

    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      const geo = mesh.geometry;
      if (!geo) return;
      const posAttr = geo.getAttribute('position');
      if (!posAttr) return;

      const mult = (mesh as THREE.InstancedMesh).isInstancedMesh
        ? (mesh as THREE.InstancedMesh).count
        : 1;
      const triPer = geo.index ? geo.index.count / 3 : posAttr.count / 3;
      triangles += Math.round(triPer * mult);
      vertices += posAttr.count * mult;
      meshes += 1;
    }
  });

  return { triangles, vertices, meshes };
}

function setClayBakeMode(root: THREE.Object3D, enabled: boolean, clayMat: THREE.Material): void {
  root.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;
    if (enabled) {
      if (!mesh.userData._origMat) {
        mesh.userData._origMat = mesh.material;
      }
      const orig = mesh.userData._origMat as THREE.Material | THREE.Material[];
      if (Array.isArray(orig)) {
        mesh.material = orig.map((m) => (CLAY_KEEP_MATERIALS.has(m.name) ? m : clayMat));
      } else if (orig && !CLAY_KEEP_MATERIALS.has(orig.name)) {
        mesh.material = clayMat;
      }
    } else if (mesh.userData._origMat) {
      mesh.material = mesh.userData._origMat;
      delete mesh.userData._origMat;
    }
  });
}

export function buildOaklandJailVenue(
  mats: OaklandJailMaterials,
  options: JailVisibilityOptions,
): BuiltOaklandJail {
  const root = new THREE.Group();
  root.name = 'OaklandCountyJail_1F_Intake';

  const exterior = buildOaklandJailExterior(mats);
  const interior = buildOaklandJailInterior(mats, options);

  root.add(exterior.exteriorRoot);
  root.add(interior.interiorRoot);

  let clayActive = false;

  const applyVisibilityAndLook = (
    next: JailVisibilityOptions,
    materials: OaklandJailMaterials,
  ) => {
    if (next.sectionMode === 'full') {
      exterior.exteriorRoot.visible = true;
      interior.interiorRoot.visible = true;
    } else if (next.sectionMode === 'interior') {
      exterior.exteriorRoot.visible = false;
      interior.interiorRoot.visible = true;
    } else {
      exterior.exteriorRoot.visible = true;
      interior.interiorRoot.visible = false;
    }

    exterior.roofGroup.visible = !next.roofCutaway;
    interior.ceilingGroup.visible = !next.roofCutaway;
    exterior.frontWallGroup.visible = !next.frontWallCutaway;
    interior.southWallGroup.visible = !next.frontWallCutaway;
    exterior.contextGroup.visible = next.showExteriorContext && next.sectionMode !== 'interior';

    interior.inmatesGroup.visible = next.showInmates;
    interior.propsGroup.visible = next.showPropsAndGear;

    // Slide holding tank doors open or closed (Tank 1 front along X; Tank 2 & 3 corridor doors along Z)
    for (const d of interior.slidingCellDoors) {
      if (d.axis === 'z') {
        d.mesh.position.z = next.cellDoorsOpen ? d.openPos : d.closedPos;
      } else {
        d.mesh.position.x = next.cellDoorsOpen ? d.openPos : d.closedPos;
      }
    }

    // Clay Bake GI Preview override
    const wantClay = next.lightingPreset === 'bake_clay';
    if (wantClay !== clayActive) {
      setClayBakeMode(root, wantClay, materials.clayBakeMat);
      clayActive = wantClay;
    }

    materials.setFluorescentIntensity(next.fluorescentIntensity);
  };

  const computeMetrics = (currentOpts: JailVisibilityOptions): JailVenueMetrics => {
    const totals = countGeometryStats(root);
    const bakedLights = buildOaklandJailLightAnchors(currentOpts);

    const groups: JailVenueMetrics['groups'] = [];
    const register = (parent: THREE.Object3D, fallbackCat: 'Exterior' | 'Interior') => {
      if (!parent.visible) return;
      for (const child of parent.children) {
        if (!child.visible) continue;
        const stats = countGeometryStats(child);
        if (stats.triangles === 0) continue;
        const name = child.name || 'Unnamed_Group';
        const isProps = name.startsWith('Props_') || name.startsWith('Dynamic_');
        const isFixtures = name.includes('CeilingAndTroffers') || name.includes('LightFixture');
        const category: 'Exterior' | 'Interior' | 'Fixtures' | 'Props' = isProps
          ? 'Props'
          : isFixtures
            ? 'Fixtures'
            : fallbackCat;
        groups.push({
          name,
          category,
          triangles: stats.triangles,
          lightmapStatic: !isProps,
        });
      }
    };

    register(exterior.exteriorRoot, 'Exterior');
    register(interior.interiorRoot, 'Interior');

    return {
      triangleCount: totals.triangles,
      vertexCount: totals.vertices,
      meshCount: totals.meshes,
      staticGroupCount: groups.filter((g) => g.lightmapStatic).length,
      bakedLightCount: bakedLights.length,
      dimensionsMeters: [JAIL_DIMS.width, JAIL_DIMS.parapetY, JAIL_DIMS.depth],
      groups,
    };
  };

  const dispose = () => {
    if (clayActive) {
      setClayBakeMode(root, false, mats.clayBakeMat);
      clayActive = false;
    }
    const disposed = new Set<THREE.BufferGeometry>();
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const g = (obj as THREE.Mesh).geometry;
        if (g && !disposed.has(g)) {
          disposed.add(g);
          g.dispose();
        }
      }
    });
  };

  return {
    root,
    exterior,
    interior,
    applyVisibilityAndLook,
    computeMetrics,
    dispose,
  };
}
