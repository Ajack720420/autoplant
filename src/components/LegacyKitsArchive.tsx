import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CustomizationSidebar } from './CustomizationSidebar';
import { DetroitSidebar } from './DetroitSidebar';
import { QuincySidebar } from './QuincySidebar';
import { TopBar } from './TopBar';
import { ViewportToolbar } from './ViewportToolbar';
import {
  createDetroitStudioScene,
  DetroitCameraViewId,
  DetroitStudioHandle,
} from '../detroit/detroitStudioScene';
import {
  createDefaultDetroitOptions,
  DetroitAssetId,
  DetroitAssetMetrics,
  DetroitStudioOptions,
  getAssetById,
  getAssetsByKit,
  getKitById,
  KitId,
  StudioMode,
} from '../detroit/detroitTypes';
import {
  exportAllDetroitKitsZip,
  exportDetroitAssetGlb,
  exportDetroitKitZip,
  exportDetroitManifestJson,
} from '../detroit/exportDetroitAssets';
import {
  createDefaultQuincyConfig,
  parseQuincyConfigJson,
  QUINCY_STARTER_TEMPLATES,
  QuincyConfig,
  QuincyFormState,
  resolveQuincyParams,
} from '../quincy/quincyTypes';
import { evolveVollstandigFromBase, generateRandomQuincyBow } from '../quincy/randomizeQuincy';
import { exportWeaponGlb, exportWeaponJson, formatBytes } from '../zanpakuto/exportWeapon';
import { WeaponMetrics } from '../zanpakuto/proceduralMath';
import { generateRandomZanpakuto } from '../zanpakuto/randomizeWeapon';
import {
  ActiveWeaponSubject,
  CameraViewId,
  createZanpakutoStudioScene,
  StudioSceneHandle,
} from '../zanpakuto/studioScene';
import {
  createDefaultWeaponConfig,
  parseWeaponConfigJson,
  resolveWeaponParams,
  STARTER_TEMPLATES,
  TransformationState,
  WeaponConfig,
} from '../zanpakuto/types';

interface LegacyKitsArchiveProps {
  onBackToVenue: () => void;
}

/**
 * Background archive of the previous Robbery Kits & Weapon Studio.
 * Lazy-loaded only if the user explicitly clicks "Legacy Kits" in the top bar.
 */
export default function LegacyKitsArchive({ onBackToVenue }: LegacyKitsArchiveProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const weaponStudioRef = useRef<StudioSceneHandle | null>(null);
  const detroitStudioRef = useRef<DetroitStudioHandle | null>(null);

  const [studioMode, setStudioMode] = useState<StudioMode>('realistic');
  const [detroitOptions, setDetroitOptions] = useState<DetroitStudioOptions>(() =>
    createDefaultDetroitOptions(),
  );
  const [detroitMetrics, setDetroitMetrics] = useState<DetroitAssetMetrics | null>(null);
  const [detroitCamera, setDetroitCamera] = useState<DetroitCameraViewId>('hero');
  const [activeClipName, setActiveClipName] = useState<string | null>(null);
  const [isClipPlaying, setIsClipPlaying] = useState(false);

  const [weaponConfig, setWeaponConfig] = useState<WeaponConfig>(() =>
    createDefaultWeaponConfig(),
  );
  const [quincyConfig, setQuincyConfig] = useState<QuincyConfig>(() =>
    createDefaultQuincyConfig(),
  );
  const [darkBackdrop, setDarkBackdrop] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [showScaleRef, setShowScaleRef] = useState(false);
  const [activeCamera, setActiveCamera] = useState<CameraViewId>('full');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [metrics, setMetrics] = useState<WeaponMetrics | null>(null);
  const [exportingGlb, setExportingGlb] = useState(false);
  const [exportingZip, setExportingZip] = useState(false);
  const [exportingAllZip, setExportingAllZip] = useState(false);
  const [statusToast, setStatusToast] = useState<{ kind: 'ok' | 'error'; text: string } | null>(
    null,
  );
  const [contextLost, setContextLost] = useState(false);

  const isRealistic = studioMode === 'realistic';
  const isQuincy = studioMode === 'quincy';

  const resolvedParams = useMemo(() => resolveWeaponParams(weaponConfig), [weaponConfig]);
  const resolvedQuincy = useMemo(() => resolveQuincyParams(quincyConfig), [quincyConfig]);

  const activeSubject: ActiveWeaponSubject = useMemo(
    () =>
      isQuincy
        ? { faction: 'quincy', params: resolvedQuincy }
        : { faction: 'shinigami', params: resolvedParams },
    [isQuincy, resolvedParams, resolvedQuincy],
  );

  const detroitOptionsRef = useRef(detroitOptions);
  detroitOptionsRef.current = detroitOptions;
  const activeSubjectRef = useRef(activeSubject);
  activeSubjectRef.current = activeSubject;
  const visualPrefsRef = useRef({ darkBackdrop, wireframe, showScaleRef });
  visualPrefsRef.current = { darkBackdrop, wireframe, showScaleRef };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (isRealistic) {
      const handle = createDetroitStudioScene(
        container,
        detroitOptionsRef.current,
        visualPrefsRef.current,
        () => setContextLost(true),
        (animState) => {
          setActiveClipName(animState.clipName);
          setIsClipPlaying(animState.playing);
        },
      );
      detroitStudioRef.current = handle;
      setDetroitMetrics(handle.updateAsset(detroitOptionsRef.current));

      return () => {
        handle.dispose();
        detroitStudioRef.current = null;
      };
    } else {
      const handle = createZanpakutoStudioScene(
        container,
        activeSubjectRef.current,
        visualPrefsRef.current,
        () => setContextLost(true),
      );
      weaponStudioRef.current = handle;
      setMetrics(handle.updateSubject(activeSubjectRef.current));

      return () => {
        handle.dispose();
        weaponStudioRef.current = null;
      };
    }
  }, [isRealistic]);

  useEffect(() => {
    if (!isRealistic || !detroitStudioRef.current) return;
    setDetroitMetrics(detroitStudioRef.current.updateAsset(detroitOptions));
  }, [isRealistic, detroitOptions]);

  useEffect(() => {
    if (isRealistic || !weaponStudioRef.current) return;
    setMetrics(weaponStudioRef.current.updateSubject(activeSubject));
  }, [isRealistic, activeSubject]);

  const showToast = useCallback((kind: 'ok' | 'error', text: string) => {
    setStatusToast({ kind, text });
  }, []);

  useEffect(() => {
    if (!statusToast) return;
    const timer = window.setTimeout(() => setStatusToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [statusToast]);

  const handleSelectKit = useCallback((kitId: KitId) => {
    const assets = getAssetsByKit(kitId);
    const firstAsset = assets[0];
    setDetroitOptions((prev) => ({
      ...prev,
      selectedKit: kitId,
      selectedAsset: firstAsset ? firstAsset.id : prev.selectedAsset,
      doorOpen: false,
      switchesActive: true,
      cameraRotate: true,
      caseState: firstAsset?.id === 'kit6_35_broken_storefront_window' ? 'smashed' : 'intact',
      explodeAmount: 0,
    }));
  }, []);

  const handleSelectAsset = useCallback((assetId: DetroitAssetId) => {
    const def = getAssetById(assetId);
    setDetroitOptions((prev) => ({
      ...prev,
      selectedKit: def.kitId,
      selectedAsset: assetId,
      doorOpen: false,
      switchesActive: true,
      cameraRotate: true,
      caseState: assetId === 'kit6_35_broken_storefront_window' ? 'smashed' : 'intact',
      explodeAmount: 0,
    }));
  }, []);

  const handleSelectState = useCallback((state: TransformationState) => {
    setWeaponConfig((prev) => ({ ...prev, activeState: state }));
  }, []);

  const handleSelectQuincyForm = useCallback((form: QuincyFormState) => {
    setQuincyConfig((prev) => ({ ...prev, activeForm: form }));
  }, []);

  const handleSelectCamera = useCallback((view: CameraViewId) => {
    setActiveCamera(view);
    weaponStudioRef.current?.setCameraView(view);
  }, []);

  const handleSelectDetroitCamera = useCallback((view: DetroitCameraViewId) => {
    setDetroitCamera(view);
    detroitStudioRef.current?.setCameraView(view);
  }, []);

  const handleToggleBackdrop = useCallback(() => {
    setDarkBackdrop((prev) => {
      const next = !prev;
      weaponStudioRef.current?.setDarkBackdrop(next);
      detroitStudioRef.current?.setDarkBackdrop(next);
      return next;
    });
  }, []);

  const handleToggleWireframe = useCallback(() => {
    setWireframe((prev) => {
      const next = !prev;
      weaponStudioRef.current?.setWireframe(next);
      detroitStudioRef.current?.setWireframe(next);
      return next;
    });
  }, []);

  const handleToggleScaleRef = useCallback(() => {
    setShowScaleRef((prev) => {
      const next = !prev;
      weaponStudioRef.current?.setShowScaleRef(next);
      detroitStudioRef.current?.setShowScaleRef(next);
      if (next) {
        if (isRealistic) setDetroitCamera('scale');
        else setActiveCamera('scale');
      }
      return next;
    });
  }, [isRealistic]);

  const handleLoadTemplate = useCallback(
    (templateKey: string) => {
      const factory = STARTER_TEMPLATES[templateKey];
      if (!factory) return;
      setWeaponConfig((prev) => {
        const next = factory();
        next.activeState =
          templateKey === 'kurogane'
            ? prev.activeState
            : prev.activeState === 'sealed'
              ? 'shikai'
              : prev.activeState;
        return next;
      });
      showToast('ok', `Loaded ${templateKey} template`);
    },
    [showToast],
  );

  const handleLoadQuincyTemplate = useCallback(
    (templateKey: string) => {
      const factory = QUINCY_STARTER_TEMPLATES[templateKey];
      if (!factory) return;
      const next = factory();
      setQuincyConfig((prev) => ({ ...next, activeForm: prev.activeForm }));
      showToast('ok', `Loaded ${next.name} preset`);
    },
    [showToast],
  );

  const handleRandomizeActive = useCallback(() => {
    if (isQuincy) {
      const next = generateRandomQuincyBow();
      setQuincyConfig((prev) => ({ ...next, activeForm: prev.activeForm }));
      showToast('ok', `Manifested random Spirit Bow "${next.name}"`);
    } else {
      const next = generateRandomZanpakuto();
      setWeaponConfig((prev) => ({ ...next, activeState: prev.activeState }));
      showToast('ok', `Forged random Zanpakuto "${next.name}"`);
    }
  }, [isQuincy, showToast]);

  const handleEvolveVollstandig = useCallback(() => {
    setQuincyConfig((prev) => evolveVollstandigFromBase(prev));
    showToast('ok', 'Synced Vollständig evolution from Base Spirit Bow');
  }, [showToast]);

  const handleExportGlb = useCallback(async () => {
    if (isRealistic) {
      const studio = detroitStudioRef.current;
      if (!studio) return;
      setExportingGlb(true);
      const built = studio.buildAssetForExport(detroitOptions.selectedAsset, {
        ...detroitOptions,
        explodeAmount: 0,
      });
      try {
        const res = await exportDetroitAssetGlb(built, detroitOptions);
        showToast('ok', `Exported Unity 6 GLB ${res.filename} (${formatBytes(res.bytes)})`);
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'GLB export failed.');
      } finally {
        built.dispose();
        setExportingGlb(false);
      }
      return;
    }

    const root = weaponStudioRef.current?.getWeaponRoot();
    if (!root) return;
    setExportingGlb(true);
    try {
      const meta = isQuincy
        ? { name: quincyConfig.name, stateLabel: quincyConfig.activeForm }
        : { name: weaponConfig.name, stateLabel: weaponConfig.activeState };
      const res = await exportWeaponGlb(root, meta);
      showToast('ok', `Exported ${res.filename} (${formatBytes(res.bytes)})`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'GLB export failed.');
    } finally {
      setExportingGlb(false);
    }
  }, [isRealistic, detroitOptions, isQuincy, quincyConfig, weaponConfig, showToast]);

  const handleExportKitZip = useCallback(async () => {
    if (!detroitStudioRef.current) return;
    setExportingZip(true);
    try {
      const res = await exportDetroitKitZip(
        detroitOptions.selectedKit,
        detroitStudioRef.current.buildAssetForExport,
        detroitStudioRef.current.buildPropForExport,
      );
      showToast('ok', `Packed ${res.fileCount} GLBs into ${res.filename} (${formatBytes(res.bytes)})`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Kit ZIP export failed.');
    } finally {
      setExportingZip(false);
    }
  }, [detroitOptions.selectedKit, showToast]);

  const handleExportAllKitsZip = useCallback(async () => {
    if (!detroitStudioRef.current) return;
    setExportingAllZip(true);
    try {
      const res = await exportAllDetroitKitsZip(
        detroitStudioRef.current.buildAssetForExport,
        detroitStudioRef.current.buildPropForExport,
      );
      showToast('ok', `Packed ALL ${res.fileCount} GLBs into ${res.filename} (${formatBytes(res.bytes)})`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'All-Kits ZIP export failed.');
    } finally {
      setExportingAllZip(false);
    }
  }, [showToast]);

  const handleExportJson = useCallback(() => {
    try {
      if (isRealistic) {
        const res = exportDetroitManifestJson(detroitOptions.selectedKit);
        showToast('ok', `Downloaded ${res.filename} (${formatBytes(res.bytes)})`);
        return;
      }
      const res = isQuincy
        ? exportWeaponJson(quincyConfig, 'quincyConfig')
        : exportWeaponJson(weaponConfig, 'weaponConfig');
      showToast('ok', `Downloaded ${res.filename} (${formatBytes(res.bytes)})`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'JSON export failed.');
    }
  }, [isRealistic, detroitOptions.selectedKit, isQuincy, quincyConfig, weaponConfig, showToast]);

  const handleImportJson = useCallback(
    (rawText: string) => {
      try {
        const rawObj = JSON.parse(rawText) as { weaponSystem?: string };
        if (rawObj?.weaponSystem === 'quincy') {
          const parsedQ = parseQuincyConfigJson(rawText);
          setQuincyConfig(parsedQ);
          setStudioMode('quincy');
          showToast('ok', `Imported Quincy bow "${parsedQ.name}"`);
        } else {
          const parsed = parseWeaponConfigJson(rawText);
          setWeaponConfig(parsed);
          setStudioMode('shinigami');
          showToast('ok', `Imported "${parsed.name}" configuration`);
        }
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Invalid JSON');
      }
    },
    [showToast],
  );

  const activeDetroitDef = useMemo(
    () => getAssetById(detroitOptions.selectedAsset),
    [detroitOptions.selectedAsset],
  );
  const activeDetroitKit = useMemo(
    () => getKitById(detroitOptions.selectedKit),
    [detroitOptions.selectedKit],
  );

  const hudTitle = isRealistic
    ? `#${String(activeDetroitDef.itemNumber).padStart(2, '0')} ${activeDetroitDef.name}`
    : isQuincy
      ? quincyConfig.name
      : weaponConfig.name;

  return (
    <div
      data-testid="legacy-kits-archive"
      className={`h-screen w-screen flex flex-col overflow-hidden ${
        darkBackdrop ? 'bg-[#0e1015] text-zinc-100' : 'bg-[#e9ecf0] text-zinc-900'
      }`}
    >
      {/* Return banner to Fillmore Detroit Interior 3D Modeler */}
      <div className="h-9 shrink-0 px-4 flex items-center justify-between bg-[#151822] border-b border-zinc-800 text-xs">
        <button
          type="button"
          onClick={onBackToVenue}
          data-testid="back-to-venue-btn"
          className="flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Fillmore Detroit 3D Interior Modeler</span>
        </button>
        <span className="text-zinc-400">Legacy Robbery Kits Archive (Loaded On Demand)</span>
      </div>

      <TopBar
        studioMode={studioMode}
        onSelectStudioMode={setStudioMode}
        activeKit={detroitOptions.selectedKit}
        onSelectKit={handleSelectKit}
        onExportKitZip={handleExportKitZip}
        exportingZip={exportingZip}
        onExportAllKitsZip={handleExportAllKitsZip}
        exportingAllZip={exportingAllZip}
        activeState={weaponConfig.activeState}
        onSelectState={handleSelectState}
        activeQuincyForm={quincyConfig.activeForm}
        onSelectQuincyForm={handleSelectQuincyForm}
        onRandomize={handleRandomizeActive}
        onExportGlb={handleExportGlb}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        exportingGlb={exportingGlb}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        darkBackdrop={darkBackdrop}
      />

      <main className="flex-1 min-h-0 flex relative overflow-hidden">
        <div className="flex-1 min-w-0 relative overflow-hidden">
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          <div className="pointer-events-none absolute top-4 left-5 z-10 select-none text-zinc-100">
            <div className="font-display text-base font-semibold leading-tight">{hudTitle}</div>
            <div className="text-xs mt-0.5 text-zinc-300">
              {isRealistic ? `${activeDetroitKit.numberLabel} · ${activeDetroitKit.title}` : studioMode}
            </div>
          </div>

          {statusToast && (
            <div className="absolute top-4 right-5 z-20 px-3.5 py-2 rounded border text-xs font-medium bg-[#151922] border-zinc-700 text-zinc-100 shadow-md">
              {statusToast.text}
            </div>
          )}

          {contextLost && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-zinc-950/90 p-6">
              <div className="max-w-sm text-center space-y-2">
                <h2 className="font-display text-lg font-semibold text-white">3D Viewport Paused</h2>
                <p className="text-xs text-zinc-400">Reload the page to restore WebGL.</p>
              </div>
            </div>
          )}

          <ViewportToolbar
            studioMode={studioMode}
            activeCamera={activeCamera}
            onSelectCamera={handleSelectCamera}
            detroitCamera={detroitCamera}
            onSelectDetroitCamera={handleSelectDetroitCamera}
            darkBackdrop={darkBackdrop}
            onToggleBackdrop={handleToggleBackdrop}
            wireframe={wireframe}
            onToggleWireframe={handleToggleWireframe}
            showScaleRef={showScaleRef}
            onToggleScaleRef={handleToggleScaleRef}
            metrics={metrics}
            detroitMetrics={detroitMetrics}
          />
        </div>

        {sidebarOpen &&
          (isRealistic ? (
            <DetroitSidebar
              options={detroitOptions}
              metrics={detroitMetrics}
              darkBackdrop={darkBackdrop}
              activeClipName={activeClipName}
              isClipPlaying={isClipPlaying}
              onChangeOptions={setDetroitOptions}
              onSelectKit={handleSelectKit}
              onSelectAsset={handleSelectAsset}
              onSelectClip={(clipName) => detroitStudioRef.current?.setAnimationClip(clipName)}
              onTogglePlayClip={() => detroitStudioRef.current?.setAnimationPlaying(!isClipPlaying)}
              onResetClip={() => detroitStudioRef.current?.resetAnimationPose()}
            />
          ) : isQuincy ? (
            <QuincySidebar
              config={quincyConfig}
              resolved={resolvedQuincy}
              darkBackdrop={darkBackdrop}
              onChangeConfig={setQuincyConfig}
              onSelectForm={handleSelectQuincyForm}
              onLoadTemplate={handleLoadQuincyTemplate}
              onRandomize={handleRandomizeActive}
              onEvolveVollstandig={handleEvolveVollstandig}
            />
          ) : (
            <CustomizationSidebar
              config={weaponConfig}
              resolved={resolvedParams}
              darkBackdrop={darkBackdrop}
              onChangeConfig={setWeaponConfig}
              onSelectState={handleSelectState}
              onLoadTemplate={handleLoadTemplate}
              onRandomize={handleRandomizeActive}
            />
          ))}
      </main>
    </div>
  );
}
