import React, { useRef } from 'react';
import { Html, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StationConfig } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';

interface LabStationProps {
  station: StationConfig;
}

const StationFurniture: React.FC<{ station: StationConfig; active: boolean }> = ({ station, active }) => {
  const holoRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const led1Ref = useRef<THREE.MeshStandardMaterial>(null);
  const led2Ref = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (holoRef.current) {
      holoRef.current.rotation.y = t * 0.85;
      holoRef.current.rotation.x = Math.sin(t * 0.7) * 0.25;
      holoRef.current.position.y = 1.55 + Math.sin(t * 2.4) * 0.06;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.9;
    }
    if (led1Ref.current && led2Ref.current) {
      led1Ref.current.emissiveIntensity = 0.4 + Math.sin(t * 5) * 0.4;
      led2Ref.current.emissiveIntensity = 0.4 + Math.cos(t * 4) * 0.4;
    }
  });

  switch (station.id) {
    case 'library':
      return (
        <group>
          {/* Warm Wooden Library Reading Table */}
          <RoundedBox args={[2.6, 0.1, 1.35]} radius={0.04} position={[0, 0.82, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#D6B287" roughness={0.6} />
          </RoundedBox>
          {[-1.1, 1.1].map((x) =>
            [-0.52, 0.52].map((z) => (
              <mesh key={`${x}-${z}`} position={[x, 0.41, z]} castShadow>
                <boxGeometry args={[0.09, 0.82, 0.09]} />
                <meshStandardMaterial color="#475569" roughness={0.5} />
              </mesh>
            ))
          )}
          {/* Tall Academic Bookshelf behind desk */}
          <RoundedBox args={[2.5, 2.35, 0.45]} radius={0.04} position={[0, 1.18, -1.05]} castShadow receiveShadow>
            <meshStandardMaterial color="#F1F5F9" roughness={0.5} />
          </RoundedBox>
          {[0.55, 1.15, 1.75].map((y, row) => (
            <group key={y} position={[0, y, -0.9]}>
              {[-0.85, -0.55, -0.25, 0.08, 0.38, 0.68, 0.92].map((bx, i) => (
                <mesh key={i} position={[bx, 0, 0]} castShadow>
                  <boxGeometry args={[0.16, 0.34 + ((i + row) % 2) * 0.06, 0.24]} />
                  <meshStandardMaterial
                    color={['#0F4C81', '#059669', '#D9480F', '#0284C7', '#4F46E5'][((i + row) % 5)]}
                    roughness={0.55}
                  />
                </mesh>
              ))}
            </group>
          ))}
          {/* Warm Reading Lamp & Coffee Mug */}
          <mesh position={[-0.9, 0.95, -0.25]}>
            <cylinderGeometry args={[0.03, 0.04, 0.26, 10]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[-0.9, 1.12, -0.25]}>
            <coneGeometry args={[0.18, 0.16, 16]} />
            <meshStandardMaterial color="#F59E0B" emissive="#FBBF24" emissiveIntensity={active ? 0.9 : 0.45} />
          </mesh>
          {/* Open Journal Stack on Table */}
          <mesh position={[0.15, 0.89, 0.1]}>
            <boxGeometry args={[0.52, 0.04, 0.36]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0.85, 0.93, 0.2]}>
            <cylinderGeometry args={[0.06, 0.05, 0.12, 12]} />
            <meshStandardMaterial color="#0F4C81" />
          </mesh>
        </group>
      );

    case 'drive':
      return (
        <group>
          {/* Writing & Documentation Desk */}
          <RoundedBox args={[2.5, 0.84, 1.25]} radius={0.06} position={[0, 0.42, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
          </RoundedBox>
          {/* Filing Cabinet beside Desk */}
          <RoundedBox args={[0.8, 1.65, 0.72]} radius={0.05} position={[1.75, 0.82, -0.2]} castShadow>
            <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
          </RoundedBox>
          {[0.45, 0.95, 1.4].map((y) => (
            <mesh key={y} position={[1.75, y, 0.17]}>
              <boxGeometry args={[0.42, 0.05, 0.03]} />
              <meshStandardMaterial color="#0284C7" />
            </mesh>
          ))}
          {/* Cloud Drive Terminal Screen */}
          <RoundedBox args={[1.35, 0.72, 0.07]} radius={0.03} position={[-0.2, 1.25, -0.28]} castShadow>
            <meshStandardMaterial color="#0F172A" />
          </RoundedBox>
          <mesh position={[-0.2, 1.25, -0.23]}>
            <planeGeometry args={[1.24, 0.62]} />
            <meshStandardMaterial color="#0284C7" emissive="#0284C7" emissiveIntensity={active ? 0.8 : 0.35} />
          </mesh>
          {/* Open Manuscript Notebook on Desk */}
          <mesh position={[0.72, 0.86, 0.2]}>
            <boxGeometry args={[0.48, 0.04, 0.36]} />
            <meshStandardMaterial color="#FFFBEB" />
          </mesh>
        </group>
      );

    case 'datacenter':
      return (
        <group>
          {/* Data Analyst Desk */}
          <RoundedBox args={[2.4, 0.84, 1.2]} radius={0.06} position={[0, 0.42, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
          </RoundedBox>
          {/* Dual Server Racks Behind */}
          {[-0.85, 0.85].map((rx, idx) => (
            <group key={rx} position={[rx, 1.15, -1.05]}>
              <RoundedBox args={[0.85, 2.3, 0.65]} radius={0.05} castShadow>
                <meshStandardMaterial color="#1E293B" roughness={0.35} metalness={0.35} />
              </RoundedBox>
              {[0.65, 0.2, -0.25, -0.7].map((ly, row) => (
                <mesh key={ly} position={[0, ly, 0.33]}>
                  <boxGeometry args={[0.65, 0.07, 0.02]} />
                  <meshStandardMaterial
                    ref={idx === 0 && row === 0 ? led1Ref : idx === 1 && row === 1 ? led2Ref : undefined}
                    color={row % 2 === 0 ? '#10B981' : '#38BDF8'}
                    emissive={row % 2 === 0 ? '#059669' : '#0284C7'}
                    emissiveIntensity={0.65}
                  />
                </mesh>
              ))}
            </group>
          ))}
          {/* Curved Wide Data Monitor */}
          <RoundedBox args={[1.65, 0.72, 0.07]} radius={0.03} position={[0, 1.24, -0.22]} castShadow>
            <meshStandardMaterial color="#0F172A" />
          </RoundedBox>
          <mesh position={[0, 1.24, -0.18]}>
            <planeGeometry args={[1.54, 0.62]} />
            <meshStandardMaterial color="#059669" emissive="#10B981" emissiveIntensity={active ? 0.75 : 0.32} />
          </mesh>
        </group>
      );

    case 'quant':
      return (
        <group>
          {/* Quantitative & AI Experiment Workbench */}
          <RoundedBox args={[2.6, 0.88, 1.3]} radius={0.06} position={[0, 0.44, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
          </RoundedBox>
          {/* Glowing Holographic Quant Core above Table */}
          <mesh ref={holoRef} position={[0, 1.55, -0.05]}>
            <icosahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial
              color="#D9480F"
              emissive="#EA580C"
              emissiveIntensity={active ? 0.95 : 0.45}
              wireframe
            />
          </mesh>
          <mesh ref={ringRef} position={[0, 1.55, -0.05]} rotation={[Math.PI / 2.5, 0, 0]}>
            <torusGeometry args={[0.52, 0.018, 12, 40]} />
            <meshStandardMaterial color="#0F4C81" emissive="#0284C7" emissiveIntensity={0.5} />
          </mesh>
          {/* 3 Glowing Experiment Beakers / Flasks */}
          {[-0.95, -0.72, -0.49].map((fx, i) => (
            <mesh key={fx} position={[fx, 1.03, 0.15]} castShadow>
              <cylinderGeometry args={[0.06, 0.09, 0.28, 14]} />
              <meshStandardMaterial
                color={['#10B981', '#0EA5E9', '#F97316'][i]}
                emissive={['#059669', '#0284C7', '#D9480F'][i]}
                emissiveIntensity={0.7}
                transparent
                opacity={0.85}
              />
            </mesh>
          ))}
          {/* Side Analytics Monitor */}
          <RoundedBox args={[0.92, 0.62, 0.06]} radius={0.03} position={[0.85, 1.24, -0.25]} rotation={[0, -0.25, 0]}>
            <meshStandardMaterial color="#0F172A" />
          </RoundedBox>
          <mesh position={[0.84, 1.24, -0.21]} rotation={[0, -0.25, 0]}>
            <planeGeometry args={[0.82, 0.52]} />
            <meshStandardMaterial color="#D9480F" emissive="#EA580C" emissiveIntensity={0.55} />
          </mesh>
        </group>
      );

    case 'dev':
      return (
        <group>
          {/* Sleek Developer Coding Desk */}
          <RoundedBox args={[2.5, 0.84, 1.25]} radius={0.06} position={[0, 0.42, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
          </RoundedBox>
          {/* Dual Ultrawide Coding Monitors */}
          <RoundedBox args={[1.1, 0.64, 0.06]} radius={0.03} position={[-0.56, 1.22, -0.26]} rotation={[0, 0.14, 0]} castShadow>
            <meshStandardMaterial color="#0F172A" />
          </RoundedBox>
          <mesh position={[-0.55, 1.22, -0.22]} rotation={[0, 0.14, 0]}>
            <planeGeometry args={[1.0, 0.54]} />
            <meshStandardMaterial color="#4F46E5" emissive="#6366F1" emissiveIntensity={active ? 0.85 : 0.35} />
          </mesh>

          <RoundedBox args={[1.1, 0.64, 0.06]} radius={0.03} position={[0.56, 1.22, -0.26]} rotation={[0, -0.14, 0]} castShadow>
            <meshStandardMaterial color="#0F172A" />
          </RoundedBox>
          <mesh position={[0.55, 1.22, -0.22]} rotation={[0, -0.14, 0]}>
            <planeGeometry args={[1.0, 0.54]} />
            <meshStandardMaterial color="#0F4C81" emissive="#38BDF8" emissiveIntensity={active ? 0.7 : 0.3} />
          </mesh>
          {/* Desk Potted Plant */}
          <mesh position={[1.05, 0.94, 0.3]}>
            <cylinderGeometry args={[0.1, 0.08, 0.18, 12]} />
            <meshStandardMaterial color="#F8FAFC" />
          </mesh>
          <mesh position={[1.05, 1.1, 0.3]}>
            <dodecahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color="#10B981" roughness={0.6} />
          </mesh>
        </group>
      );

    case 'meet':
    default:
      return (
        <group>
          {/* Round Collaboration Meeting Table */}
          <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.3, 1.3, 0.1, 36]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.39, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.36, 0.78, 20]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {/* Center Meeting Speakerphone / Tablet */}
          <mesh position={[0, 0.86, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 0.06, 20]} />
            <meshStandardMaterial color="#0D9488" emissive="#14B8A6" emissiveIntensity={active ? 0.85 : 0.35} />
          </mesh>
          {/* Surrounding 3 Lounge Chairs */}
          {[-1.55, 1.55].map((cx) => (
            <group key={cx} position={[cx, 0, 0]} rotation={[0, cx < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
              <mesh position={[0, 0.44, 0]} castShadow>
                <boxGeometry args={[0.52, 0.09, 0.5]} />
                <meshStandardMaterial color="#0D9488" roughness={0.6} />
              </mesh>
              <mesh position={[0, 0.78, -0.22]} castShadow>
                <boxGeometry args={[0.52, 0.65, 0.08]} />
                <meshStandardMaterial color="#0F766E" roughness={0.6} />
              </mesh>
            </group>
          ))}
        </group>
      );
  }
};

export const LabStation: React.FC<LabStationProps> = ({ station }) => {
  const nearbyStation = useLabStore((s) => s.nearbyStation);
  const activeDrawer = useLabStore((s) => s.activeDrawer);
  const commandWalkTo = useLabStore((s) => s.commandWalkTo);

  const isNear = nearbyStation === station.id;
  const isOpen = activeDrawer === station.id;
  const haloRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (haloRef.current) {
      const scale = isNear ? 1.07 + Math.sin(t * 4) * 0.04 : 1.0;
      haloRef.current.scale.set(scale, scale, 1);
    }
  });

  const handleInteract = () => {
    commandWalkTo(station.seatPosition, {
      action: station.defaultAction,
      rotationY: station.seatRotationY,
      openStation: station.id,
    });
  };

  return (
    <group
      position={station.position}
      onClick={(e) => {
        e.stopPropagation();
        handleInteract();
      }}
    >
      {/* Interactive floor ring */}
      <mesh ref={haloRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[1.85, 2.04, 48]} />
        <meshBasicMaterial color={station.color} transparent opacity={isNear || isOpen ? 0.85 : 0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[1.85, 48]} />
        <meshBasicMaterial color={station.color} transparent opacity={isNear ? 0.12 : 0.045} />
      </mesh>

      <StationFurniture station={station} active={isNear || isOpen} />

      {/* Minimal 1-Line Nameplate (low zIndexRange so it NEVER covers HUD or panels) */}
      <Html position={[0, 2.42, 0]} center distanceFactor={15} zIndexRange={[6, 0]}>
        <button
          type="button"
          onClick={handleInteract}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-bold shadow-sm transition-all ${
            isNear || isOpen
              ? 'scale-105 border-amber-500 bg-slate-950 text-white'
              : 'border-slate-300/80 bg-white/92 text-slate-800 hover:border-slate-500'
          }`}
        >
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: station.color }} />
          <span>{station.name}</span>
          {isNear && <span className="rounded bg-amber-500 px-1.5 py-0.2 font-mono text-[10px] text-slate-950">E</span>}
        </button>
      </Html>
    </group>
  );
};
