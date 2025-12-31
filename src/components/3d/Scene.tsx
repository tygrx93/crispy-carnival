/**
 * Main 3D Scene Component
 *
 * Orchestrates the Three.js scene with body model and acupoints.
 * Handles camera controls and scene lighting.
 */

import { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { BodyModel } from './BodyModel';
import { AcupointNode } from './AcupointNode';
import { useAppStore } from '../../stores/useAppStore';
import { useViewportStore } from '../../stores/useViewportStore';
import {
  getActivePoints,
  computeInterpretationComparison,
  computePointVisualStates,
} from '../../utils/interpretationEngine';

function SceneContent() {
  const symptomInput = useAppStore((s) => s.symptomInput);
  const interpretation = useAppStore((s) => s.interpretation);
  const showPoints = useViewportStore((s) => s.layers.points);
  const showSkin = useViewportStore((s) => s.layers.skin);

  // Compute active points and visual states
  const { activePoints, visualStates } = useMemo(() => {
    if (interpretation.activeInterpretations.length === 0) {
      return { activePoints: [], visualStates: new Map() };
    }

    const points = getActivePoints(
      interpretation.activeInterpretations,
      interpretation.visibleSchools
    );

    const comparison = computeInterpretationComparison(
      symptomInput.selectedClusters,
      interpretation.activeInterpretations,
      interpretation.visibleSchools
    );

    const states = computePointVisualStates(
      interpretation.activeInterpretations,
      interpretation.visibleSchools,
      comparison
    );

    return { activePoints: points, visualStates: states };
  }, [
    interpretation.activeInterpretations,
    interpretation.visibleSchools,
    symptomInput.selectedClusters,
  ]);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={0.8}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-5, 5, -5]} intensity={0.3} />
      <pointLight position={[0, 5, 0]} intensity={0.2} />

      {/* Environment for reflections */}
      <Environment preset="city" />

      {/* Body model */}
      {showSkin && <BodyModel opacity={0.25} />}

      {/* Acupoints */}
      {showPoints &&
        activePoints.map((pointId) => {
          const visualState = visualStates.get(pointId.toString());
          if (!visualState) return null;

          return (
            <AcupointNode
              key={pointId.toString()}
              pointId={pointId}
              visualState={visualState}
            />
          );
        })}

      {/* Ground shadow */}
      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.3}
        scale={2}
        blur={2}
        far={1}
      />

      {/* Camera controls */}
      <OrbitControls
        makeDefault
        minDistance={0.5}
        maxDistance={5}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI - Math.PI / 6}
        enableDamping
        dampingFactor={0.05}
        target={[0, 0.5, 0]}
      />
    </>
  );
}

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[0.1, 0.1, 0.1]} />
      <meshBasicMaterial color="#4a6fa5" wireframe />
    </mesh>
  );
}

export function Scene() {
  return (
    <div className="w-full h-full canvas-container">
      <Canvas
        camera={{
          position: [0, 0.5, 2.5],
          fov: 45,
          near: 0.1,
          far: 100,
        }}
        shadows
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={<LoadingFallback />}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  );
}
