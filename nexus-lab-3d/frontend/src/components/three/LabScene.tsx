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

const CentralArchitecture: React.FC = () => {
  const coreSpinRef = useRef<THREE.Mesh>(null);
  const ringSpinRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreSpinRef.current) {
      coreSpinRef.current.rotation.y = t * 0.45;
      coreSpinRef.current.rotation.x = Math.sin(t * 0.5) * 0.2;
      coreSpinRef.current.position.y = 1.65 + Math.sin(t * 1.8) * 0.08;
    }
    if (ringSpinRef.current) {
      ringSpinRef.current.rotation.z = t * 0.55;
    }
  });

  return (
    <group position={[0, 0, -0.5]}>
      {/* Central Research Plinth + Floating Nexus Crystal */}
      <mesh position={[0, 0.09, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.35, 0.18, 48]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[1.45, 1.45, 0.06, 48]} />
        <meshStandardMaterial color="#0F4C81" roughness={0.3} />
      </mesh>
      <mesh ref={coreSpinRef} position={[0, 1.65, 0]} castShadow>
        <octahedronGeometry args={[0.52, 0]} />
        <meshStandardMaterial
          color="#0F4C81"
          emissive="#0284C7"
          emissiveIntensity={0.45}
          wireframe
        />
      </mesh>
      <mesh ref={ringSpinRef} position={[0, 1.65, 0]} rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[0.88, 0.02, 12, 48]} />
        <meshStandardMaterial color="#059669" emissive="#10B981" emissiveIntensity={0.5} />
      </mesh>

      {/* Cozy Potted Lab Plants in 4 Corners */}
      {[
        [-11.2, 0, -8.2],
        [11.2, 0, -8.2],
        [-11.2, 0, 8.2],
        [11.2, 0, 8.2],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.28, 0.7, 16]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.05, 0]} castShadow>
            <dodecahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial color="#059669" roughness={0.65} />
          </mesh>
          <mesh position={[0.25, 1.45, 0.12]} castShadow>
            <dodecahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial color="#10B981" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Back Architectural Wall & Warm Skylight Frame */}
      <RoundedBox args={[24, 4.6, 0.26]} radius={0.05} position={[0, 2.3, -9.2]} receiveShadow>
        <meshStandardMaterial color="#F1F5F9" roughness={0.65} />
      </RoundedBox>
      <mesh position={[0, 3.15, -9.04]}>
        <planeGeometry args={[10.4, 1.42]} />
        <meshStandardMaterial color="#0F4C81" roughness={0.4} />
      </mesh>
      <Html position={[0, 3.15, -8.98]} center transform distanceFactor={14}>
        <div className="pointer-events-none select-none rounded-lg bg-white/95 px-6 py-2 text-center shadow-sm">
          <div className="text-sm font-extrabold tracking-wide text-[#0F4C81]">
            NEXUS LAB 3D • ĐẠI HỌC NGÂN HÀNG TP.HCM (HUB)
          </div>
          <div className="text-[11px] font-semibold text-slate-600">
            Phòng Thí Nghiệm Nghiên Cứu Định Lượng &amp; AI Lai • NCKH 2026–2027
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
    <div className="h-full w-full bg-gradient-to-b from-sky-100 via-slate-50 to-slate-100">
      <Canvas shadows camera={{ position: [0, 8.6, 14.2], fov: 46 }} dpr={[1, 1.75]}>
        <color attach="background" args={['#EDF4FB']} />
        <fog attach="fog" args={['#EDF4FB', 24, 52]} />

        {/* Cozy Bright Daylight University Lighting */}
        <ambientLight intensity={0.88} />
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

        {/* Subtle Ambient Light Motes */}
        <Sparkles count={45} scale={[22, 5, 16]} size={2.2} speed={0.25} opacity={0.35} color="#0284C7" position={[0, 2.5, 0]} />

        {/* Clickable Lab Floor (Click-to-Walk!) */}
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
          <meshStandardMaterial color="#F8FAFC" roughness={0.85} />
        </mesh>

        {/* Walk Target Indicator Ring */}
        {moveTarget && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[moveTarget[0], 0.03, moveTarget[2]]}>
            <ringGeometry args={[0.28, 0.42, 24]} />
            <meshBasicMaterial color="#0284C7" transparent opacity={0.8} />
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

        <CentralArchitecture />

        {LAB_STATIONS.map((station) => (
          <LabStation key={station.id} station={station} />
        ))}

        {/* Living Research Team NPCs performing active Lab behaviors */}
        <LowPolyAvatar
          position={[-6.15, 0, -3.55]}
          rotationY={Math.PI}
          color="#059669"
          hairColor="#3B1D0E"
          label="Trần Kim Mỹ Duyên"
          role="Đồng tác giả"
          action="read_paper"
          statusText="📖 Đang đọc bài báo ABSA & CLV"
          onClick={() => openDrawer('library')}
        />

        <LowPolyAvatar
          position={[-5.95, 0, 4.45]}
          rotationY={-2.3}
          color="#334155"
          hairColor="#1E293B"
          label="PGS.TS. Đinh Nguyễn Duy Hải"
          role="GVHD • HUB"
          action="experiment"
          statusText="🧪 Giám sát mô phỏng RaR & DM"
          onClick={() => openDrawer('quant')}
        />

        <LowPolyAvatar
          position={[1.55, 0, 6.2]}
          rotationY={-Math.PI / 2}
          color="#0D9488"
          hairColor="#1E293B"
          label="Cộng sự HUB [Bot]"
          role="Khách mời"
          action="meeting"
          statusText="🤝 Sẵn sàng họp nhóm Meet"
          onClick={() => openDrawer('meet')}
        />

        {/* Local Player Controller */}
        <PlayerController onTransformSync={onTransformSync} />

        {/* Live WebSocket Remote Players */}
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
