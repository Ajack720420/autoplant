import * as THREE from 'three';
import {
  buildFillmoreLightAnchors,
  FILLMORE_DIMS,
  VenueMetrics,
  VenueVisibilityOptions,
} from './fillmoreSpecs';
import { FillmoreMaterials } from './fillmoreMaterials';
import { FillmoreTextureSet } from './fillmoreTextures';
import { buildFillmoreExterior, ExteriorHandles } from './buildFillmoreExterior';
import { buildFillmoreInterior, InteriorHandles } from './buildFillmoreInterior';

export interface BuiltFillmoreVenue {
  root: THREE.Group;
  exterior: ExteriorHandles;
  interior: InteriorHandles;
  applyVisibilityAndLook: (
    options: VenueVisibilityOptions,
    mats: FillmoreMaterials,
    tex: FillmoreTextureSet,
  ) => void;
  computeMetrics: (options: VenueVisibilityOptions) => VenueMetrics;
  dispose: () => void;
}

const CLAY_KEEP_MATERIALS = new Set<string>([
  'Fillmore_Emissive_MarqueeBulb',
  'Fillmore_Emissive_WallSconce',
  'Fillmore_Emissive_MarqueeBoard',
  'Fillmore_Emissive_BladeSign',
  'Fillmore_Emissive_BarBacklight',
  'Fillmore_Emissive_StageSpot',
  'Fillmore_Chandelier_Crystal',
  'Fillmore_Architectural_Glass',
  'Fillmore_Preview_StageBeam',
  'Fillmore_Preview_StageBeamOuterHaze',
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
    // Skip descendants of invisible parents cleanly by checking ancestor chain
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

/**
 * Builds the complete, true-to-scale 3D Fillmore Detroit venue (Exterior + Interior)
 * anchored at world origin (0, 0, 0) with Unity 6 Static Lightmap naming conventions.
 */
export function buildFillmoreVenue(
  mats: FillmoreMaterials,
  options: VenueVisibilityOptions,
): BuiltFillmoreVenue {
  const root = new THREE.Group();
  root.name = 'Fillmore_Detroit_Venue';

  const exterior = buildFillmoreExterior(mats);
  const interior = buildFillmoreInterior(mats, options);

  root.add(exterior.exteriorRoot);
  root.add(interior.interiorRoot);

  let lastHeadline = '';
  let lastSubline = '';
  let clayActive = false;

  const applyVisibilityAndLook = (
    next: VenueVisibilityOptions,
    materials: FillmoreMaterials,
    tex: FillmoreTextureSet,
  ) => {
    // 1. Section Mode visibility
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

    // 2. Cutaway visibility
    exterior.roofGroup.visible = !next.roofCutaway;
    interior.ceilingGroup.visible = !next.roofCutaway;
    exterior.rightWallGroup.visible = !next.rightWallCutaway;
    interior.rightWallInteriorGroup.visible = !next.rightWallCutaway;

    // 3. Context & Feature layers
    exterior.streetGroup.visible = next.showStreetContext && next.sectionMode !== 'interior';
    interior.chandeliersGroup.visible = next.showChandeliers;
    interior.stageBeamsGroup.visible =
      next.showStageBeams && next.lightingPreset !== 'bake_clay';
    interior.propsGroup.visible = next.showPropsAndBackline;

    // 4. Clay Lightmap Bake Preview override
    const wantClay = next.lightingPreset === 'bake_clay';
    if (wantClay !== clayActive) {
      setClayBakeMode(root, wantClay, materials.clayBakeMat);
      clayActive = wantClay;
    }

    // 5. Dynamic Marquee Signage + Lighting Warmth / Stage Accent
    if (next.marqueeHeadline !== lastHeadline || next.marqueeSubline !== lastSubline) {
      tex.updateMarqueeText(next.marqueeHeadline, next.marqueeSubline);
      lastHeadline = next.marqueeHeadline;
      lastSubline = next.marqueeSubline;
    }

    materials.setStageAccentColor(next.stageAccentColor);
    materials.setWarmthIntensity(next.warmthIntensity);
  };

  const computeMetrics = (currentOpts: VenueVisibilityOptions): VenueMetrics => {
    const totals = countGeometryStats(root);
    const bakedLights = buildFillmoreLightAnchors(currentOpts);

    const groups: VenueMetrics['groups'] = [];
    const registerSubgroups = (parent: THREE.Object3D, fallbackCat: 'Exterior' | 'Interior') => {
      if (!parent.visible) return;
      for (const child of parent.children) {
        if (!child.visible) continue;
        const stats = countGeometryStats(child);
        if (stats.triangles === 0) continue;
        const name = child.name || 'Unnamed_Group';
        const isFixture = name.includes('LightFixture') || name.includes('Chandelier') || name.includes('Marquee');
        const isProps = name.includes('Props') || name.includes('Preview');
        const category: 'Exterior' | 'Interior' | 'Fixtures' | 'Props' = isProps
          ? 'Props'
          : isFixture
            ? 'Fixtures'
            : fallbackCat;
        groups.push({
          name,
          category,
          triangles: stats.triangles,
          lightmapStatic: !name.startsWith('Preview_') && !name.startsWith('Props_'),
        });
      }
    };

    registerSubgroups(exterior.exteriorRoot, 'Exterior');
    registerSubgroups(interior.interiorRoot, 'Interior');

    return {
      triangleCount: totals.triangles,
      vertexCount: totals.vertices,
      meshCount: totals.meshes,
      staticGroupCount: groups.filter((g) => g.lightmapStatic).length,
      bakedLightCount: bakedLights.length,
      dimensionsMeters: [
        FILLMORE_DIMS.width,
        FILLMORE_DIMS.stagehouseRoofY,
        FILLMORE_DIMS.totalDepth,
      ],
      groups,
    };
  };

  const dispose = () => {
    if (clayActive) {
      setClayBakeMode(root, false, mats.clayBakeMat);
      clayActive = false;
    }
    const disposedGeos = new Set<THREE.BufferGeometry>();
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const geo = (obj as THREE.Mesh).geometry;
        if (geo && !disposedGeos.has(geo)) {
          disposedGeos.add(geo);
          geo.dispose();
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
