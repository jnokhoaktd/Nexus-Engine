import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Grid, Html, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { LAB_STATIONS } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';
import { LabStation } from './LabStation';
import { PlayerController } from './PlayerController';
import { LowPolyAvatar } from './LowPolyAvatar';

interface LabSceneProps {
  onTransformSync: (pos: [number, number, number], rotY: number) => void;
}

const CentralQuantArchitecture: React.FC = () => {
  const coreSpinRef = useRef<THREE.Mesh>(null);
  const ringSpinRef = useRef<THREE.Mesh>(null);
  const openDrawer = useLabStore((s) => s.openDrawer);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreSpinRef.current) {
      coreSpinRef.current.rotation.y = t * 0.5;
      coreSpinRef.current.rotation.x = Math.sin(t * 0.55) * 0.2;
      coreSpinRef.current.position.y = 1.65 + Math.sin(t * 1.9) * 0.08;
    }
    if (ringSpinRef.current) {
      ringSpinRef.current.rotation.z = t * 0.6;
    }
  });

  return (
    <group position={[0, 0, -0.5]}>
      {/* Central AI & Quant Compute Core Plinth */}
      <mesh position={[0, 0.09, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.35, 0.18, 48]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.4} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[1.45, 1.45, 0.06, 48]} />
        <meshStandardMaterial color="#0F172A" roughness={0.3} />
      </mesh>
      <mesh ref={coreSpinRef} position={[0, 1.65, 0]} castShadow>
        <octahedronGeometry args={[0.52, 0]} />
        <meshStandardMaterial
          color="#F59E0B"
          emissive="#D97706"
          emissiveIntensity={0.55}
          wireframe
        />
      </mesh>
      <mesh ref={ringSpinRef} position={[0, 1.65, 0]} rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[0.92, 0.02, 12, 48]} />
        <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.6} />
      </mesh>

      {/* Lab Corner GPU Pillars + Warm Greenery */}
      {[
        [-11.2, 0, -8.2],
        [11.2, 0, -8.2],
        [-11.2, 0, 8.2],
        [11.2, 0, 8.2],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.28, 0.7, 16]} />
            <meshStandardMaterial color="#1E293B" roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.05, 0]} castShadow>
            <dodecahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial color="#059669" roughness={0.6} />
          </mesh>
          <mesh position={[0.24, 1.45, 0.1]} castShadow>
            <dodecahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial color="#10B981" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Back Architectural Trading Wall with Giant Bloomberg & Backtest Display */}
      <RoundedBox args={[24, 4.9, 0.26]} radius={0.05} position={[0, 2.45, -9.2]} receiveShadow>
        <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
      </RoundedBox>

      {/* Giant Wall Screen Bezel (Bloomberg Terminal + Backtest Wall) */}
      <RoundedBox args={[14.2, 2.65, 0.14]} radius={0.05} position={[0, 3.05, -9.02]} castShadow>
        <meshStandardMaterial color="#090D16" roughness={0.25} metalness={0.35} />
      </RoundedBox>

      <Html position={[0, 3.05, -8.92]} center transform distanceFactor={13.5}>
        <div
          onClick={() => openDrawer('datacenter')}
          className="w-[700px] cursor-pointer select-none overflow-hidden rounded-lg border border-amber-500/40 bg-[#0A0E17] p-3 text-white shadow-2xl transition hover:border-amber-400"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 font-mono text-[11px]">
            <span className="font-extrabold tracking-wider text-amber-400">
              NEXUS AI &amp; QUANT TRADING LAB • BLOOMBERG &amp; BACKTEST WALL
            </span>
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-400">
              ● MARKET FEED &amp; GPU CLUSTER ONLINE
            </span>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[10px]">
            <div className="rounded border border-slate-800 bg-slate-900/90 p-2">
              <div className="text-amber-400 font-bold">MARKET SNAPSHOT</div>
              <div className="mt-1 flex justify-between">
                <span>BTC/USD</span>
                <span className="text-emerald-400">+2.41%</span>
              </div>
              <div className="flex justify-between">
                <span>XAU/USD</span>
                <span className="text-emerald-400">+0.86%</span>
              </div>
              <div className="flex justify-between">
                <span>NVDA</span>
                <span className="text-emerald-400">+3.15%</span>
              </div>
              <div className="flex justify-between">
                <span>VIX</span>
                <span className="text-rose-400">-4.12%</span>
              </div>
            </div>

            <div className="rounded border border-slate-800 bg-slate-900/90 p-2">
              <div className="text-sky-400 font-bold">BACKTEST EQUITY CURVE</div>
              <svg viewBox="0 0 180 54" className="mt-1 h-12 w-full">
                <polyline
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.5"
                  points="4,46 28,41 52,44 78,30 104,33 132,18 156,14 176,6"
                />
                <polyline
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  points="4,46 42,40 88,36 136,29 176,24"
                />
              </svg>
              <div className="flex justify-between text-[9px] text-slate-400">
                <span>SHARPE 2.18</span>
                <span className="text-emerald-400">ALPHA +18.4%</span>
              </div>
            </div>

            <div className="rounded border border-slate-800 bg-slate-900/90 p-2">
              <div className="text-orange-400 font-bold">AI &amp; RISK TELEMETRY</div>
              <div className="mt-1 flex justify-between">
                <span>VaR (95%)</span>
                <span className="text-amber-300">-1.82%</span>
              </div>
              <div className="flex justify-between">
                <span>Max DD</span>
                <span className="text-rose-400">-6.40%</span>
              </div>
              <div className="flex justify-between">
                <span>LLM Mode</span>
                <span className="text-sky-300">4-Bit Local</span>
              </div>
              <div className="flex justify-between">
                <span>Math Core</span>
                <span className="text-emerald-400">Isolated</span>
              </div>
            </div>
          </div>
        </div>
      </Html>
    </group>
  );
};

export const LabScene: React.FC<LabSceneProps> = ({ onTransformSync }) => {
  const remotePlayers = useLabStore((s) => s.remotePlayers);
  const moveTarget = useLabStore((s) => s.moveTarget);
  const commandWalkTo = useLabStore((s) => s.commandWalkTo);
  const openDrawer = useLabStore((s) => s.openDrawer);

  return (
    <div className="h-full w-full bg-gradient-to-b from-slate-200 via-slate-100 to-slate-200">
      <Canvas shadows camera={{ position: [0, 8.6, 14.2], fov: 46 }} dpr={[1, 1.75]}>
        <color attach="background" args={['#EBF1F8']} />
        <fog attach="fog" args={['#EBF1F8', 24, 52]} />

        {/* Crisp Modern Quant Trading Lab Daylight */}
        <ambientLight intensity={0.86} />
        <hemisphereLight args={['#FFFFFF', '#CBD5E1', 0.65]} />
        <directionalLight
          position={[11, 17, 11]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
        />

        <Sparkles count={45} scale={[22, 5, 16]} size={2.1} speed={0.25} opacity={0.32} color="#D97706" position={[0, 2.6, 0]} />

        {/* Clickable Floor (Click-to-Walk) */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            const pt = e.point;
            const cx = THREE.MathUtils.clamp(pt.x, -10.8, 10.8);
            const cz = THREE.MathUtils.clamp(pt.z, -7.8, 7.8);
            commandWalkTo([cx, 0, cz], null);
          }}
        >
          <planeGeometry args={[28, 22]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.82} />
        </mesh>

        {moveTarget && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[moveTarget[0], 0.03, moveTarget[2]]}>
            <ringGeometry args={[0.28, 0.42, 24]} />
            <meshBasicMaterial color="#D97706" transparent opacity={0.85} />
          </mesh>
        )}

        <Grid
          position={[0, 0.005, 0]}
          args={[26, 20]}
          cellSize={1}
          cellThickness={0.6}
          cellColor="#CBD5E1"
          sectionSize={4}
          sectionThickness={1.2}
          sectionColor="#94A3B8"
          fadeDistance={34}
        />

        <ContactShadows position={[0, 0.01, 0]} opacity={0.24} scale={26} blur={1.8} far={6} />

        <CentralQuantArchitecture />

        {LAB_STATIONS.map((station) => (
          <LabStation key={station.id} station={station} />
        ))}

        {/* Living AI & Quant Trading Team NPCs */}
        <LowPolyAvatar
          position={[-6.15, 0, -3.55]}
          rotationY={Math.PI}
          color="#0F4C81"
          hairColor="#1E293B"
          label="Alex"
          role="AI Researcher"
          action="read_paper"
          statusText="📖 Đang đọc paper Alpha & RL"
          onClick={() => openDrawer('library')}
        />

        <LowPolyAvatar
          position={[-5.95, 0, 4.45]}
          rotationY={-2.3}
          color="#D9480F"
          hairColor="#3B1D0E"
          label="Maya"
          role="Quant Engineer"
          action="experiment"
          statusText="🧪 Đang chạy Backtest & VaR"
          onClick={() => openDrawer('quant')}
        />

        <LowPolyAvatar
          position={[6.05, 0, -3.55]}
          rotationY={Math.PI}
          color="#D97706"
          hairColor="#0F172A"
          label="Leo"
          role="Portfolio Trader"
          action="sit_laptop"
          statusText="📊 Theo dõi bảng Bloomberg"
          onClick={() => openDrawer('datacenter')}
        />

        <PlayerController onTransformSync={onTransformSync} />

        {remotePlayers.map((rp) => (
          <LowPolyAvatar
            key={rp.client_id}
            position={rp.position}
            rotationY={rp.rotation_y}
            color={rp.avatar_color}
            label={rp.display_name}
            role={rp.role}
            action="idle"
          />
        ))}
      </Canvas>
    </div>
  );
};
