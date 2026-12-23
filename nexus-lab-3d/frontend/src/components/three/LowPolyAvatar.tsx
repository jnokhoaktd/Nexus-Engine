import React, { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ACTION_META, AvatarAction } from '../../types/lab';

interface LowPolyAvatarProps {
  position: [number, number, number];
  rotationY: number;
  color?: string;
  hairColor?: string;
  label: string;
  role: string;
  action?: AvatarAction;
  statusText?: string;
  onClick?: () => void;
}

export const LowPolyAvatar: React.FC<LowPolyAvatarProps> = ({
  position,
  rotationY,
  color = '#0F4C81',
  hairColor = '#0F172A',
  label,
  role,
  action = 'idle',
  statusText,
  onClick,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const laptopLidRef = useRef<THREE.Group>(null);
  const paperPropRef = useRef<THREE.Group>(null);
  const penPropRef = useRef<THREE.Group>(null);
  const flaskPropRef = useRef<THREE.Group>(null);

  const jacketMat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.48 }), [color]);
  const isSeated =
    action === 'sit_laptop' ||
    action === 'read_paper' ||
    action === 'write_paper' ||
    action === 'meeting';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (rootRef.current) {
      rootRef.current.position.set(position[0], position[1], position[2]);
      rootRef.current.rotation.y = rotationY;
    }

    // Smooth torso height & posture
    if (bodyRef.current) {
      const targetY = isSeated ? -0.26 : action === 'walk' ? Math.abs(Math.sin(t * 10)) * 0.05 : Math.sin(t * 2) * 0.015;
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetY, 0.18);

      const targetLean =
        action === 'sit_laptop' || action === 'write_paper'
          ? 0.14
          : action === 'read_paper'
          ? 0.08
          : action === 'experiment'
          ? 0.1
          : 0;
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, targetLean, 0.15);
    }

    // Legs animation (Seated bent knees vs Walking stride vs Idle)
    if (leftLegRef.current && rightLegRef.current) {
      if (isSeated) {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, -1.35, 0.2);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -1.35, 0.2);
      } else if (action === 'walk') {
        leftLegRef.current.rotation.x = Math.sin(t * 10) * 0.55;
        rightLegRef.current.rotation.x = -Math.sin(t * 10) * 0.55;
      } else {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, 0.18);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, 0.18);
      }
    }

    // Arms & gestures per action
    if (leftArmRef.current && rightArmRef.current) {
      if (action === 'walk') {
        leftArmRef.current.rotation.x = -Math.sin(t * 10) * 0.5;
        rightArmRef.current.rotation.x = Math.sin(t * 10) * 0.5;
        leftArmRef.current.rotation.z = 0.08;
        rightArmRef.current.rotation.z = -0.08;
      } else if (action === 'sit_laptop') {
        // Typing hands on laptop keyboard
        leftArmRef.current.rotation.x = -1.15 + Math.sin(t * 14) * 0.09;
        rightArmRef.current.rotation.x = -1.15 + Math.cos(t * 15) * 0.09;
        leftArmRef.current.rotation.z = -0.18;
        rightArmRef.current.rotation.z = 0.18;
      } else if (action === 'read_paper') {
        // Holding open research paper in front
        leftArmRef.current.rotation.x = -1.05 + Math.sin(t * 2) * 0.03;
        rightArmRef.current.rotation.x = -1.05 + Math.sin(t * 2 + 0.5) * 0.03;
        leftArmRef.current.rotation.z = -0.22;
        rightArmRef.current.rotation.z = 0.22;
      } else if (action === 'write_paper') {
        // Left hand stabilizes notebook, right hand writes steadily
        leftArmRef.current.rotation.x = -1.1;
        leftArmRef.current.rotation.z = -0.18;
        rightArmRef.current.rotation.x = -1.12 + Math.sin(t * 9) * 0.08;
        rightArmRef.current.rotation.z = 0.2 + Math.cos(t * 6) * 0.12;
      } else if (action === 'experiment') {
        // Holding glowing lab flask & adjusting controls
        leftArmRef.current.rotation.x = -1.2 + Math.sin(t * 3.5) * 0.14;
        rightArmRef.current.rotation.x = -0.95 + Math.cos(t * 4.2) * 0.18;
        leftArmRef.current.rotation.z = -0.12;
        rightArmRef.current.rotation.z = 0.18;
      } else if (action === 'meeting') {
        // Expressive presentation hand gestures
        leftArmRef.current.rotation.x = -0.85 + Math.sin(t * 3.2) * 0.25;
        rightArmRef.current.rotation.x = -0.95 + Math.cos(t * 2.7) * 0.28;
        leftArmRef.current.rotation.z = -0.25;
        rightArmRef.current.rotation.z = 0.25;
      } else {
        // Idle gentle breathing
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, Math.sin(t * 1.5) * 0.05, 0.12);
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -Math.sin(t * 1.5) * 0.05, 0.12);
        leftArmRef.current.rotation.z = 0.08;
        rightArmRef.current.rotation.z = -0.08;
      }
    }

    // Head subtle look/nod
    if (headRef.current) {
      if (action === 'read_paper') {
        headRef.current.rotation.y = Math.sin(t * 1.8) * 0.22;
        headRef.current.rotation.x = 0.22;
      } else if (action === 'sit_laptop' || action === 'write_paper') {
        headRef.current.rotation.y = Math.sin(t * 1.2) * 0.08;
        headRef.current.rotation.x = 0.24 + Math.sin(t * 3.5) * 0.03;
      } else if (action === 'experiment') {
        headRef.current.rotation.y = Math.sin(t * 1.4) * 0.26;
        headRef.current.rotation.x = 0.1;
      } else if (action === 'meeting') {
        headRef.current.rotation.y = Math.sin(t * 1.6) * 0.3;
        headRef.current.rotation.x = Math.sin(t * 3.0) * 0.08;
      } else {
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, 0, 0.1);
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, 0, 0.1);
      }
    }

    // Laptop lid smooth open animation
    if (laptopLidRef.current) {
      const targetAngle = action === 'sit_laptop' ? -1.85 : -0.08;
      laptopLidRef.current.rotation.x = THREE.MathUtils.lerp(laptopLidRef.current.rotation.x, targetAngle, 0.12);
    }

    if (flaskPropRef.current) {
      flaskPropRef.current.rotation.z = Math.sin(t * 3.8) * 0.18;
    }

    if (paperPropRef.current) {
      paperPropRef.current.position.y = 0.96 + Math.sin(t * 2.2) * 0.015;
    }

    if (penPropRef.current) {
      penPropRef.current.position.x = 0.16 + Math.sin(t * 8) * 0.05;
    }
  });

  const badgeText = statusText || `${ACTION_META[action].emoji} ${ACTION_META[action].label}`;

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Ground shadow ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.45, 24]} />
        <meshBasicMaterial color="#0F172A" transparent opacity={0.18} />
      </mesh>

      {/* Personal Ergonomic Chair when Seated */}
      {isSeated && (
        <group position={[0, 0, -0.05]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.44, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.3, 0.32, 0.06, 6]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.46, 0]} castShadow>
            <boxGeometry args={[0.56, 0.08, 0.52]} />
            <meshStandardMaterial color="#334155" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.85, -0.23]} castShadow>
            <boxGeometry args={[0.52, 0.72, 0.08]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* Animated Character Rig */}
      <group ref={bodyRef}>
        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.14, 0.62, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <boxGeometry args={[0.17, 0.56, 0.19]} />
            <meshStandardMaterial color="#1E293B" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.56, 0.04]} castShadow>
            <boxGeometry args={[0.18, 0.1, 0.26]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.14, 0.62, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <boxGeometry args={[0.17, 0.56, 0.19]} />
            <meshStandardMaterial color="#1E293B" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.56, 0.04]} castShadow>
            <boxGeometry args={[0.18, 0.1, 0.26]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
          </mesh>
        </group>

        {/* Torso / Smart Lab Coat */}
        <mesh position={[0, 0.98, 0]} material={jacketMat} castShadow>
          <boxGeometry args={[0.54, 0.7, 0.32]} />
        </mesh>
        {/* White shirt collar / ID lanyard */}
        <mesh position={[0, 1.02, 0.165]}>
          <boxGeometry args={[0.14, 0.48, 0.02]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        <mesh position={[0.15, 1.12, 0.17]}>
          <boxGeometry args={[0.11, 0.14, 0.02]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.35} />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.35, 1.24, 0]}>
          <mesh position={[0, -0.24, 0]} material={jacketMat} castShadow>
            <boxGeometry args={[0.15, 0.5, 0.16]} />
          </mesh>
          <mesh position={[0, -0.5, 0]} castShadow>
            <boxGeometry args={[0.13, 0.12, 0.13]} />
            <meshStandardMaterial color="#FDE68A" roughness={0.6} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.35, 1.24, 0]}>
          <mesh position={[0, -0.24, 0]} material={jacketMat} castShadow>
            <boxGeometry args={[0.15, 0.5, 0.16]} />
          </mesh>
          <mesh position={[0, -0.5, 0]} castShadow>
            <boxGeometry args={[0.13, 0.12, 0.13]} />
            <meshStandardMaterial color="#FDE68A" roughness={0.6} />
          </mesh>
        </group>

        {/* Head Group */}
        <group ref={headRef} position={[0, 1.54, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.4, 0.4, 0.4]} />
            <meshStandardMaterial color="#FDE68A" roughness={0.58} />
          </mesh>
          {/* Hair */}
          <mesh position={[0, 0.21, -0.02]} castShadow>
            <boxGeometry args={[0.43, 0.13, 0.43]} />
            <meshStandardMaterial color={hairColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.04, -0.2]} castShadow>
            <boxGeometry args={[0.42, 0.34, 0.06]} />
            <meshStandardMaterial color={hairColor} roughness={0.65} />
          </mesh>
          {/* Glasses / Academic Visor */}
          <mesh position={[-0.09, 0.02, 0.205]}>
            <boxGeometry args={[0.13, 0.08, 0.03]} />
            <meshStandardMaterial color="#0EA5E9" emissive="#0284C7" emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[0.09, 0.02, 0.205]}>
            <boxGeometry args={[0.13, 0.08, 0.03]} />
            <meshStandardMaterial color="#0EA5E9" emissive="#0284C7" emissiveIntensity={0.35} />
          </mesh>
        </group>

        {/* === ACTION PROPS (Laptop / Paper / Notebook+Pen / Lab Flask) === */}

        {/* 1. Opening Laptop Prop */}
        {action === 'sit_laptop' && (
          <group position={[0, 0.88, 0.46]}>
            {/* Laptop Base */}
            <mesh castShadow>
              <boxGeometry args={[0.48, 0.03, 0.34]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.6} roughness={0.25} />
            </mesh>
            {/* Keyboard area */}
            <mesh position={[0, 0.018, 0.02]}>
              <boxGeometry args={[0.4, 0.01, 0.2]} />
              <meshStandardMaterial color="#1E293B" />
            </mesh>
            {/* Hinged Lid */}
            <group ref={laptopLidRef} position={[0, 0.015, -0.16]} rotation={[-1.85, 0, 0]}>
              <mesh position={[0, 0, -0.16]} castShadow>
                <boxGeometry args={[0.48, 0.025, 0.32]} />
                <meshStandardMaterial color="#64748B" metalness={0.6} roughness={0.25} />
              </mesh>
              <mesh position={[0, -0.014, -0.16]} rotation={[Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.43, 0.27]} />
                <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.85} />
              </mesh>
            </group>
          </group>
        )}

        {/* 2. Reading Open Research Paper Prop */}
        {action === 'read_paper' && (
          <group ref={paperPropRef} position={[0, 0.96, 0.48]} rotation={[-0.35, 0, 0]}>
            {/* Left page */}
            <mesh position={[-0.14, 0, 0]} rotation={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[0.28, 0.36, 0.015]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
            </mesh>
            {/* Right page */}
            <mesh position={[0.14, 0, 0]} rotation={[0, -0.22, 0]} castShadow>
              <boxGeometry args={[0.28, 0.36, 0.015]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.8} />
            </mesh>
            {/* Printed Chart Accent on Paper */}
            <mesh position={[0.13, 0.04, 0.012]} rotation={[0, -0.22, 0]}>
              <planeGeometry args={[0.18, 0.12]} />
              <meshStandardMaterial color="#0F4C81" />
            </mesh>
          </group>
        )}

        {/* 3. Writing Paper / Manuscript Prop */}
        {action === 'write_paper' && (
          <group position={[0, 0.88, 0.46]}>
            <mesh castShadow>
              <boxGeometry args={[0.46, 0.025, 0.34]} />
              <meshStandardMaterial color="#FFFBEB" roughness={0.85} />
            </mesh>
            {/* Text lines */}
            <mesh position={[0, 0.016, -0.05]}>
              <boxGeometry args={[0.34, 0.004, 0.025]} />
              <meshStandardMaterial color="#0F4C81" />
            </mesh>
            <mesh position={[0, 0.016, 0.02]}>
              <boxGeometry args={[0.34, 0.004, 0.025]} />
              <meshStandardMaterial color="#64748B" />
            </mesh>
            {/* Moving Glowing Stylus / Pen */}
            <group ref={penPropRef} position={[0.16, 0.08, 0.04]} rotation={[0.4, 0, -0.45]}>
              <mesh>
                <cylinderGeometry args={[0.014, 0.008, 0.22, 8]} />
                <meshStandardMaterial color="#D9480F" emissive="#D9480F" emissiveIntensity={0.4} />
              </mesh>
            </group>
          </group>
        )}

        {/* 4. Experiment Flask / Quantum Sensor Prop */}
        {action === 'experiment' && (
          <group ref={flaskPropRef} position={[-0.24, 1.06, 0.42]}>
            <mesh castShadow>
              <coneGeometry args={[0.11, 0.22, 16]} />
              <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.8} transparent opacity={0.85} />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.035, 0.035, 0.1, 12]} />
              <meshStandardMaterial color="#E2E8F0" transparent opacity={0.7} />
            </mesh>
          </group>
        )}
      </group>

      {/* Floating Nametag + Live Action Bubble */}
      <Html position={[0, isSeated ? 2.02 : 2.28, 0]} center distanceFactor={13}>
        <div className="pointer-events-none select-none flex flex-col items-center gap-0.5 whitespace-nowrap">
          <div className="rounded-full border border-sky-200 bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-sky-800 shadow-sm">
            {badgeText}
          </div>
          <div className="rounded-full border border-slate-200 bg-white/95 px-3 py-0.5 text-center shadow-sm">
            <span className="text-xs font-extrabold text-slate-900">{label}</span>
            <span className="ml-1.5 text-[10px] font-semibold text-slate-500">• {role}</span>
          </div>
        </div>
      </Html>
    </group>
  );
};
