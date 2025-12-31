import { create } from 'zustand';
import type { Vector3D } from '../types';

interface ViewportState {
  // Camera
  cameraPosition: Vector3D;
  cameraTarget: Vector3D;
  zoom: number;
  isAnimating: boolean;

  // Body model
  bodyModel: 'neutral' | 'masculine' | 'feminine';

  // Layers
  layers: {
    skin: boolean;
    meridians: boolean;
    points: boolean;
    labels: boolean;
  };

  // Rotation
  autoRotate: boolean;
  rotationSpeed: number;

  // Actions
  setCameraPosition: (position: Vector3D) => void;
  setCameraTarget: (target: Vector3D) => void;
  setZoom: (zoom: number) => void;
  setIsAnimating: (animating: boolean) => void;
  setBodyModel: (model: 'neutral' | 'masculine' | 'feminine') => void;
  toggleLayer: (layer: keyof ViewportState['layers']) => void;
  setAutoRotate: (rotate: boolean) => void;
  resetCamera: () => void;
  focusOnRegion: (region: string) => void;
}

const DEFAULT_CAMERA_POSITION: Vector3D = { x: 0, y: 0.5, z: 3 };
const DEFAULT_CAMERA_TARGET: Vector3D = { x: 0, y: 0.5, z: 0 };
const DEFAULT_ZOOM = 1;

// Region focus positions for camera
const REGION_FOCUS: Record<string, { position: Vector3D; target: Vector3D }> = {
  head: { position: { x: 0, y: 1.2, z: 1.5 }, target: { x: 0, y: 1, z: 0 } },
  face: { position: { x: 0, y: 1, z: 1.2 }, target: { x: 0, y: 0.95, z: 0 } },
  neck: { position: { x: 0.5, y: 1, z: 1.5 }, target: { x: 0, y: 0.9, z: 0 } },
  shoulder: { position: { x: 1, y: 0.9, z: 1.5 }, target: { x: 0, y: 0.85, z: 0 } },
  upper_arm: { position: { x: 1.2, y: 0.7, z: 1.5 }, target: { x: 0.4, y: 0.7, z: 0 } },
  forearm: { position: { x: 1.2, y: 0.5, z: 1.5 }, target: { x: 0.4, y: 0.45, z: 0 } },
  hand: { position: { x: 1, y: 0.4, z: 1 }, target: { x: 0.4, y: 0.4, z: 0 } },
  chest: { position: { x: 0, y: 0.75, z: 2 }, target: { x: 0, y: 0.75, z: 0 } },
  abdomen: { position: { x: 0, y: 0.55, z: 2 }, target: { x: 0, y: 0.55, z: 0 } },
  upper_back: { position: { x: 0, y: 0.75, z: -2 }, target: { x: 0, y: 0.75, z: 0 } },
  lower_back: { position: { x: 0, y: 0.55, z: -2 }, target: { x: 0, y: 0.55, z: 0 } },
  hip: { position: { x: 0.8, y: 0.45, z: 1.8 }, target: { x: 0, y: 0.45, z: 0 } },
  thigh: { position: { x: 0.8, y: 0.35, z: 2 }, target: { x: 0.15, y: 0.35, z: 0 } },
  lower_leg: { position: { x: 0.8, y: 0.2, z: 2 }, target: { x: 0.1, y: 0.2, z: 0 } },
  foot: { position: { x: 0.5, y: 0.1, z: 1.5 }, target: { x: 0.1, y: 0.05, z: 0 } },
};

export const useViewportStore = create<ViewportState>((set) => ({
  // Initial camera state
  cameraPosition: DEFAULT_CAMERA_POSITION,
  cameraTarget: DEFAULT_CAMERA_TARGET,
  zoom: DEFAULT_ZOOM,
  isAnimating: false,

  // Initial body model
  bodyModel: 'neutral',

  // Initial layers - all visible by default
  layers: {
    skin: true,
    meridians: false,
    points: true,
    labels: true,
  },

  // Rotation
  autoRotate: false,
  rotationSpeed: 0.5,

  // Actions
  setCameraPosition: (position) => set({ cameraPosition: position }),

  setCameraTarget: (target) => set({ cameraTarget: target }),

  setZoom: (zoom) => set({ zoom: Math.max(0.5, Math.min(3, zoom)) }),

  setIsAnimating: (animating) => set({ isAnimating: animating }),

  setBodyModel: (model) => set({ bodyModel: model }),

  toggleLayer: (layer) =>
    set((state) => ({
      layers: { ...state.layers, [layer]: !state.layers[layer] },
    })),

  setAutoRotate: (rotate) => set({ autoRotate: rotate }),

  resetCamera: () =>
    set({
      cameraPosition: DEFAULT_CAMERA_POSITION,
      cameraTarget: DEFAULT_CAMERA_TARGET,
      zoom: DEFAULT_ZOOM,
      isAnimating: true,
    }),

  focusOnRegion: (region) => {
    const focus = REGION_FOCUS[region];
    if (focus) {
      set({
        cameraPosition: focus.position,
        cameraTarget: focus.target,
        isAnimating: true,
      });
    }
  },
}));
