import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ActiveBuildingId, VenueTopBar } from './components/VenueTopBar';
import { VenueBottomDock } from './components/VenueBottomDock';
import { VenueInspector } from './components/VenueInspector';
import { JailBottomDock } from './components/JailBottomDock';
import { JailInspector } from './components/JailInspector';
import { FordBottomDock } from './components/FordBottomDock';
import { FordInspector } from './components/FordInspector';
import {
  createDefaultVenueOptions,
  getCameraPresetById,
  VenueCameraId,
  VenueMetrics,
  VenueSectionMode,
  VenueVisibilityOptions,
} from './venue/fillmoreSpecs';
import {
  createFillmoreStudioScene,
  FillmoreStudioHandle,
} from './venue/fillmoreStudioScene';
import {
  exportFillmoreGlb,
  exportFillmoreUnityPackageZip,
} from './venue/exportFillmoreUnity';
import {
  createDefaultJailOptions,
  getJailCameraPresetById,
  JailCameraId,
  JailSectionMode,
  JailVenueMetrics,
  JailVisibilityOptions,
} from './jail/oaklandJailSpecs';
import {
  createOaklandJailStudioScene,
  OaklandJailStudioHandle,
} from './jail/oaklandJailStudioScene';
import {
  exportOaklandJailGlb,
  exportOaklandJailUnityPackageZip,
} from './jail/exportOaklandJailUnity';
import {
  createDefaultFordOptions,
  FordCameraId,
  FordSectionMode,
  FordVenueMetrics,
  FordVisibilityOptions,
  getFordCameraPresetById,
} from './ford/fordPlantSpecs';
import {
  createFordPlantStudioScene,
  FordPlantStudioHandle,
} from './ford/fordPlantStudioScene';
import {
  exportFordPlantGlb,
  exportFordPlantUnityPackageZip,
} from './ford/exportFordPlantUnity';

// Lazy-loaded ONLY if the user explicitly clicks "Legacy Kits" in the top bar
const LegacyKitsArchive = lazy(() => import('./components/LegacyKitsArchive'));

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function App() {
  const [appView, setAppView] = useState<'modeler' | 'legacy_kits'>('modeler');
  const [activeBuilding, setActiveBuilding] = useState<ActiveBuildingId>('ford_plant');

  const mountRef = useRef<HTMLDivElement | null>(null);
  const fordRef = useRef<FordPlantStudioHandle | null>(null);
  const fillmoreRef = useRef<FillmoreStudioHandle | null>(null);
  const jailRef = useRef<OaklandJailStudioHandle | null>(null);

  // --- Ford Rouge / Dearborn Assembly Plant state ---
  const [fordOptions, setFordOptions] = useState<FordVisibilityOptions>(() =>
    createDefaultFordOptions(),
  );
  const [fordCamera, setFordCamera] = useState<FordCameraId>('exterior_miller');
  const [fordTrimInspectActive, setFordTrimInspectActive] = useState(false);
  const [fordToolInspectActive, setFordToolInspectActive] = useState(false);
  const [fordVehicleInspectActive, setFordVehicleInspectActive] = useState(false);
  const [fordMetrics, setFordMetrics] = useState<FordVenueMetrics | null>(null);

  // --- Fillmore Detroit state ---
  const [fillmoreOptions, setFillmoreOptions] = useState<VenueVisibilityOptions>(() =>
    createDefaultVenueOptions(),
  );
  const [fillmoreCamera, setFillmoreCamera] = useState<VenueCameraId>('exterior_hero');
  const [fillmoreMetrics, setFillmoreMetrics] = useState<VenueMetrics | null>(null);

  // --- Oakland County Jail 1st Floor Intake state ---
  const [jailOptions, setJailOptions] = useState<JailVisibilityOptions>(() =>
    createDefaultJailOptions(),
  );
  const [jailCamera, setJailCamera] = useState<JailCameraId>('intake_entry');
  const [jailMetrics, setJailMetrics] = useState<JailVenueMetrics | null>(null);

  // --- Shared Viewport UI state ---
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [showScaleRef, setShowScaleRef] = useState(false);

  const [exportingGlb, setExportingGlb] = useState(false);
  const [exportingZip, setExportingZip] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const fordOptionsRef = useRef(fordOptions);
  fordOptionsRef.current = fordOptions;
  const fordCameraRef = useRef(fordCamera);
  fordCameraRef.current = fordCamera;

  const fillmoreOptionsRef = useRef(fillmoreOptions);
  fillmoreOptionsRef.current = fillmoreOptions;
  const fillmoreCameraRef = useRef(fillmoreCamera);
  fillmoreCameraRef.current = fillmoreCamera;

  const jailOptionsRef = useRef(jailOptions);
  jailOptionsRef.current = jailOptions;
  const jailCameraRef = useRef(jailCamera);
  jailCameraRef.current = jailCamera;

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  // Mount the active realistic 3D building viewport
  useEffect(() => {
    if (appView !== 'modeler') return;
    const container = mountRef.current;
    if (!container) return;

    setWireframe(false);
    setShowScaleRef(false);

    if (activeBuilding === 'ford_plant') {
      const handle = createFordPlantStudioScene(
        container,
        fordOptionsRef.current,
        fordCameraRef.current,
        () => setContextLost(true),
      );
      fordRef.current = handle;
      setFordMetrics(handle.updateOptions(fordOptionsRef.current));

      return () => {
        handle.dispose();
        fordRef.current = null;
      };
    } else if (activeBuilding === 'oakland_jail') {
      const handle = createOaklandJailStudioScene(
        container,
        jailOptionsRef.current,
        jailCameraRef.current,
        () => setContextLost(true),
      );
      jailRef.current = handle;
      setJailMetrics(handle.updateOptions(jailOptionsRef.current));

      return () => {
        handle.dispose();
        jailRef.current = null;
      };
    } else {
      const handle = createFillmoreStudioScene(
        container,
        fillmoreOptionsRef.current,
        fillmoreCameraRef.current,
        () => setContextLost(true),
      );
      fillmoreRef.current = handle;
      setFillmoreMetrics(handle.updateOptions(fillmoreOptionsRef.current));

      return () => {
        handle.dispose();
        fillmoreRef.current = null;
      };
    }
  }, [appView, activeBuilding]);

  // Sync Ford Rouge option updates
  useEffect(() => {
    if (appView !== 'modeler' || activeBuilding !== 'ford_plant' || !fordRef.current) return;
    setFordMetrics(fordRef.current.updateOptions(fordOptions));
  }, [appView, activeBuilding, fordOptions]);

  // Sync Fillmore option updates
  useEffect(() => {
    if (appView !== 'modeler' || activeBuilding !== 'fillmore' || !fillmoreRef.current) return;
    setFillmoreMetrics(fillmoreRef.current.updateOptions(fillmoreOptions));
  }, [appView, activeBuilding, fillmoreOptions]);

  // Sync Oakland Jail option updates
  useEffect(() => {
    if (appView !== 'modeler' || activeBuilding !== 'oakland_jail' || !jailRef.current) return;
    setJailMetrics(jailRef.current.updateOptions(jailOptions));
  }, [appView, activeBuilding, jailOptions]);

  const showToast = useCallback((kind: 'ok' | 'error', text: string) => {
    setToast({ kind, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4800);
    return () => window.clearTimeout(id);
  }, [toast]);

  // --- Camera Handlers ---
  const handleSelectFordCamera = useCallback((cameraId: FordCameraId) => {
    const preset = getFordCameraPresetById(cameraId);
    setFordTrimInspectActive(false);
    setFordToolInspectActive(false);
    setFordVehicleInspectActive(false);
    setFordCamera(cameraId);
    setFordOptions((prev) => {
      const next = { ...prev };
      if (cameraId === 'cutaway_aerial') {
        if (prev.sectionMode === 'exterior') next.sectionMode = 'full';
        next.roofCutaway = true;
        next.frontWallCutaway = true;
      } else if (cameraId === 'exterior_miller' || cameraId === 'powerhouse_west') {
        if (prev.sectionMode === 'interior') next.sectionMode = 'full';
        next.roofCutaway = false;
        next.frontWallCutaway = false;
      } else {
        if (prev.sectionMode === 'exterior') next.sectionMode = 'full';
        next.roofCutaway = false;
        next.frontWallCutaway = false;
      }
      return next;
    });
    fordRef.current?.setCameraPreset(preset.id);
  }, []);

  const handleFocusFordTrimStation = useCallback(() => {
    setFordToolInspectActive(false);
    setFordVehicleInspectActive(false);
    setFordTrimInspectActive(true);
    setFordOptions((prev) => ({
      ...prev,
      sectionMode: prev.sectionMode === 'exterior' ? 'full' : prev.sectionMode,
      roofCutaway: false,
      frontWallCutaway: false,
      showMezzanineAndGear: true,
    }));
    fordRef.current?.focusTrimStation();
  }, []);

  const handleFocusFordToolBench = useCallback(() => {
    setFordTrimInspectActive(false);
    setFordVehicleInspectActive(false);
    setFordToolInspectActive(true);
    setFordOptions((prev) => ({
      ...prev,
      sectionMode: prev.sectionMode === 'exterior' ? 'full' : prev.sectionMode,
      roofCutaway: false,
      frontWallCutaway: false,
      showRobotsAndWorkers: true,
    }));
    fordRef.current?.focusToolBench();
  }, []);

  const handleFocusFordVehicle = useCallback(() => {
    setFordTrimInspectActive(false);
    setFordToolInspectActive(false);
    setFordVehicleInspectActive(true);
    setFordOptions((prev) => ({
      ...prev,
      sectionMode: prev.sectionMode === 'exterior' ? 'full' : prev.sectionMode,
      roofCutaway: false,
      frontWallCutaway: false,
      showVehicles: true,
    }));
    fordRef.current?.focusVehicle();
  }, []);

  const handleSelectFillmoreCamera = useCallback((cameraId: VenueCameraId) => {
    const preset = getCameraPresetById(cameraId);
    setFillmoreCamera(cameraId);
    setFillmoreOptions((prev) => {
      const next = { ...prev };
      if (cameraId === 'cutaway_overview') {
        if (prev.sectionMode === 'exterior') next.sectionMode = 'full';
        next.roofCutaway = true;
        next.rightWallCutaway = true;
      } else if (cameraId === 'exterior_hero' || cameraId === 'marquee_closeup') {
        if (prev.sectionMode === 'interior') next.sectionMode = 'full';
        next.roofCutaway = false;
        next.rightWallCutaway = false;
      } else {
        if (prev.sectionMode === 'exterior') next.sectionMode = 'full';
        next.roofCutaway = false;
        next.rightWallCutaway = false;
      }
      return next;
    });
    fillmoreRef.current?.setCameraPreset(preset.id);
  }, []);

  const handleSelectJailCamera = useCallback((cameraId: JailCameraId) => {
    const preset = getJailCameraPresetById(cameraId);
    setJailCamera(cameraId);
    setJailOptions((prev) => {
      const next = { ...prev };
      if (cameraId === 'cutaway_floorplan') {
        if (prev.sectionMode === 'exterior') next.sectionMode = 'full';
        next.roofCutaway = true;
        next.frontWallCutaway = true;
      } else if (cameraId === 'exterior_telegraph') {
        if (prev.sectionMode === 'interior') next.sectionMode = 'full';
        next.roofCutaway = false;
        next.frontWallCutaway = false;
      } else {
        if (prev.sectionMode === 'exterior') next.sectionMode = 'full';
        next.roofCutaway = false;
        next.frontWallCutaway = false;
      }
      return next;
    });
    jailRef.current?.setCameraPreset(preset.id);
  }, []);

  // --- Section Mode Handler ---
  const handleSelectSection = useCallback(
    (mode: VenueSectionMode) => {
      if (activeBuilding === 'ford_plant') {
        setFordOptions((prev) => ({
          ...prev,
          sectionMode: mode,
          roofCutaway: false,
          frontWallCutaway: false,
        }));
        if (mode === 'interior') {
          setFordTrimInspectActive(false);
          setFordCamera('assembly_line');
          fordRef.current?.setCameraPreset('assembly_line');
        } else if (mode === 'exterior') {
          setFordTrimInspectActive(false);
          setFordCamera('exterior_miller');
          fordRef.current?.setCameraPreset('exterior_miller');
        }
      } else if (activeBuilding === 'oakland_jail') {
        setJailOptions((prev) => ({
          ...prev,
          sectionMode: mode,
          roofCutaway: false,
          frontWallCutaway: false,
        }));
        if (mode === 'interior') {
          setJailCamera('intake_entry');
          jailRef.current?.setCameraPreset('intake_entry');
        } else if (mode === 'exterior') {
          setJailCamera('exterior_telegraph');
          jailRef.current?.setCameraPreset('exterior_telegraph');
        }
      } else {
        setFillmoreOptions((prev) => ({
          ...prev,
          sectionMode: mode,
          roofCutaway: false,
          rightWallCutaway: false,
        }));
        if (mode === 'interior') {
          setFillmoreCamera('auditorium_main');
          fillmoreRef.current?.setCameraPreset('auditorium_main');
        } else if (mode === 'exterior') {
          setFillmoreCamera('exterior_hero');
          fillmoreRef.current?.setCameraPreset('exterior_hero');
        }
      }
    },
    [activeBuilding],
  );

  const handleToggleWireframe = useCallback(() => {
    setWireframe((prev) => {
      const next = !prev;
      fordRef.current?.setWireframe(next);
      fillmoreRef.current?.setWireframe(next);
      jailRef.current?.setWireframe(next);
      return next;
    });
  }, []);

  const handleToggleScaleRef = useCallback(() => {
    setShowScaleRef((prev) => {
      const next = !prev;
      fordRef.current?.setShowScaleRef(next);
      fillmoreRef.current?.setShowScaleRef(next);
      jailRef.current?.setShowScaleRef(next);
      return next;
    });
  }, []);

  // --- Unity 6 GLB & ZIP Exporters ---
  const handleExportFordGlb = useCallback(
    async (mode: FordSectionMode) => {
      const root = fordRef.current?.getVenueRoot();
      if (!root) return;
      setExportingGlb(true);
      try {
        const res = await exportFordPlantGlb(root, mode, fordOptionsRef.current);
        showToast(
          'ok',
          `Exported ${res.filename} (${formatFileSize(res.bytes)}) · Ready for Unity 6 Lightmapping`,
        );
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Unity GLB export failed.');
      } finally {
        setExportingGlb(false);
      }
    },
    [showToast],
  );

  const handleExportFordZip = useCallback(async () => {
    const root = fordRef.current?.getVenueRoot();
    if (!root) return;
    setExportingZip(true);
    try {
      const res = await exportFordPlantUnityPackageZip(root, fordOptionsRef.current, fordMetrics);
      showToast(
        'ok',
        `Downloaded ${res.filename} (${formatFileSize(res.bytes)}) · ${res.fileCount} files incl. LightAnchors JSON + Unity 6 C# Setup`,
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unity ZIP export failed.');
    } finally {
      setExportingZip(false);
    }
  }, [fordMetrics, showToast]);

  const handleExportFillmoreGlb = useCallback(
    async (mode: VenueSectionMode) => {
      const root = fillmoreRef.current?.getVenueRoot();
      if (!root) return;
      setExportingGlb(true);
      try {
        const res = await exportFillmoreGlb(root, mode);
        showToast(
          'ok',
          `Exported ${res.filename} (${formatFileSize(res.bytes)}) · ${res.expandedInstances} instanced meshes baked static for Unity 6`,
        );
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Unity GLB export failed.');
      } finally {
        setExportingGlb(false);
      }
    },
    [showToast],
  );

  const handleExportFillmoreZip = useCallback(async () => {
    const root = fillmoreRef.current?.getVenueRoot();
    if (!root) return;
    setExportingZip(true);
    try {
      const res = await exportFillmoreUnityPackageZip(root, fillmoreOptionsRef.current, fillmoreMetrics);
      showToast(
        'ok',
        `Downloaded ${res.filename} (${formatFileSize(res.bytes)}) · ${res.fileCount} files incl. LightAnchors JSON + Unity 6 C# Setup`,
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unity ZIP export failed.');
    } finally {
      setExportingZip(false);
    }
  }, [fillmoreMetrics, showToast]);

  const handleExportJailGlb = useCallback(
    async (mode: JailSectionMode) => {
      const root = jailRef.current?.getVenueRoot();
      if (!root) return;
      setExportingGlb(true);
      try {
        const res = await exportOaklandJailGlb(root, mode, jailOptionsRef.current);
        showToast(
          'ok',
          `Exported ${res.filename} (${formatFileSize(res.bytes)}) · ${res.expandedInstances} static cell bars baked for Unity 6`,
        );
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Unity GLB export failed.');
      } finally {
        setExportingGlb(false);
      }
    },
    [showToast],
  );

  const handleExportJailZip = useCallback(async () => {
    const root = jailRef.current?.getVenueRoot();
    if (!root) return;
    setExportingZip(true);
    try {
      const res = await exportOaklandJailUnityPackageZip(root, jailOptionsRef.current, jailMetrics);
      showToast(
        'ok',
        `Downloaded ${res.filename} (${formatFileSize(res.bytes)}) · ${res.fileCount} files incl. LightAnchors JSON + Unity 6 C# Setup`,
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unity ZIP export failed.');
    } finally {
      setExportingZip(false);
    }
  }, [jailMetrics, showToast]);

  // Global keyboard shortcuts (1-7 cameras, H dock collapse, F wireframe, R scale figure)
  useEffect(() => {
    if (appView !== 'modeler') return;
    const fordCams: FordCameraId[] = [
      'exterior_miller',
      'assembly_line',
      'robotics_cell',
      'quality_tunnel',
      'catwalk_mezzanine',
      'powerhouse_west',
      'cutaway_aerial',
    ];
    const fillmoreCams: VenueCameraId[] = [
      'exterior_hero',
      'marquee_closeup',
      'grand_lobby',
      'auditorium_main',
      'stage_perspective',
      'balcony_view',
      'cutaway_overview',
    ];
    const jailCams: JailCameraId[] = [
      'intake_entry',
      'checkin_window',
      'holding_cells',
      'clothing_room',
      'intake_bathroom',
      'cutaway_floorplan',
      'exterior_telegraph',
    ];
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      const digit = Number(k);
      if (digit >= 1 && digit <= 7) {
        if (activeBuilding === 'ford_plant') {
          handleSelectFordCamera(fordCams[digit - 1]);
        } else if (activeBuilding === 'oakland_jail') {
          handleSelectJailCamera(jailCams[digit - 1]);
        } else {
          handleSelectFillmoreCamera(fillmoreCams[digit - 1]);
        }
      } else if (k === 'h') {
        setDockExpanded((d) => !d);
      } else if (k === 'f') {
        handleToggleWireframe();
      } else if (k === 'r') {
        handleToggleScaleRef();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    appView,
    activeBuilding,
    handleSelectFordCamera,
    handleSelectFillmoreCamera,
    handleSelectJailCamera,
    handleToggleWireframe,
    handleToggleScaleRef,
  ]);

  if (appView === 'legacy_kits') {
    return (
      <Suspense
        fallback={
          <div className="h-screen w-screen flex items-center justify-center bg-[#0e1015] text-zinc-300 text-sm">
            Loading Legacy Kits Archive…
          </div>
        }
      >
        <LegacyKitsArchive onBackToVenue={() => setAppView('modeler')} />
      </Suspense>
    );
  }

  const isFord = activeBuilding === 'ford_plant';
  const isJail = activeBuilding === 'oakland_jail';
  const activeSectionMode = isFord
    ? fordOptions.sectionMode
    : isJail
      ? jailOptions.sectionMode
      : fillmoreOptions.sectionMode;

  const hudHeading = isFord
    ? 'Ford Rouge · Dearborn Assembly Plant'
    : isJail
      ? 'Oakland County Jail · 1st Floor Intake'
      : 'The Fillmore Detroit';

  const hudSub = isFord
    ? `3001 Miller Rd, Dearborn / Detroit MI · ${
        fordTrimInspectActive
          ? 'Dashboard & Center Console Trim Inspection'
          : fordToolInspectActive
            ? 'Line 1 Master Tool Chest & DC Nutrunner Inspection'
            : fordVehicleInspectActive
              ? 'Line 1 Pre-Audit F-150 SuperCrew 4x4 Inspection'
              : getFordCameraPresetById(fordCamera).label
      }`
    : isJail
      ? `1201 N. Telegraph Rd, Pontiac MI · ${getJailCameraPresetById(jailCamera).label}`
      : `2115 Woodward Ave, Detroit MI · ${getCameraPresetById(fillmoreCamera).label}`;

  return (
    <div
      data-testid="interior-modeler-app"
      data-active-building={activeBuilding}
      data-section-mode={activeSectionMode}
      className="h-screen w-screen flex flex-col overflow-hidden bg-[#0b101c] text-zinc-100"
    >
      <VenueTopBar
        activeBuilding={activeBuilding}
        onSelectBuilding={setActiveBuilding}
        sectionMode={activeSectionMode}
        onSelectSection={handleSelectSection}
        onOpenLegacyKits={() => setAppView('legacy_kits')}
        onExportActiveGlb={() =>
          isFord
            ? handleExportFordGlb(fordOptions.sectionMode)
            : isJail
              ? handleExportJailGlb(jailOptions.sectionMode)
              : handleExportFillmoreGlb(fillmoreOptions.sectionMode)
        }
        exportingGlb={exportingGlb}
        inspectorOpen={inspectorOpen}
        onToggleInspector={() => setInspectorOpen((o) => !o)}
      />

      <main className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* Interactive 3D Viewport */}
        <div className="flex-1 min-w-0 relative overflow-hidden">
          <div
            ref={mountRef}
            data-testid="venue-canvas-mount"
            className="w-full h-full cursor-grab active:cursor-grabbing"
          />

          {/* Subtle top-left gradient scrim for crisp contrast */}
          <div className="pointer-events-none absolute top-0 left-0 w-[440px] h-24 z-[5] bg-gradient-to-br from-[#080c14]/75 via-[#080c14]/40 to-transparent" />

          {/* Clean Unboxed Top-Left Architectural Readout */}
          <div className="pointer-events-none absolute top-4 left-5 z-10 select-none">
            <h1 className="font-display text-base font-semibold tracking-tight text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
              {hudHeading}
            </h1>
            <p className="text-xs text-zinc-200 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
              {hudSub}
            </p>
          </div>

          {toast && (
            <div
              role="status"
              className={`absolute top-4 right-5 z-20 px-3.5 py-2 rounded border text-xs font-medium shadow-lg max-w-md ${
                toast.kind === 'error'
                  ? 'bg-red-950 border-red-700 text-red-100'
                  : 'bg-[#141822] border-amber-500/40 text-zinc-100'
              }`}
            >
              {toast.text}
            </div>
          )}

          {contextLost && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-zinc-950/90 p-6">
              <div className="max-w-sm text-center space-y-2">
                <h2 className="font-display text-lg font-semibold text-white">
                  3D Viewport Paused
                </h2>
                <p className="text-xs text-zinc-400">
                  The WebGL rendering context was interrupted. Reload the page to restore the 3D
                  modeler.
                </p>
              </div>
            </div>
          )}

          {isFord ? (
            <FordBottomDock
              activeCamera={fordCamera}
              onSelectCamera={handleSelectFordCamera}
              roofCutaway={fordOptions.roofCutaway}
              onToggleRoofCutaway={() =>
                setFordOptions((p) => ({ ...p, roofCutaway: !p.roofCutaway }))
              }
              frontWallCutaway={fordOptions.frontWallCutaway}
              onToggleFrontCutaway={() =>
                setFordOptions((p) => ({ ...p, frontWallCutaway: !p.frontWallCutaway }))
              }
              wireframe={wireframe}
              onToggleWireframe={handleToggleWireframe}
              showScaleRef={showScaleRef}
              onToggleScaleRef={handleToggleScaleRef}
              dockExpanded={dockExpanded}
              onToggleDock={() => setDockExpanded((d) => !d)}
              metrics={fordMetrics}
            />
          ) : isJail ? (
            <JailBottomDock
              activeCamera={jailCamera}
              onSelectCamera={handleSelectJailCamera}
              roofCutaway={jailOptions.roofCutaway}
              onToggleRoofCutaway={() =>
                setJailOptions((p) => ({ ...p, roofCutaway: !p.roofCutaway }))
              }
              frontWallCutaway={jailOptions.frontWallCutaway}
              onToggleFrontCutaway={() =>
                setJailOptions((p) => ({ ...p, frontWallCutaway: !p.frontWallCutaway }))
              }
              wireframe={wireframe}
              onToggleWireframe={handleToggleWireframe}
              showScaleRef={showScaleRef}
              onToggleScaleRef={handleToggleScaleRef}
              dockExpanded={dockExpanded}
              onToggleDock={() => setDockExpanded((d) => !d)}
              metrics={jailMetrics}
            />
          ) : (
            <VenueBottomDock
              activeCamera={fillmoreCamera}
              onSelectCamera={handleSelectFillmoreCamera}
              roofCutaway={fillmoreOptions.roofCutaway}
              onToggleRoofCutaway={() =>
                setFillmoreOptions((p) => ({ ...p, roofCutaway: !p.roofCutaway }))
              }
              rightWallCutaway={fillmoreOptions.rightWallCutaway}
              onToggleWallCutaway={() =>
                setFillmoreOptions((p) => ({ ...p, rightWallCutaway: !p.rightWallCutaway }))
              }
              wireframe={wireframe}
              onToggleWireframe={handleToggleWireframe}
              showScaleRef={showScaleRef}
              onToggleScaleRef={handleToggleScaleRef}
              dockExpanded={dockExpanded}
              onToggleDock={() => setDockExpanded((d) => !d)}
              metrics={fillmoreMetrics}
            />
          )}
        </div>

        {/* Collapsible Right Inspector */}
        {inspectorOpen &&
          (isFord ? (
            <FordInspector
              options={fordOptions}
              metrics={fordMetrics}
              onChangeOptions={setFordOptions}
              onFocusTrimStation={handleFocusFordTrimStation}
              onFocusToolBench={handleFocusFordToolBench}
              onFocusVehicle={handleFocusFordVehicle}
              onExportGlb={handleExportFordGlb}
              onExportUnityZip={handleExportFordZip}
              exportingGlb={exportingGlb}
              exportingZip={exportingZip}
            />
          ) : isJail ? (
            <JailInspector
              options={jailOptions}
              metrics={jailMetrics}
              onChangeOptions={setJailOptions}
              onExportGlb={handleExportJailGlb}
              onExportUnityZip={handleExportJailZip}
              exportingGlb={exportingGlb}
              exportingZip={exportingZip}
            />
          ) : (
            <VenueInspector
              options={fillmoreOptions}
              metrics={fillmoreMetrics}
              onChangeOptions={setFillmoreOptions}
              onExportGlb={handleExportFillmoreGlb}
              onExportUnityZip={handleExportFillmoreZip}
              exportingGlb={exportingGlb}
              exportingZip={exportingZip}
            />
          ))}
      </main>
    </div>
  );
}
