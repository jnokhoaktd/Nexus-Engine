import React, { useRef } from 'react';
import { Html, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StationConfig } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';

interface LabStationProps {
  station: StationConfig;
}

export const LabStation: React.FC<LabStationProps> = ({ station }) => {
  const nearbyStation = useLabStore((s) => s.nearbyStation);
  const activeDrawer = useLabStore((s) => s.activeDrawer);
  const openDrawer = useLabStore((s) => s.openDrawer);

  const isNear = nearbyStation === station.id;
  const isOpen = activeDrawer === station.id;

  const haloRef = useRef<THREE.Mesh>(null);
  const holoRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (haloRef.current) {
      const scale = isNear ? 1.08 + Math.sin(t * 4) * 0.05 : 1.0;
      haloRef.current.scale.set(scale, scale, 1);
    }
    if (holoRef.current) {
      holoRef.current.rotation.y = t * 0.7;
      holoRef.current.position.y = 1.68 + Math.sin(t * 2.2) * 0.06;
    }
  });

  return (
    <group
      position={station.position}
      onClick={(e) => {
        e.stopPropagation();
        openDrawer(station.id);
      }}
    >
      {/* Interactive floor ring */}
      <mesh ref={haloRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[1.65, 1.85, 48]} />
        <meshBasicMaterial
          color={station.color}
          transparent
          opacity={isNear || isOpen ? 0.85 : 0.25}
        />
      </mesh>

      {/* Subtle floor pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[1.65, 48]} />
        <meshBasicMaterial color={station.color} transparent opacity={isNear ? 0.12 : 0.05} />
      </mesh>

      {/* Sleek Academic Desk / Console Base */}
      <RoundedBox args={[2.3, 0.85, 1.25]} radius={0.08} smoothness={4} position={[0, 0.45, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} metalness={0.05} />
      </RoundedBox>

      {/* Accent Strip on Console */}
      <RoundedBox args={[2.32, 0.1, 1.27]} radius={0.03} smoothness={2} position={[0, 0.88, 0]}>
        <meshStandardMaterial
          color={station.color}
          emissive={station.color}
          emissiveIntensity={isNear || isOpen ? 0.65 : 0.15}
          roughness={0.3}
        />
      </RoundedBox>

      {/* Dual Monitor / Workstation Top */}
      <RoundedBox args={[1.35, 0.68, 0.08]} radius={0.03} position={[0, 1.28, -0.25]} castShadow>
        <meshStandardMaterial color="#0F172A" roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 1.28, -0.2]}>
        <planeGeometry args={[1.24, 0.58]} />
        <meshStandardMaterial
          color={station.color}
          emissive={station.color}
          emissiveIntensity={isNear ? 0.75 : 0.3}
        />
      </mesh>

      {/* Floating Academic Geometric Beacon */}
      <mesh ref={holoRef} position={[0.82, 1.68, 0]}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial
          color={station.color}
          emissive={station.color}
          emissiveIntensity={isNear ? 0.8 : 0.25}
          wireframe
        />
      </mesh>

      {/* Glowing Nameplate Label */}
      <Html position={[0, 2.38, 0]} center distanceFactor={13}>
        <button
          type="button"
          onClick={() => openDrawer(station.id)}
          className={`group flex flex-col items-center rounded-xl border px-3.5 py-1.5 shadow-md transition-all ${
            isNear || isOpen
              ? 'scale-105 border-sky-500 bg-white ring-2 ring-sky-400/50'
              : 'border-slate-200/90 bg-white/90 hover:border-sky-400'
          }`}
        >
          <span
            className="text-xs font-extrabold tracking-tight"
            style={{ color: station.color }}
          >
            {station.name}
          </span>
          <span className="font-mono text-[10px] font-semibold text-slate-500">
            {isNear ? 'Bấm [E] hoặc Click để mở' : station.shortLabel}
          </span>
        </button>
      </Html>
    </group>
  );
};
