/**
 * BodyModel Component
 *
 * Renders a simplified 3D human body silhouette for point placement.
 * Uses procedural geometry rather than external models for reliability.
 *
 * Note: In production, this would load a detailed GLTF model.
 * For now, we use a stylized procedural representation.
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useViewportStore } from '../../stores/useViewportStore';

interface BodyModelProps {
  opacity?: number;
}

export function BodyModel({ opacity = 0.3 }: BodyModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const autoRotate = useViewportStore((s) => s.autoRotate);
  const rotationSpeed = useViewportStore((s) => s.rotationSpeed);

  // Create body silhouette material
  const bodyMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: '#3a4555',
      metalness: 0.1,
      roughness: 0.8,
      transparent: true,
      opacity: opacity,
      side: THREE.DoubleSide,
    });
  }, [opacity]);

  // Animate rotation
  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * rotationSpeed * 0.5;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Head */}
      <mesh position={[0, 0.95, 0]} material={bodyMaterial}>
        <sphereGeometry args={[0.08, 32, 32]} />
      </mesh>

      {/* Neck */}
      <mesh position={[0, 0.85, 0]} material={bodyMaterial}>
        <cylinderGeometry args={[0.03, 0.04, 0.06, 16]} />
      </mesh>

      {/* Torso - upper */}
      <mesh position={[0, 0.72, 0]} material={bodyMaterial}>
        <cylinderGeometry args={[0.12, 0.14, 0.2, 16]} />
      </mesh>

      {/* Torso - lower */}
      <mesh position={[0, 0.55, 0]} material={bodyMaterial}>
        <cylinderGeometry args={[0.1, 0.12, 0.14, 16]} />
      </mesh>

      {/* Pelvis */}
      <mesh position={[0, 0.45, 0]} material={bodyMaterial}>
        <sphereGeometry args={[0.1, 32, 16]} />
      </mesh>

      {/* Left Shoulder */}
      <mesh position={[-0.16, 0.78, 0]} material={bodyMaterial}>
        <sphereGeometry args={[0.04, 16, 16]} />
      </mesh>

      {/* Right Shoulder */}
      <mesh position={[0.16, 0.78, 0]} material={bodyMaterial}>
        <sphereGeometry args={[0.04, 16, 16]} />
      </mesh>

      {/* Left Upper Arm */}
      <mesh position={[-0.2, 0.68, 0]} rotation={[0, 0, 0.3]} material={bodyMaterial}>
        <cylinderGeometry args={[0.03, 0.035, 0.18, 12]} />
      </mesh>

      {/* Right Upper Arm */}
      <mesh position={[0.2, 0.68, 0]} rotation={[0, 0, -0.3]} material={bodyMaterial}>
        <cylinderGeometry args={[0.03, 0.035, 0.18, 12]} />
      </mesh>

      {/* Left Forearm */}
      <mesh position={[-0.25, 0.52, 0]} rotation={[0, 0, 0.15]} material={bodyMaterial}>
        <cylinderGeometry args={[0.025, 0.03, 0.18, 12]} />
      </mesh>

      {/* Right Forearm */}
      <mesh position={[0.25, 0.52, 0]} rotation={[0, 0, -0.15]} material={bodyMaterial}>
        <cylinderGeometry args={[0.025, 0.03, 0.18, 12]} />
      </mesh>

      {/* Left Hand */}
      <mesh position={[-0.27, 0.42, 0]} material={bodyMaterial}>
        <sphereGeometry args={[0.025, 12, 12]} />
      </mesh>

      {/* Right Hand */}
      <mesh position={[0.27, 0.42, 0]} material={bodyMaterial}>
        <sphereGeometry args={[0.025, 12, 12]} />
      </mesh>

      {/* Left Thigh */}
      <mesh position={[-0.06, 0.32, 0]} material={bodyMaterial}>
        <cylinderGeometry args={[0.04, 0.05, 0.2, 12]} />
      </mesh>

      {/* Right Thigh */}
      <mesh position={[0.06, 0.32, 0]} material={bodyMaterial}>
        <cylinderGeometry args={[0.04, 0.05, 0.2, 12]} />
      </mesh>

      {/* Left Lower Leg */}
      <mesh position={[-0.06, 0.14, 0]} material={bodyMaterial}>
        <cylinderGeometry args={[0.03, 0.04, 0.2, 12]} />
      </mesh>

      {/* Right Lower Leg */}
      <mesh position={[0.06, 0.14, 0]} material={bodyMaterial}>
        <cylinderGeometry args={[0.03, 0.04, 0.2, 12]} />
      </mesh>

      {/* Left Foot */}
      <mesh position={[-0.06, 0.03, 0.02]} material={bodyMaterial}>
        <boxGeometry args={[0.04, 0.02, 0.08]} />
      </mesh>

      {/* Right Foot */}
      <mesh position={[0.06, 0.03, 0.02]} material={bodyMaterial}>
        <boxGeometry args={[0.04, 0.02, 0.08]} />
      </mesh>
    </group>
  );
}
