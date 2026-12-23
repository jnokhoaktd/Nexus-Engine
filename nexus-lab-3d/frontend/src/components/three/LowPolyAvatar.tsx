import React, { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface LowPolyAvatarProps {
  position: [number, number, number];
  rotationY: number;
  color?: string;
  label: string;
  role: string;
  isMoving?: boolean;
}

export const LowPolyAvatar: React.FC<LowPolyAvatarProps> = ({
  position,
  rotationY,
  color = '#0F4C81',
  label,
  role,
  isMoving = false,
}) => {
  const groupRef = React.useRef<THREE.Group>(null);
  const leftLegRef = React.useRef<THREE.Mesh>(null);
  const rightLegRef = React.useRef<THREE.Mesh>(null);

  const jacketMat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.55 }), [color]);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.set(position[0], position[1], position[2]);
      groupRef.current.rotation.y = rotationY;
    }
    const t = clock.getElapsedTime();
    if (leftLegRef.current && rightLegRef.current) {
      if (isMoving) {
        leftLegRef.current.rotation.x = Math.sin(t * 10) * 0.45;
        rightLegRef.current.rotation.x = -Math.sin(t * 10) * 0.45;
      } else {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, 0.2);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, 0.2);
      }
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]}>
      {/* Shadow ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.42, 24]} />
        <meshBasicMaterial color="#0F172A" transparent opacity={0.18} />
      </mesh>

      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.14, 0.32, 0]} castShadow>
        <boxGeometry args={[0.18, 0.62, 0.2]} />
        <meshStandardMaterial color="#1E293B" roughness={0.7} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.14, 0.32, 0]} castShadow>
        <boxGeometry args={[0.18, 0.62, 0.2]} />
        <meshStandardMaterial color="#1E293B" roughness={0.7} />
      </mesh>

      {/* Torso / Lab Coat */}
      <mesh position={[0, 0.96, 0]} material={jacketMat} castShadow>
        <boxGeometry args={[0.56, 0.72, 0.34]} />
      </mesh>

      {/* Backpack / Researcher Tablet Pack */}
      <mesh position={[0, 0.98, -0.22]} castShadow>
        <boxGeometry args={[0.38, 0.46, 0.12]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.56, 0]} castShadow>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <meshStandardMaterial color="#FDE68A" roughness={0.6} />
      </mesh>

      {/* Hair / Cap accent */}
      <mesh position={[0, 1.78, -0.02]} castShadow>
        <boxGeometry args={[0.43, 0.12, 0.43]} />
        <meshStandardMaterial color="#0F172A" roughness={0.6} />
      </mesh>

      {/* Visor / Glasses */}
      <mesh position={[0, 1.58, 0.21]}>
        <boxGeometry args={[0.32, 0.09, 0.04]} />
        <meshStandardMaterial color="#0EA5E9" emissive="#0284C7" emissiveIntensity={0.35} />
      </mesh>

      {/* Floating Nametag */}
      <Html position={[0, 2.25, 0]} center distanceFactor={12}>
        <div className="pointer-events-none select-none whitespace-nowrap rounded-full border border-slate-200 bg-white/95 px-3 py-1 text-center shadow-sm">
          <div className="text-xs font-bold text-slate-900">{label}</div>
          <div className="text-[10px] font-semibold text-sky-700">{role}</div>
        </div>
      </Html>
    </group>
  );
};
