/**
 * Viewport Controls Component
 *
 * Controls for 3D viewport: layers, rotation, reset
 */

import { RotateCw, Eye, EyeOff, RefreshCw, Layers } from 'lucide-react';
import { useViewportStore } from '../../stores/useViewportStore';

export function ViewportControls() {
  const layers = useViewportStore((s) => s.layers);
  const autoRotate = useViewportStore((s) => s.autoRotate);
  const toggleLayer = useViewportStore((s) => s.toggleLayer);
  const setAutoRotate = useViewportStore((s) => s.setAutoRotate);
  const resetCamera = useViewportStore((s) => s.resetCamera);

  return (
    <div className="absolute bottom-4 left-4 flex flex-col gap-2">
      {/* Layer toggles */}
      <div className="glass-panel p-2 flex flex-col gap-1">
        <span className="text-xs text-primary-400 px-2 pb-1 border-b border-white/5 flex items-center gap-1.5">
          <Layers size={12} />
          Layers
        </span>

        <button
          onClick={() => toggleLayer('skin')}
          className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
            layers.skin
              ? 'bg-accent/20 text-accent-light'
              : 'text-primary-400 hover:bg-white/5'
          }`}
        >
          {layers.skin ? <Eye size={14} /> : <EyeOff size={14} />}
          Body
        </button>

        <button
          onClick={() => toggleLayer('points')}
          className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
            layers.points
              ? 'bg-accent/20 text-accent-light'
              : 'text-primary-400 hover:bg-white/5'
          }`}
        >
          {layers.points ? <Eye size={14} /> : <EyeOff size={14} />}
          Points
        </button>

        <button
          onClick={() => toggleLayer('labels')}
          className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
            layers.labels
              ? 'bg-accent/20 text-accent-light'
              : 'text-primary-400 hover:bg-white/5'
          }`}
        >
          {layers.labels ? <Eye size={14} /> : <EyeOff size={14} />}
          Labels
        </button>
      </div>

      {/* View controls */}
      <div className="glass-panel p-2 flex gap-1">
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`p-2 rounded-lg text-xs transition-colors ${
            autoRotate
              ? 'bg-accent/20 text-accent-light'
              : 'text-primary-400 hover:bg-white/5'
          }`}
          title="Auto-rotate"
        >
          <RotateCw size={14} className={autoRotate ? 'animate-spin' : ''} />
        </button>

        <button
          onClick={resetCamera}
          className="p-2 rounded-lg text-primary-400 hover:bg-white/5 transition-colors"
          title="Reset view"
        >
          <RefreshCw size={14} />
        </button>
      </div>
    </div>
  );
}
