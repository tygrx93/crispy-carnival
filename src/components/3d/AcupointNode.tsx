/**
 * AcupointNode Component
 *
 * Renders a single acupressure point in 3D space.
 * Visual properties encode:
 * - Confidence (opacity/glow)
 * - Consensus (size)
 * - School associations (color rings)
 */

import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../stores/useAppStore';
import { useViewportStore } from '../../stores/useViewportStore';
import type { PointId, PointVisualState } from '../../types';
import { getPoint } from '../../utils/interpretationEngine';

interface AcupointNodeProps {
  pointId: PointId;
  visualState: PointVisualState;
}

export function AcupointNode({ pointId, visualState }: AcupointNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const hoveredPoint = useAppStore((s) => s.interpretation.hoveredPoint);
  const selectedPoint = useAppStore((s) => s.interpretation.selectedPoint);
  const setHoveredPoint = useAppStore((s) => s.setHoveredPoint);
  const setSelectedPoint = useAppStore((s) => s.setSelectedPoint);
  const showLabels = useViewportStore((s) => s.layers.labels);

  const point = getPoint(pointId);
  if (!point) return null;

  const isHovered = hoveredPoint === pointId || hovered;
  const isSelected = selectedPoint === pointId;

  // Position from point data
  const position = useMemo(() => {
    const loc = point.location.position;
    // Scale from normalized 0-1 to model space
    return new THREE.Vector3(
      loc.x * 0.4, // Scale X
      loc.y * 0.95 + 0.05, // Scale Y and offset
      loc.z * 0.2 // Scale Z
    );
  }, [point]);

  // Create materials
  const coreMaterial = useMemo(() => {
    const primaryColor = visualState.schoolColors[0] || '#4a6fa5';
    return new THREE.MeshPhysicalMaterial({
      color: primaryColor,
      metalness: 0.3,
      roughness: 0.4,
      transparent: true,
      opacity: visualState.opacity * (isHovered ? 1.2 : 1) * (isSelected ? 1.3 : 1),
      emissive: primaryColor,
      emissiveIntensity: isSelected ? 0.5 : isHovered ? 0.3 : 0.1,
    });
  }, [visualState, isHovered, isSelected]);

  const glowMaterial = useMemo(() => {
    const primaryColor = visualState.schoolColors[0] || '#4a6fa5';
    return new THREE.MeshBasicMaterial({
      color: primaryColor,
      transparent: true,
      opacity: visualState.glowIntensity * 0.3 * (isHovered ? 1.5 : 1),
      side: THREE.BackSide,
    });
  }, [visualState, isHovered]);

  // Animate glow
  useFrame((state) => {
    if (glowRef.current) {
      const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.1 + 1;
      glowRef.current.scale.setScalar(pulse * (isSelected ? 1.3 : 1));
    }

    if (meshRef.current && isHovered) {
      const bounce = Math.sin(state.clock.elapsedTime * 4) * 0.02;
      meshRef.current.position.y = position.y + bounce;
    }
  });

  const baseSize = 0.015 * visualState.sizeMultiplier;

  return (
    <group position={position}>
      {/* Glow layer */}
      <mesh ref={glowRef} material={glowMaterial}>
        <sphereGeometry args={[baseSize * 2, 16, 16]} />
      </mesh>

      {/* Core point */}
      <mesh
        ref={meshRef}
        material={coreMaterial}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          setHoveredPoint(pointId);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          setHoveredPoint(null);
          document.body.style.cursor = 'default';
        }}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedPoint(isSelected ? null : pointId);
        }}
      >
        <sphereGeometry args={[baseSize, 16, 16]} />
      </mesh>

      {/* Multiple school color rings */}
      {visualState.schoolColors.length > 1 &&
        visualState.schoolColors.slice(1).map((color, i) => (
          <mesh
            key={i}
            rotation={[Math.PI / 2, 0, (Math.PI / 4) * i]}
            position={[0, 0, 0]}
          >
            <torusGeometry args={[baseSize * 1.3 + i * 0.005, 0.002, 8, 24]} />
            <meshBasicMaterial color={color} transparent opacity={0.7} />
          </mesh>
        ))}

      {/* Consensus indicator */}
      {visualState.isConsensus && (
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[baseSize * 1.8, 0.002, 8, 24]} />
          <meshBasicMaterial color="#4ade80" transparent opacity={0.6} />
        </mesh>
      )}

      {/* Label */}
      {showLabels && (isHovered || isSelected) && (
        <Html
          position={[0, baseSize * 3, 0]}
          center
          distanceFactor={1.5}
          style={{ pointerEvents: 'none' }}
        >
          <div className="glass-panel px-2 py-1 text-xs whitespace-nowrap animate-fade-in">
            <span className="font-medium text-white">{point.names.code}</span>
            <span className="text-primary-400 ml-1.5">{point.names.primary}</span>
          </div>
        </Html>
      )}
    </group>
  );
}
