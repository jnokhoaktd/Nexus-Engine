import React from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Grid, Html, RoundedBox } from '@react-three/drei';
import { LAB_STATIONS } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';
import { LabStation } from './LabStation';
import { PlayerController } from './PlayerController';
import { LowPolyAvatar } from './LowPolyAvatar';

interface LabSceneProps {
  onTransformSync: (pos: [number, number, number], rotY: number) => void;
}

const CentralNexusCore: React.FC = () => {
  return (
    <group position={[0, 0, -0.5]}>
      {/* Central Circular Research Plinth */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[2.2, 2.4, 0.16, 48]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[1.6, 1.6, 0.06, 48]} />
        <meshStandardMaterial color="#0F4C81" roughness={0.3} />
      </mesh>

      {/* Cozy Sci-Fi University Pillars */}
      {[
        [-11.5, 2.5, -8.8],
        [11.5, 2.5, -8.8],
        [-11.5, 2.5, 8.8],
        [11.5, 2.5, 8.8],
      ].map(([x, y, z], idx) => (
        <RoundedBox key={idx} args={[0.7, 5.0, 0.7]} radius={0.08} position={[x, y, z]} castShadow receiveShadow>
          <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
        </RoundedBox>
      ))}

      {/* Back Architectural Glass Wall & HUB Banner */}
      <RoundedBox args={[22, 4.4, 0.25]} radius={0.05} position={[0, 2.2, -9.2]} receiveShadow>
        <meshStandardMaterial color="#F1F5F9" roughness={0.65} />
      </RoundedBox>
      <mesh position={[0, 3.0, -9.04]}>
        <planeGeometry args={[9.5, 1.35]} />
        <meshStandardMaterial color="#0F4C81" roughness={0.4} />
      </mesh>
      <Html position={[0, 3.0, -8.98]} center transform distanceFactor={14}>
        <div className="pointer-events-none select-none rounded-lg bg-white/95 px-6 py-2 text-center shadow-sm">
          <div className="text-sm font-extrabold tracking-wide text-[#0F4C81]">
            NEXUS LAB 3D • ĐẠI HỌC NGÂN HÀNG TP.HCM (HUB)
          </div>
          <div className="text-[11px] font-semibold text-slate-600">
            Phòng Thí Nghiệm Nghiên Cứu Định Lượng &amp; AI Lai (NCKH 2026–2027)
          </div>
        </div>
      </Html>
    </group>
  );
};

export const LabScene: React.FC<LabSceneProps> = ({ onTransformSync }) => {
  const remotePlayers = useLabStore((s) => s.remotePlayers);

  return (
    <div className="h-full w-full bg-gradient-to-b from-sky-100 via-slate-50 to-slate-100">
      <Canvas
        shadows
        camera={{ position: [0, 8.2, 13.5], fov: 46 }}
        dpr={[1, 1.75]}
      >
        <color attach="background" args={['#EEF4FA']} />
        <fog attach="fog" args={['#EEF4FA', 22, 46]} />

        {/* Bright Cozy Daylight University Lighting */}
        <ambientLight intensity={0.85} />
        <hemisphereLight args={['#FFFFFF', '#CBD5E1', 0.6]} />
        <directionalLight
          position={[10, 16, 10]}
          intensity={1.15}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={14}
          shadow-camera-bottom={-14}
        />

        {/* Lab Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[28, 22]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.85} />
        </mesh>

        <Grid
          position={[0, 0.005, 0]}
          args={[26, 20]}
          cellSize={1}
          cellThickness={0.6}
          cellColor="#CBD5E1"
          sectionSize={4}
          sectionThickness={1.2}
          sectionColor="#94A3B8"
          fadeDistance={32}
        />

        <ContactShadows position={[0, 0.01, 0]} opacity={0.25} scale={26} blur={1.8} far={6} />

        <CentralNexusCore />

        {LAB_STATIONS.map((station) => (
          <LabStation key={station.id} station={station} />
        ))}

        {/* Local Player */}
        <PlayerController onTransformSync={onTransformSync} />

        {/* Other Researchers Connected via WebSocket */}
        {remotePlayers.map((rp) => (
          <LowPolyAvatar
            key={rp.client_id}
            position={rp.position}
            rotationY={rp.rotation_y}
            color={rp.avatar_color}
            label={rp.display_name}
            role={rp.role}
          />
        ))}
      </Canvas>
    </div>
  );
};
