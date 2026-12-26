import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  Layers,
  Loader2,
  Package,
  Sun,
  Type,
} from 'lucide-react';
import {
  VenueLightingPreset,
  VenueMetrics,
  VenueSectionMode,
  VenueSeatingMode,
  VenueVisibilityOptions,
} from '../venue/fillmoreSpecs';

interface VenueInspectorProps {
  options: VenueVisibilityOptions;
  metrics: VenueMetrics | null;
  onChangeOptions: (updater: (prev: VenueVisibilityOptions) => VenueVisibilityOptions) => void;
  onExportGlb: (mode: VenueSectionMode) => void;
  onExportUnityZip: () => void;
  exportingGlb: boolean;
  exportingZip: boolean;
}

const LIGHTING_PRESETS: Array<{ id: VenueLightingPreset; label: string; desc: string }> = [
  { id: 'concert_night', label: 'Concert Night', desc: 'Detroit dusk + warm marquee & chandeliers' },
  { id: 'golden_gala', label: 'Golden Gala', desc: 'Warm chandelier & amber proscenium glow' },
  { id: 'work_lights', label: 'Work Lights', desc: 'Bright neutral interior geometry inspection' },
  { id: 'daylight', label: 'Woodward Day', desc: 'Afternoon sunlight on terracotta facade' },
  { id: 'bake_clay', label: 'Bake Clay GI', desc: 'Clay lightmap bounce & fixture placement check' },
];

const STAGE_ACCENT_SWATCHES = [
  { label: 'Amber Gold', hex: '#d97706' },
  { label: 'Fillmore Crimson', hex: '#dc2626' },
  { label: 'Electric Cobalt', hex: '#2563eb' },
  { label: 'Motown Violet', hex: '#9333ea' },
  { label: 'Warm White', hex: '#fde68a' },
];

export function VenueInspector({
  options,
  metrics,
  onChangeOptions,
  onExportGlb,
  onExportUnityZip,
  exportingGlb,
  exportingZip,
}: VenueInspectorProps) {
  const [hierarchyOpen, setHierarchyOpen] = useState(false);

  const toggleBool = (
    key:
      | 'roofCutaway'
      | 'rightWallCutaway'
      | 'showStreetContext'
      | 'showChandeliers'
      | 'showStageBeams'
      | 'showPropsAndBackline',
  ) => {
    onChangeOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <aside className="w-[312px] shrink-0 h-full overflow-y-auto bg-[#12161f] border-l border-zinc-800/90 text-zinc-200 flex flex-col divide-y divide-zinc-800/80">
      {/* 1. Unity 6 Baked-Lighting Export Section */}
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
          Exports clean static meshes with expanded instanced seats &amp; bulbs, lightmap-ready
          naming, Baked Light coordinates, and an auto-setup Unity C# Editor script.
        </p>

        <button
          type="button"
          onClick={onExportUnityZip}
          disabled={exportingZip || exportingGlb}
          data-testid="export-unity-zip-btn"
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
              ] as Array<{ mode: VenueSectionMode; label: string }>
            ).map((item) => (
              <button
                key={item.mode}
                type="button"
                onClick={() => onExportGlb(item.mode)}
                disabled={exportingGlb || exportingZip}
                data-testid={`export-glb-${item.mode}-btn`}
                className="flex items-center justify-center gap-1 py-1.5 px-2 rounded text-[11px] font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Download className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Architectural Cutaways & Floor Plan */}
      <section className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
            Architecture &amp; Cutaways
          </h2>
        </div>

        {/* Seating Configuration */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-zinc-400">Main Floor Configuration</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'ga_concert', label: 'GA Concert Pit' },
                { id: 'full_seated', label: 'Full Seated' },
              ] as Array<{ id: VenueSeatingMode; label: string }>
            ).map((opt) => {
              const active = options.seatingMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeOptions((p) => ({ ...p, seatingMode: opt.id }))}
                  data-testid={`seating-${opt.id}-btn`}
                  className={`py-1.5 px-2 rounded text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                      : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Visibility Toggles */}
        <div className="space-y-1.5 pt-1">
          {(
            [
              { key: 'roofCutaway', label: 'Roof & Ceiling Cutaway' },
              { key: 'rightWallCutaway', label: 'Right Side Wall Cutaway' },
              { key: 'showChandeliers', label: 'Historic Crystal Chandeliers' },
              { key: 'showPropsAndBackline', label: 'Stage Rig, Truss & PA Stacks' },
              { key: 'showStageBeams', label: 'Preview Concert Light Beams' },
              { key: 'showStreetContext', label: 'Woodward Ave Sidewalk Context' },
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
                  data-testid={`toggle-${item.key}`}
                  className="h-3.5 w-3.5 accent-amber-500 rounded cursor-pointer"
                />
              </label>
            );
          })}
        </div>
      </section>

      {/* 3. Lighting & Lightmap Bake Preview */}
      <section className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Sun className="w-4 h-4 text-amber-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
            Lighting &amp; Bake Preview
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {LIGHTING_PRESETS.map((preset) => {
            const active = options.lightingPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChangeOptions((p) => ({ ...p, lightingPreset: preset.id }))}
                data-testid={`lighting-preset-${preset.id}`}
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

        {/* Fixture Warmth Slider */}
        <div className="space-y-1 pt-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">Fixture Emission &amp; Warmth</span>
            <span className="font-mono tabular-nums text-zinc-200">
              {Math.round(options.warmthIntensity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.6}
            step={0.05}
            value={options.warmthIntensity}
            onChange={(e) =>
              onChangeOptions((p) => ({ ...p, warmthIntensity: Number(e.target.value) }))
            }
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Stage Wash Accent */}
        <div className="space-y-1.5">
          <div className="text-[11px] text-zinc-400">Stage Rig Accent Wash</div>
          <div className="flex items-center gap-2">
            {STAGE_ACCENT_SWATCHES.map((sw) => {
              const selected = options.stageAccentColor.toLowerCase() === sw.hex.toLowerCase();
              return (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.label}
                  onClick={() => onChangeOptions((p) => ({ ...p, stageAccentColor: sw.hex }))}
                  className={`h-6 w-6 rounded border transition-transform cursor-pointer ${
                    selected ? 'border-white scale-110' : 'border-zinc-700 hover:scale-105'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Live Woodward Marquee Signage */}
      <section className="p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <Type className="w-4 h-4 text-amber-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
            Woodward Marquee Sign
          </h2>
        </div>

        <div className="space-y-2">
          <div>
            <label htmlFor="marquee-headline" className="block text-[11px] text-zinc-400 mb-1">
              Headline
            </label>
            <input
              id="marquee-headline"
              type="text"
              maxLength={32}
              value={options.marqueeHeadline}
              onChange={(e) =>
                onChangeOptions((p) => ({ ...p, marqueeHeadline: e.target.value }))
              }
              className="w-full px-2.5 py-1.5 rounded bg-zinc-900 border border-zinc-700/90 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label htmlFor="marquee-subline" className="block text-[11px] text-zinc-400 mb-1">
              Show Details
            </label>
            <input
              id="marquee-subline"
              type="text"
              maxLength={44}
              value={options.marqueeSubline}
              onChange={(e) =>
                onChangeOptions((p) => ({ ...p, marqueeSubline: e.target.value }))
              }
              className="w-full px-2.5 py-1.5 rounded bg-zinc-900 border border-zinc-700/90 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </section>

      {/* 5. Collapsible Static Lightmap Hierarchy Breakdown */}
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
