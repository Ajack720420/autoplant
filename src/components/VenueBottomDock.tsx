import { ChevronDown, ChevronUp, Grid, Ruler, Scissors } from 'lucide-react';
import {
  VENUE_CAMERA_PRESETS,
  VenueCameraId,
  VenueMetrics,
} from '../venue/fillmoreSpecs';

interface VenueBottomDockProps {
  activeCamera: VenueCameraId;
  onSelectCamera: (id: VenueCameraId) => void;
  roofCutaway: boolean;
  onToggleRoofCutaway: () => void;
  rightWallCutaway: boolean;
  onToggleWallCutaway: () => void;
  wireframe: boolean;
  onToggleWireframe: () => void;
  showScaleRef: boolean;
  onToggleScaleRef: () => void;
  dockExpanded: boolean;
  onToggleDock: () => void;
  metrics: VenueMetrics | null;
}

export function VenueBottomDock({
  activeCamera,
  onSelectCamera,
  roofCutaway,
  onToggleRoofCutaway,
  rightWallCutaway,
  onToggleWallCutaway,
  wireframe,
  onToggleWireframe,
  showScaleRef,
  onToggleScaleRef,
  dockExpanded,
  onToggleDock,
  metrics,
}: VenueBottomDockProps) {
  return (
    <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 max-w-[calc(100%-2rem)]">
      {dockExpanded ? (
        <div className="pointer-events-auto flex flex-col items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#11141c]/95 border border-zinc-800 shadow-xl">
          {/* Camera presets row + Quick toggles */}
          <div className="flex items-center justify-center gap-0.5 whitespace-nowrap">
            {VENUE_CAMERA_PRESETS.map((preset) => {
              const active = activeCamera === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectCamera(preset.id)}
                  data-testid={`cam-btn-${preset.id}`}
                  className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-amber-600 text-zinc-950 font-semibold'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  {preset.shortLabel}
                </button>
              );
            })}

            <span className="mx-1 h-4 w-px bg-zinc-700 shrink-0" aria-hidden="true" />

            <button
              type="button"
              onClick={onToggleRoofCutaway}
              data-testid="quick-roof-cut-btn"
              title="Toggle Roof & Ceiling Cutaway"
              className={`flex items-center gap-1 px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                roofCutaway
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 border border-transparent'
              }`}
            >
              <Scissors className="w-3 h-3" />
              <span>Roof</span>
            </button>

            <button
              type="button"
              onClick={onToggleWallCutaway}
              data-testid="quick-wall-cut-btn"
              title="Toggle Side Wall Architectural Cutaway"
              className={`flex items-center gap-1 px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                rightWallCutaway
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 border border-transparent'
              }`}
            >
              <Scissors className="w-3 h-3" />
              <span>Wall</span>
            </button>

            <button
              type="button"
              onClick={onToggleWireframe}
              title="Toggle Wireframe (Key: F)"
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                wireframe
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleScaleRef}
              title="Toggle 1.75m Unity Scale Figures (Key: R)"
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                showScaleRef
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleDock}
              title="Collapse Controls (Key: H)"
              data-testid="collapse-dock-btn"
              className="p-1.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Compact tabular metrics & walkthrough hint */}
          <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums text-zinc-400">
            {metrics && (
              <>
                <span>
                  {metrics.dimensionsMeters[0].toFixed(0)}×{metrics.dimensionsMeters[1].toFixed(1)}×
                  {metrics.dimensionsMeters[2].toFixed(0)}m
                </span>
                <span aria-hidden="true">·</span>
                <span>{metrics.triangleCount.toLocaleString()} tris</span>
                <span aria-hidden="true">·</span>
                <span>{metrics.bakedLightCount} baked lights</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-sans text-zinc-500">WASD / Q·E walkthrough · Orbit drag</span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={onToggleDock}
          data-testid="expand-dock-btn"
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#11141c]/95 border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-700 shadow-lg transition-colors cursor-pointer"
        >
          <ChevronUp className="w-3.5 h-3.5" />
          <span>Show Controls</span>
        </button>
      )}
    </div>
  );
}
