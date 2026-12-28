import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Grid, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { LAB_STATIONS } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';
import { LabStation } from './LabStation';
import { PlayerController } from './PlayerController';
import { LowPolyAvatar } from './LowPolyAvatar';

interface LabSceneProps {
  onTransformSync: (pos: [number, number, number], rotY: number) => void;
}

function createQuantWallTexture(activeSymbol: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  // Crisp dark institutional terminal background
  ctx.fillStyle = '#090D16';
  ctx.fillRect(0, 0, 1024, 320);

  // Subtle grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 0; y < 320; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Header strip
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 1024, 52);
  ctx.fillStyle = '#F59E0B';
  ctx.font = '700 22px monospace';
  ctx.fillText('QUANT TRADING FLOOR  •  BLOOMBERG & TRADINGVIEW', 28, 34);

  ctx.fillStyle = '#10B981';
  ctx.font = '700 18px monospace';
  ctx.fillText(`LIVE: ${activeSymbol}`, 730, 34);

  // Left card: Priority Tickers
  const items = [
    { name: 'NASDAQ 100', price: '21,580.4', chg: '+1.28%', up: true },
    { name: 'XAU / USD', price: '2,668.4', chg: '+0.74%', up: true },
    { name: 'BTC / USDT', price: '96,420.5', chg: '+2.41%', up: true },
  ];
  items.forEach((it, idx) => {
    const y = 78 + idx * 72;
    ctx.fillStyle = '#131A29';
    ctx.fillRect(28, y, 390, 58);
    ctx.strokeStyle = '#1E293B';
    ctx.strokeRect(28, y, 390, 58);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 20px monospace';
    ctx.fillText(it.name, 46, y + 36);

    ctx.fillStyle = '#E2E8F0';
    ctx.fillText(it.price, 210, y + 36);

    ctx.fillStyle = it.up ? '#10B981' : '#F43F5E';
    ctx.fillText(it.chg, 330, y + 36);
  });

  // Right card: Clean Candlestick + Equity Curve visual
  ctx.fillStyle = '#111827';
  ctx.fillRect(446, 78, 550, 202);
  ctx.strokeStyle = '#1E293B';
  ctx.strokeRect(446, 78, 550, 202);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 16px monospace';
  ctx.fillText('EQUITY CURVE & MARKET STRUCTURE (CLICK TO OPEN TRADINGVIEW)', 468, 108);

  // Draw crisp equity polyline
  const pts = [
    [470, 245],
    [530, 232],
    [590, 238],
    [655, 205],
    [720, 212],
    [790, 172],
    [860, 158],
    [930, 132],
    [972, 122],
  ];
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 4;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAiWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0B1220';
  ctx.fillRect(0, 0, 1024, 320);

  ctx.fillStyle = '#101B30';
  ctx.fillRect(0, 0, 1024, 52);
  ctx.fillStyle = '#38BDF8';
  ctx.font = '700 22px monospace';
  ctx.fillText('AI RESEARCH & OPEN-SOURCE COLLAB LAB', 28, 34);

  ctx.fillStyle = '#2DD4BF';
  ctx.font = '700 18px monospace';
  ctx.fillText('DISCORD STAGE READY', 760, 34);

  const panels = [
    { x: 28, title: 'OPENALEX / CROSSREF', line1: 'Live Literature Search', line2: 'APA 7th + PDF Links', accent: '#38BDF8' },
    { x: 360, title: 'SCREEN SHARE WALL', line1: 'Click Share Screen', line2: 'Live 3D Video Stage', accent: '#14B8A6' },
    { x: 692, title: 'OPEN-SOURCE UI', line1: 'Fork & Build Together', line2: 'GitHub PR Welcome', accent: '#818CF8' },
  ];

  panels.forEach((p) => {
    ctx.fillStyle = '#131F36';
    ctx.fillRect(p.x, 82, 304, 198);
    ctx.fillStyle = p.accent;
    ctx.fillRect(p.x, 82, 304, 6);

    ctx.fillStyle = p.accent;
    ctx.font = '700 18px monospace';
    ctx.fillText(p.title, p.x + 20, 128);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '600 20px sans-serif';
    ctx.fillText(p.line1, p.x + 20, 178);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 17px sans-serif';
    ctx.fillText(p.line2, p.x + 20, 218);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ScreenShareVideoMesh: React.FC<{ stream: MediaStream; onClick: () => void }> = ({ stream, onClick }) => {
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
    <mesh
      position={[7.0, 3.05, -8.92]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <planeGeometry args={[10.2, 2.9]} />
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
  const setScreenStageOpen = useLabStore((s) => s.setScreenStageOpen);
  const openDrawer = useLabStore((s) => s.openDrawer);

  const quantWallTex = useMemo(() => createQuantWallTexture(activeTvSymbol), [activeTvSymbol]);
  const aiWallTex = useMemo(() => createAiWallTexture(), []);

  useEffect(() => () => quantWallTex.dispose(), [quantWallTex]);
  useEffect(() => () => aiWallTex.dispose(), [aiWallTex]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreSpinRef.current) {
      coreSpinRef.current.rotation.y = t * 0.45;
      coreSpinRef.current.position.y = 1.45 + Math.sin(t * 1.8) * 0.06;
    }
    if (aiCoreRef.current) {
      aiCoreRef.current.rotation.y = -t * 0.4;
      aiCoreRef.current.position.y = 1.45 + Math.cos(t * 1.6) * 0.06;
    }
  });

  return (
    <group>
      {/* Back Architectural Wall */}
      <RoundedBox args={[30, 5.2, 0.28]} radius={0.04} position={[0, 2.6, -9.2]} receiveShadow>
        <meshStandardMaterial color="#E5E7EB" roughness={0.65} />
      </RoundedBox>

      {/* Clean Minimal Glass Partition between Quant (Left) and AI Lab (Right) */}
      <mesh position={[0, 2.1, -6.1]}>
        <boxGeometry args={[0.1, 4.2, 6.0]} />
        <meshStandardMaterial color="#94A3B8" transparent opacity={0.22} roughness={0.15} metalness={0.15} />
      </mesh>
      <mesh position={[0, 2.1, 6.4]}>
        <boxGeometry args={[0.1, 4.2, 4.8]} />
        <meshStandardMaterial color="#94A3B8" transparent opacity={0.22} roughness={0.15} metalness={0.15} />
      </mesh>
      <RoundedBox args={[0.24, 0.3, 6.8]} radius={0.03} position={[0, 4.15, 0.5]} castShadow>
        <meshStandardMaterial color="#0F172A" roughness={0.4} />
      </RoundedBox>

      {/* Left Wing Accent Line on Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.5, 0.012, -8.85]}>
        <planeGeometry args={[13.6, 0.14]} />
        <meshBasicMaterial color="#D97706" />
      </mesh>
      {/* Right Wing Accent Line on Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.5, 0.012, -8.85]}>
        <planeGeometry args={[13.6, 0.14]} />
        <meshBasicMaterial color="#0284C7" />
      </mesh>

      {/* Left Centerpiece: Subtle Quant Sculpture */}
      <group position={[-6.5, 0, -0.4]}>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[1.25, 1.4, 0.12, 36]} />
          <meshStandardMaterial color="#1E293B" roughness={0.45} />
        </mesh>
        <mesh ref={coreSpinRef} position={[0, 1.45, 0]}>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial color="#D97706" emissive="#D97706" emissiveIntensity={0.4} wireframe />
        </mesh>
      </group>

      {/* Right Centerpiece: Subtle AI Neural Sculpture */}
      <group position={[6.5, 0, -0.4]}>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[1.25, 1.4, 0.12, 36]} />
          <meshStandardMaterial color="#0F4C81" roughness={0.45} />
        </mesh>
        <mesh ref={aiCoreRef} position={[0, 1.45, 0]}>
          <icosahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial color="#0284C7" emissive="#0284C7" emissiveIntensity={0.45} wireframe />
        </mesh>
      </group>

      {/* LEFT WALL SCREEN: Crisp 3D CanvasTexture Bloomberg/TradingView Display (NO HTML OVERLAP!) */}
      <RoundedBox args={[10.6, 3.25, 0.14]} radius={0.05} position={[-7.0, 3.05, -9.02]} castShadow>
        <meshStandardMaterial color="#090D16" roughness={0.3} />
      </RoundedBox>
      <mesh
        position={[-7.0, 3.05, -8.92]}
        onClick={(e) => {
          e.stopPropagation();
          selectTvSymbol(activeTvSymbol, true);
        }}
      >
        <planeGeometry args={[10.2, 2.9]} />
        <meshBasicMaterial map={quantWallTex} toneMapped={false} />
      </mesh>

      {/* RIGHT WALL SCREEN: 3D VideoTexture when Sharing Screen, else crisp AI CanvasTexture */}
      <RoundedBox args={[10.6, 3.25, 0.14]} radius={0.05} position={[7.0, 3.05, -9.02]} castShadow>
        <meshStandardMaterial color="#090D16" roughness={0.3} />
      </RoundedBox>
      {screenStream ? (
        <ScreenShareVideoMesh stream={screenStream} onClick={() => setScreenStageOpen(true)} />
      ) : (
        <mesh
          position={[7.0, 3.05, -8.92]}
          onClick={(e) => {
            e.stopPropagation();
            openDrawer('meet');
          }}
        >
          <planeGeometry args={[10.2, 2.9]} />
          <meshBasicMaterial map={aiWallTex} toneMapped={false} />
        </mesh>
      )}

      {/* Clean Architectural Corner Plants */}
      {[
        [-13.6, 0, -8.0],
        [13.6, 0, -8.0],
        [-13.6, 0, 8.0],
        [13.6, 0, 8.0],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 0.32, 0]} castShadow>
            <cylinderGeometry args={[0.34, 0.26, 0.64, 16]} />
            <meshStandardMaterial color="#1E293B" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.96, 0]} castShadow>
            <dodecahedronGeometry args={[0.48, 0]} />
            <meshStandardMaterial color="#059669" roughness={0.65} />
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
    <div className="h-full w-full bg-[#E9EEF5]">
      <Canvas shadows camera={{ position: [-4.0, 9.2, 15.2], fov: 44 }} dpr={[1, 1.75]}>
        <color attach="background" args={['#E9EEF5']} />
        <fog attach="fog" args={['#E9EEF5', 30, 62]} />

        <ambientLight intensity={0.88} />
        <hemisphereLight args={['#FFFFFF', '#CBD5E1', 0.6]} />
        <directionalLight
          position={[12, 18, 12]}
          intensity={1.15}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
        />

        {/* Clickable Floor */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            const pt = e.point;
            commandWalkTo([THREE.MathUtils.clamp(pt.x, -13.0, 13.0), 0, THREE.MathUtils.clamp(pt.z, -7.6, 7.6)], null);
          }}
        >
          <planeGeometry args={[30, 22]} />
          <meshStandardMaterial color="#F5F7FA" roughness={0.85} />
        </mesh>

        {moveTarget && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[moveTarget[0], 0.03, moveTarget[2]]}>
            <ringGeometry args={[0.26, 0.38, 24]} />
            <meshBasicMaterial color="#D97706" transparent opacity={0.85} />
          </mesh>
        )}

        <Grid
          position={[0, 0.005, 0]}
          args={[30, 20]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#D4DCE6"
          sectionSize={5}
          sectionThickness={1.0}
          sectionColor="#94A3B8"
          fadeDistance={42}
        />

        <ContactShadows position={[0, 0.01, 0]} opacity={0.2} scale={32} blur={2.0} far={6} />

        <TwoWingArchitecture />

        {LAB_STATIONS.map((station) => (
          <LabStation key={station.id} station={station} />
        ))}

        {/* Well-spaced Team NPCs (no label collisions) */}
        <LowPolyAvatar
          position={[-10.9, 0, -3.4]}
          rotationY={2.7}
          color="#D97706"
          hairColor="#0F172A"
          label="Leo"
          role="Trader"
          action="sit_laptop"
          onClick={() => openDrawer('datacenter')}
        />
        <LowPolyAvatar
          position={[-10.9, 0, 4.9]}
          rotationY={2.7}
          color="#D9480F"
          hairColor="#3B1D0E"
          label="Maya"
          role="Quant"
          action="experiment"
          onClick={() => openDrawer('quant')}
        />
        <LowPolyAvatar
          position={[5.3, 0, -3.4]}
          rotationY={-2.7}
          color="#0F4C81"
          hairColor="#1E293B"
          label="Alex"
          role="AI Lab"
          action="read_paper"
          onClick={() => openDrawer('library')}
        />
        <LowPolyAvatar
          position={[8.4, 0, 3.8]}
          rotationY={-Math.PI / 2}
          color="#0D9488"
          hairColor="#0F172A"
          label="Minh"
          role="OSS Dev"
          action="meeting"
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
