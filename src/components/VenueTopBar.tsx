import { Archive, Download, Loader2, PanelRight } from 'lucide-react';
import { VenueSectionMode } from '../venue/fillmoreSpecs';

export type ActiveBuildingId = 'ford_plant' | 'oakland_jail' | 'fillmore';

interface VenueTopBarProps {
  activeBuilding: ActiveBuildingId;
  onSelectBuilding: (building: ActiveBuildingId) => void;
  sectionMode: VenueSectionMode;
  onSelectSection: (mode: VenueSectionMode) => void;
  onOpenLegacyKits: () => void;
  onExportActiveGlb: () => void;
  exportingGlb: boolean;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
}

const SECTION_TABS: Array<{ id: VenueSectionMode; label: string }> = [
  { id: 'full', label: 'Full' },
  { id: 'interior', label: 'Interior' },
  { id: 'exterior', label: 'Exterior' },
];

export function VenueTopBar({
  activeBuilding,
  onSelectBuilding,
  sectionMode,
  onSelectSection,
  onOpenLegacyKits,
  onExportActiveGlb,
  exportingGlb,
  inspectorOpen,
  onToggleInspector,
}: VenueTopBarProps) {
  return (
    <header className="h-12 shrink-0 flex items-center justify-between px-4 bg-[#11141c] border-b border-zinc-800/90 text-zinc-100 select-none z-20">
      {/* Zone 1: Brand + Active Michigan Location Selector */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <span className="h-2.5 w-2.5 bg-amber-500 rotate-45 shrink-0" aria-hidden="true" />
          <span className="font-display text-sm font-semibold tracking-tight whitespace-nowrap text-zinc-100">
            MI Interior 3D
          </span>
        </div>

        <span className="h-4 w-px bg-zinc-800 shrink-0" aria-hidden="true" />

        <select
          aria-label="Select 3D Building"
          data-testid="building-selector"
          value={activeBuilding}
          onChange={(e) => onSelectBuilding(e.target.value as ActiveBuildingId)}
          className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-700/90 text-xs font-medium text-amber-200 focus:outline-none focus:border-amber-500 cursor-pointer"
        >
          <option value="ford_plant">Ford Rouge · Dearborn Plant</option>
          <option value="oakland_jail">Oakland County Jail · 1F Intake</option>
          <option value="fillmore">The Fillmore Detroit · Venue</option>
        </select>
      </div>

      {/* Zone 2: Clean single-line view switcher (max 4 items) */}
      <nav aria-label="Building Views" className="flex items-center gap-1">
        {SECTION_TABS.map((tab) => {
          const active = sectionMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSection(tab.id)}
              data-testid={`section-tab-${tab.id}`}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          );
        })}

        <span className="mx-1.5 h-4 w-px bg-zinc-800" aria-hidden="true" />

        <button
          type="button"
          onClick={onOpenLegacyKits}
          data-testid="open-legacy-kits-btn"
          title="Open background Robbery Kits archive (not loaded on startup)"
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Archive className="w-3.5 h-3.5" />
          <span>Legacy Kits</span>
        </button>
      </nav>

      {/* Zone 3: Primary Unity Export CTA + Inspector Toggle */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onExportActiveGlb}
          disabled={exportingGlb}
          data-testid="topbar-export-glb-btn"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-zinc-950 transition-colors whitespace-nowrap cursor-pointer"
        >
          {exportingGlb ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          <span>Export Unity GLB</span>
        </button>

        <button
          type="button"
          onClick={onToggleInspector}
          aria-label={inspectorOpen ? 'Hide Inspector' : 'Show Inspector'}
          aria-pressed={inspectorOpen}
          data-testid="toggle-inspector-btn"
          className={`p-1.5 rounded border transition-colors cursor-pointer ${
            inspectorOpen
              ? 'bg-zinc-800 border-zinc-700 text-zinc-100'
              : 'bg-transparent border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60'
          }`}
        >
          <PanelRight className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
