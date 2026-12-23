import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Grid, Html, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { LAB_STATIONS, PRIORITY_SYMBOLS } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';
import { LabStation } from './LabStation';
import { PlayerController } from './PlayerController';
import { LowPolyAvatar } from './LowPolyAvatar';

interface LabSceneProps {
  onTransformSync: (pos: [number, number, number], rotY: number) => void;
}

const ScreenShareVideoMesh: React.FC<{ stream: MediaStream }> = ({ stream }) => {
  const video = useMemo(() => {
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.autoplay = true;
    return v;
  }, []);

  const texture = useMemo(() => {
    const tex = new THREE.VideoTexture(video);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [video]);

  useEffect(() => {
    video.srcObject = stream;
    video.play().catch(() => {});
    return () => {
      video.srcObject = null;
      texture.dispose();
    };
  }, [stream, video, texture]);

  return (
    <mesh position={[7.0, 3.05, -8.9]}>
      <planeGeometry args={[10.2, 2.3]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
};

const TwoWingArchitecture: React.FC = () => {
  const coreSpinRef = useRef<THREE.Mesh>(null);
  const aiCoreRef = useRef<THREE.Mesh>(null);
  const activeTvSymbol = useLabStore((s) => s.activeTvSymbol);
  const selectTvSymbol = useLabStore((s) => s.selectTvSymbol);
  const screenStream = useLabStore((s) => s.screenStream);
  const screenSharerName = useLabStore((s) => s.screenSharerName);
  const setScreenStageOpen = useLabStore((s) => s.setScreenStageOpen);
  const openDrawer = useLabStore((s) => s.openDrawer);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreSpinRef.current) {
      coreSpinRef.current.rotation.y = t * 0.55;
      coreSpinRef.current.position.y = 1.55 + Math.sin(t * 2.0) * 0.07;
    }
    if (aiCoreRef.current) {
      aiCoreRef.current.rotation.y = -t * 0.45;
      aiCoreRef.current.rotation.x = Math.sin(t * 0.7) * 0.2;
      aiCoreRef.current.position.y = 1.55 + Math.cos(t * 1.8) * 0.07;
    }
  });

  return (
    <group>
      {/* === BACK WALL ACROSS BOTH ROOMS === */}
      <RoundedBox args={[30, 5.2, 0.28]} radius={0.05} position={[0, 2.6, -9.2]} receiveShadow>
        <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
      </RoundedBox>

      {/* === GLASS PARTITION BETWEEN QUANT WING (LEFT) & AI RESEARCH WING (RIGHT) WITH OPEN ARCHWAY === */}
      {/* Back glass divider */}
      <mesh position={[0, 2.2, -5.8]}>
        <boxGeometry args={[0.14, 4.4, 6.6]} />
        <meshStandardMaterial color="#94A3B8" transparent opacity={0.28} roughness={0.15} metalness={0.2} />
      </mesh>
      {/* Front glass divider */}
      <mesh position={[0, 2.2, 6.2]}>
        <boxGeometry args={[0.14, 4.4, 5.2]} />
        <meshStandardMaterial color="#94A3B8" transparent opacity={0.28} roughness={0.15} metalness={0.2} />
      </mesh>
      {/* Open archway header beam */}
      <RoundedBox args={[0.35, 0.45, 6.2]} radius={0.04} position={[0, 4.2, 0.6]} castShadow>
        <meshStandardMaterial color="#0F172A" roughness={0.35} />
      </RoundedBox>
      <Html position={[0, 4.25, 0.6]} center distanceFactor={16}>
        <div className="pointer-events-none select-none whitespace-nowrap rounded-full border border-slate-700 bg-[#0A0E17]/95 px-3 py-1 font-mono text-[10px] font-bold text-amber-400 shadow">
          ◄ QUANT TRADING FLOOR &nbsp;|&nbsp; CỬA THÔNG PHÒNG &nbsp;|&nbsp; AI RESEARCH LAB ►
        </div>
      </Html>

      {/* === LEFT WING CENTERPIECE: QUANT TRADING HOLOGRAM === */}
      <group position={[-6.5, 0, -0.4]}>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <cylinderGeometry args={[1.5, 1.7, 0.16, 40]} />
          <meshStandardMaterial color="#1E293B" roughness={0.4} />
        </mesh>
        <mesh ref={coreSpinRef} position={[0, 1.55, 0]}>
          <octahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={0.6} wireframe />
        </mesh>
      </group>

      {/* === RIGHT WING CENTERPIECE: AI NEURAL HOLOGRAM === */}
      <group position={[6.5, 0, -0.4]}>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <cylinderGeometry args={[1.5, 1.7, 0.16, 40]} />
          <meshStandardMaterial color="#0F4C81" roughness={0.4} />
        </mesh>
        <mesh ref={aiCoreRef} position={[0, 1.55, 0]}>
          <icosahedronGeometry args={[0.46, 0]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.65} wireframe />
        </mesh>
      </group>

      {/* === LEFT WALL SCREEN: BLOOMBERG + TRADINGVIEW LIVE CHART SELECTOR === */}
      <RoundedBox args={[10.8, 2.7, 0.14]} radius={0.05} position={[-7.0, 3.05, -9.02]} castShadow>
        <meshStandardMaterial color="#090D16" roughness={0.25} metalness={0.35} />
      </RoundedBox>
      <Html position={[-7.0, 3.05, -8.92]} center transform distanceFactor={13}>
        <div className="w-[540px] select-none overflow-hidden rounded-lg border border-amber-500/50 bg-[#0A0E17] p-3 text-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 font-mono text-[10px]">
            <span className="font-extrabold tracking-wider text-amber-400">
              PHÒNG QUANT TRADING • TRADINGVIEW LIVE WALL
            </span>
            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-bold text-emerald-400">
              CLICK MÃ ĐỂ CHIẾU CHART
            </span>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
            {PRIORITY_SYMBOLS.slice(0, 3).map((sym) => {
              const isSelected = activeTvSymbol === sym.tvSymbol;
              return (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => selectTvSymbol(sym.tvSymbol, true)}
                  className={`rounded-lg border p-2 text-left transition ${
                    isSelected
                      ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                      : 'border-slate-700 bg-slate-900/90 text-white hover:border-amber-400'
                  }`}
                >
                  <div className="text-[9px] text-slate-400">{sym.category} • ƯU TIÊN</div>
                  <div className="font-extrabold">{sym.label}</div>
                  <div className="mt-1 text-[9px] font-bold text-emerald-400">▶ Mở TradingView</div>
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-slate-800 pt-1.5 font-mono text-[9px] text-slate-400">
            <span>Đang chọn: <strong className="text-amber-300">{activeTvSymbol}</strong></span>
            <span>Chiếu đồng bộ cho nhóm ngồi họp xem trực tiếp</span>
          </div>
        </div>
      </Html>

      {/* === RIGHT WALL SCREEN: AI RESEARCH & DISCORD LIVE SCREEN SHARE WALL === */}
      <RoundedBox args={[10.8, 2.7, 0.14]} radius={0.05} position={[7.0, 3.05, -9.02]} castShadow>
        <meshStandardMaterial color="#0F172A" roughness={0.25} metalness={0.35} />
      </RoundedBox>

      {screenStream ? (
        <>
          <ScreenShareVideoMesh stream={screenStream} />
          <Html position={[7.0, 4.65, -8.92]} center distanceFactor={14}>
            <button
              type="button"
              onClick={() => setScreenStageOpen(true)}
              className="rounded-full bg-rose-600 px-3 py-1 font-mono text-[10px] font-bold text-white shadow-lg hover:bg-rose-500"
            >
              ● LIVE SCREEN SHARE ({screenSharerName || 'Đang chiếu'}) — Click để phóng to
            </button>
          </Html>
        </>
      ) : (
        <Html position={[7.0, 3.05, -8.92]} center transform distanceFactor={13}>
          <div className="w-[540px] select-none overflow-hidden rounded-lg border border-sky-500/50 bg-[#0B1324] p-3 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 font-mono text-[10px]">
              <span className="font-extrabold tracking-wider text-sky-400">
                PHÒNG AI RESEARCH &amp; BẠN BÈ ONLINE (OPEN-SOURCE)
              </span>
              <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-bold text-sky-300">
                DISCORD STAGE READY
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => openDrawer('meet')}
                className="rounded-lg border border-teal-500/40 bg-teal-950/60 p-2.5 text-left hover:border-teal-400"
              >
                <div className="font-extrabold text-teal-300">🖥️ SHARE MÀN HÌNH (DISCORD)</div>
                <div className="mt-1 text-[9px] text-slate-300">
                  Chiếu màn hình máy tính trực tiếp lên tường 3D này cho bạn bè cùng xem.
                </div>
              </button>
              <button
                type="button"
                onClick={() => openDrawer('library')}
                className="rounded-lg border border-sky-500/40 bg-sky-950/60 p-2.5 text-left hover:border-sky-400"
              >
                <div className="font-extrabold text-sky-300">📖 NGHIÊN CỨU AI CÙNG NHÓM</div>
                <div className="mt-1 text-[9px] text-slate-300">
                  Tra cứu OpenAlex/CrossRef thật, viết bài chung &amp; mã nguồn mở cộng đồng.
                </div>
              </button>
            </div>
          </div>
        </Html>
      )}

      {/* Corner Cozy Lab Plants */}
      {[
        [-13.5, 0, -8.0],
        [13.5, 0, -8.0],
        [-13.5, 0, 8.0],
        [13.5, 0, 8.0],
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
        </group>
      ))}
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
      <Canvas shadows camera={{ position: [-3.5, 9.6, 15.8], fov: 46 }} dpr={[1, 1.75]}>
        <color attach="background" args={['#EBF1F8']} />
        <fog attach="fog" args={['#EBF1F8', 28, 60]} />

        <ambientLight intensity={0.86} />
        <hemisphereLight args={['#FFFFFF', '#CBD5E1', 0.65]} />
        <directionalLight
          position={[12, 18, 12]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
        />

        <Sparkles count={50} scale={[28, 5, 16]} size={2.1} speed={0.22} opacity={0.3} color="#0284C7" position={[0, 2.6, 0]} />

        {/* Left Wing Floor (Quant Trading Room) */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[-7.5, 0, 0]}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            const pt = e.point;
            commandWalkTo([THREE.MathUtils.clamp(pt.x, -13.2, 13.2), 0, THREE.MathUtils.clamp(pt.z, -7.8, 7.8)], null);
          }}
        >
          <planeGeometry args={[15, 22]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.82} />
        </mesh>

        {/* Right Wing Floor (AI Research & Online Friends Lab) */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[7.5, 0, 0]}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            const pt = e.point;
            commandWalkTo([THREE.MathUtils.clamp(pt.x, -13.2, 13.2), 0, THREE.MathUtils.clamp(pt.z, -7.8, 7.8)], null);
          }}
        >
          <planeGeometry args={[15, 22]} />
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
          args={[30, 20]}
          cellSize={1}
          cellThickness={0.6}
          cellColor="#CBD5E1"
          sectionSize={4}
          sectionThickness={1.2}
          sectionColor="#94A3B8"
          fadeDistance={40}
        />

        <ContactShadows position={[0, 0.01, 0]} opacity={0.22} scale={32} blur={1.8} far={6} />

        <TwoWingArchitecture />

        {LAB_STATIONS.map((station) => (
          <LabStation key={station.id} station={station} />
        ))}

        {/* Living Friends/Team NPCs across both rooms */}
        {/* Quant Room NPCs */}
        <LowPolyAvatar
          position={[-7.8, 0, -3.3]}
          rotationY={Math.PI}
          color="#D97706"
          hairColor="#0F172A"
          label="Leo"
          role="Quant Trader"
          action="sit_laptop"
          statusText="📊 Đang soi NAS100 & XAU/USD"
          onClick={() => openDrawer('datacenter')}
        />
        <LowPolyAvatar
          position={[-7.7, 0, 4.9]}
          rotationY={-2.5}
          color="#D9480F"
          hairColor="#3B1D0E"
          label="Maya"
          role="Quant Engineer"
          action="experiment"
          statusText="🧪 Chạy Backtest BTC/USDT"
          onClick={() => openDrawer('quant')}
        />

        {/* AI Research Room NPCs */}
        <LowPolyAvatar
          position={[4.9, 0, -3.3]}
          rotationY={Math.PI}
          color="#0F4C81"
          hairColor="#1E293B"
          label="Alex"
          role="AI Researcher"
          action="read_paper"
          statusText="📖 Đọc paper LLM & Science"
          onClick={() => openDrawer('library')}
        />
        <LowPolyAvatar
          position={[8.35, 0, 3.8]}
          rotationY={-Math.PI / 2}
          color="#0D9488"
          hairColor="#0F172A"
          label="Minh"
          role="Open-Source Contributor"
          action="meeting"
          statusText="🖥️ Đang chờ xem Share màn hình"
          onClick={() => openDrawer('meet')}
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
