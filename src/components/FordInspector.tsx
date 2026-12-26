import { useState } from 'react';
import {
  Car,
  ChevronDown,
  ChevronRight,
  Crosshair,
  Download,
  Layers,
  Loader2,
  Package,
  Sparkles,
  Sun,
  Wrench,
} from 'lucide-react';
import {
  FordLightingPreset,
  FordSectionMode,
  FordVenueMetrics,
  FordVisibilityOptions,
} from '../ford/fordPlantSpecs';
import {
  FORD_INTERIOR_TRIM_FINISHES,
  FORD_INTERIOR_TRIM_ORDER,
  FORD_TRIM_WEAVE_SCALE_MAX,
  FORD_TRIM_WEAVE_SCALE_MIN,
} from '../ford/fordCarbonTrim';

interface FordInspectorProps {
  options: FordVisibilityOptions;
  metrics: FordVenueMetrics | null;
  onChangeOptions: (updater: (prev: FordVisibilityOptions) => FordVisibilityOptions) => void;
  onFocusTrimStation: () => void;
  onFocusToolBench: () => void;
  onFocusVehicle: () => void;
  onExportGlb: (mode: FordSectionMode) => void;
  onExportUnityZip: () => void;
  exportingGlb: boolean;
  exportingZip: boolean;
}

const FORD_LIGHTING_PRESETS: Array<{ id: FordLightingPreset; label: string; desc: string }> = [
  { id: 'shift_daylight', label: 'Dearborn Daylight', desc: 'North-light sawtooth monitors + 5000K high-bay LEDs' },
  { id: 'night_shift', label: 'Night Shift A', desc: 'Bright assembly tunnel & Miller Rd portal vs dusk sky' },
  { id: 'golden_rouge', label: 'Rouge Sunset', desc: 'Warm low sun across kiln brick & twin smokestacks' },
  { id: 'work_inspection', label: 'Work Inspection', desc: 'Uniform high-CRI visibility across trusses & floor' },
  { id: 'bake_clay', label: 'Bake Clay GI', desc: 'Clay lightmap bounce & high-bay anchor verification' },
];

export function FordInspector({
  options,
  metrics,
  onChangeOptions,
  onFocusTrimStation,
  onFocusToolBench,
  onFocusVehicle,
  onExportGlb,
  onExportUnityZip,
  exportingGlb,
  exportingZip,
}: FordInspectorProps) {
  const [hierarchyOpen, setHierarchyOpen] = useState(false);
  const activeTrim = FORD_INTERIOR_TRIM_FINISHES[options.interiorTrimFinish];

  const toggleBool = (
    key:
      | 'roofCutaway'
      | 'frontWallCutaway'
      | 'showVehicles'
      | 'showRobotsAndWorkers'
      | 'showMezzanineAndGear'
      | 'showExteriorContext',
  ) => {
    onChangeOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <aside className="w-[312px] shrink-0 h-full overflow-y-auto bg-[#12161f] border-l border-zinc-800/90 text-zinc-200 flex flex-col divide-y divide-zinc-800/80">
      {/* 1. Unity 6 Baked-Lighting Export */}
      <section className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-amber-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
              Unity 6 Baked GI Export
            </h2>
          </div>
          <span className="text-[11px] font-mono text-zinc-400">1u = 1m</span>
        </div>

        <p className="text-[11px] leading-relaxed text-zinc-400">
          Exports the Rouge Dearborn Assembly Plant with static trusses, high-bay LED &amp;
          Quality Tunnel light anchors, and a Unity 6 Lightmap UV2 C# Editor script.
        </p>

        <button
          type="button"
          onClick={onExportUnityZip}
          disabled={exportingZip || exportingGlb}
          data-testid="ford-export-zip-btn"
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded text-xs font-semibold bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-zinc-950 transition-colors cursor-pointer"
        >
          {exportingZip ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Package className="w-3.5 h-3.5" />
          )}
          <span>Download Unity 6 Baked-Lighting ZIP</span>
        </button>

        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-zinc-400">Single .GLB Export</div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { mode: 'interior', label: 'Interior' },
                { mode: 'exterior', label: 'Exterior' },
                { mode: 'full', label: 'Full' },
              ] as Array<{ mode: FordSectionMode; label: string }>
            ).map((item) => (
              <button
                key={item.mode}
                type="button"
                onClick={() => onExportGlb(item.mode)}
                disabled={exportingGlb || exportingZip}
                data-testid={`ford-export-glb-${item.mode}-btn`}
                className="flex items-center justify-center gap-1 py-1.5 px-2 rounded text-[11px] font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Download className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Dashboard & Center Console Trim PBR Shader */}
      <section className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
              Dashboard &amp; Console Trim
            </h2>
          </div>
          <span className="text-[10px] font-mono text-zinc-400">Aniso PBR</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {FORD_INTERIOR_TRIM_ORDER.map((finishId) => {
            const prof = FORD_INTERIOR_TRIM_FINISHES[finishId];
            const active = options.interiorTrimFinish === finishId;
            return (
              <button
                key={finishId}
                type="button"
                onClick={() => onChangeOptions((p) => ({ ...p, interiorTrimFinish: finishId }))}
                data-testid={`ford-trim-${finishId}`}
                className={`text-left px-2.5 py-1.5 rounded border text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-500/15 border-amber-500/60 text-amber-100'
                    : 'bg-zinc-900/70 border-zinc-800/90 text-zinc-300 hover:border-zinc-700 hover:text-white'
                }`}
              >
                {prof.label}
              </button>
            );
          })}
        </div>

        <p className="text-[10px] leading-snug text-zinc-400">{activeTrim.shortDesc}</p>

        {options.interiorTrimFinish !== 'oem_graphite' && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-400">Weave Density</span>
              <span className="font-mono tabular-nums text-zinc-200">
                {options.carbonWeaveScale.toFixed(2)}×
              </span>
            </div>
            <input
              type="range"
              min={FORD_TRIM_WEAVE_SCALE_MIN}
              max={FORD_TRIM_WEAVE_SCALE_MAX}
              step={0.05}
              value={options.carbonWeaveScale}
              onChange={(e) =>
                onChangeOptions((p) => ({ ...p, carbonWeaveScale: Number(e.target.value) }))
              }
              data-testid="ford-trim-weave-scale"
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        )}

        <button
          type="button"
          onClick={onFocusTrimStation}
          data-testid="ford-focus-trim-station-btn"
          className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded text-[11px] font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-100 transition-colors cursor-pointer"
        >
          <Crosshair className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>Inspect Dashboard &amp; Console</span>
        </button>
      </section>

      {/* 3. Plant Architecture & Assembly Line Layers */}
      <section className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
            Plant Layers &amp; Cutaways
          </h2>
        </div>

        <div className="space-y-1.5">
          {(
            [
              { key: 'roofCutaway', label: 'Sawtooth Roof & Trusses Cutaway' },
              { key: 'frontWallCutaway', label: 'Miller Rd Facade Cutaway' },
              { key: 'showVehicles', label: 'F-Series Line Trucks & Monorail' },
              { key: 'showRobotsAndWorkers', label: 'FANUC Robotics & Line Crew' },
              { key: 'showMezzanineAndGear', label: 'East Catwalk, SCADA & AGVs' },
              { key: 'showExteriorContext', label: 'Powerhouse Stacks & Miller Rd' },
            ] as const
          ).map((item) => {
            const checked = options[item.key];
            return (
              <label
                key={item.key}
                className="flex items-center justify-between py-1 text-xs text-zinc-300 cursor-pointer hover:text-white"
              >
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBool(item.key)}
                  data-testid={`ford-toggle-${item.key}`}
                  className="h-3.5 w-3.5 accent-amber-500 rounded cursor-pointer"
                />
              </label>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          <button
            type="button"
            onClick={onFocusVehicle}
            data-testid="ford-focus-vehicle-btn"
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded text-[11px] font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-100 transition-colors cursor-pointer"
          >
            <Car className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Inspect F-150 3D Truck</span>
          </button>

          <button
            type="button"
            onClick={onFocusToolBench}
            data-testid="ford-focus-tool-bench-btn"
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded text-[11px] font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-100 transition-colors cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Inspect 3D Tools &amp; Nutrunner</span>
          </button>
        </div>
      </section>

      {/* 3. Lighting & Bake Preview */}
      <section className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Sun className="w-4 h-4 text-amber-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
            Lighting &amp; Bake Preview
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {FORD_LIGHTING_PRESETS.map((preset) => {
            const active = options.lightingPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChangeOptions((p) => ({ ...p, lightingPreset: preset.id }))}
                data-testid={`ford-lighting-${preset.id}`}
                className={`text-left px-2.5 py-1.5 rounded border transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-100'
                    : 'bg-zinc-900/70 border-zinc-800/90 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <div className="text-xs font-medium">{preset.label}</div>
                <div className="text-[10px] text-zinc-400">{preset.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="space-y-1 pt-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">High-Bay LED Output</span>
            <span className="font-mono tabular-nums text-zinc-200">
              {Math.round(options.highBayIntensity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.6}
            step={0.05}
            value={options.highBayIntensity}
            onChange={(e) =>
              onChangeOptions((p) => ({ ...p, highBayIntensity: Number(e.target.value) }))
            }
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>
      </section>

      {/* 4. Collapsible Unity Static Hierarchy */}
      <section className="p-4">
        <button
          type="button"
          onClick={() => setHierarchyOpen((o) => !o)}
          className="w-full flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-300 hover:text-white cursor-pointer"
        >
          <span>Unity Static Hierarchy ({metrics?.groups.length ?? 0})</span>
          {hierarchyOpen ? (
            <ChevronDown className="w-3.5 h-3.5" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" />
          )}
        </button>

        {hierarchyOpen && metrics && (
          <div className="mt-2.5 space-y-1">
            {metrics.groups.map((grp) => (
              <div
                key={grp.name}
                className="flex items-center justify-between text-[11px] py-1 border-b border-zinc-800/60 last:border-b-0"
              >
                <span className="truncate text-zinc-300 pr-2" title={grp.name}>
                  {grp.name}
                </span>
                <span className="font-mono tabular-nums text-zinc-400 shrink-0">
                  {grp.triangles.toLocaleString()} △
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </aside>
  );
}
