import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { LAB_STATIONS } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';
import { LowPolyAvatar } from './LowPolyAvatar';

interface PlayerControllerProps {
  onTransformSync: (pos: [number, number, number], rotY: number) => void;
}

const CustomGlbAvatar: React.FC<{ url: string; position: [number, number, number]; rotationY: number }> = ({
  url,
  position,
  rotationY,
}) => {
  const gltf = useGLTF(url);
  return <primitive object={gltf.scene} position={position} rotation={[0, rotationY, 0]} scale={1} />;
};

export const PlayerController: React.FC<PlayerControllerProps> = ({ onTransformSync }) => {
  const displayName = useLabStore((s) => s.displayName);
  const role = useLabStore((s) => s.role);
  const customAvatarUrl = useLabStore((s) => s.customAvatarUrl);
  const activeDrawer = useLabStore((s) => s.activeDrawer);
  const setNearbyStation = useLabStore((s) => s.setNearbyStation);
  const openDrawer = useLabStore((s) => s.openDrawer);
  const setLocalTransform = useLabStore((s) => s.setLocalTransform);

  const posRef = useRef<[number, number, number]>([0, 0, 2.2]);
  const rotRef = useRef<number>(Math.PI);
  const [renderTransform, setRenderTransform] = useState<{
    pos: [number, number, number];
    rotY: number;
    moving: boolean;
  }>({
    pos: [0, 0, 2.2],
    rotY: Math.PI,
    moving: false,
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const syncTimerRef = useRef<number>(0);
  const { camera } = useThree();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const k = e.key.toLowerCase();
      keysRef.current[k] = true;

      if (k === 'e') {
        const nearest = useLabStore.getState().nearbyStation;
        if (nearest) {
          openDrawer(nearest);
        }
      } else if (e.key === 'Escape') {
        openDrawer(null);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [openDrawer]);

  useFrame((_, delta) => {
    const keys = keysRef.current;
    let dx = 0;
    let dz = 0;

    if (!activeDrawer) {
      if (keys['w'] || keys['arrowup']) dz -= 1;
      if (keys['s'] || keys['arrowdown']) dz += 1;
      if (keys['a'] || keys['arrowleft']) dx -= 1;
      if (keys['d'] || keys['arrowright']) dx += 1;
    }

    const moving = dx !== 0 || dz !== 0;
    if (moving) {
      const len = Math.hypot(dx, dz);
      const speed = 5.4;
      const vx = (dx / len) * speed * delta;
      const vz = (dz / len) * speed * delta;

      const nextX = THREE.MathUtils.clamp(posRef.current[0] + vx, -10.8, 10.8);
      const nextZ = THREE.MathUtils.clamp(posRef.current[2] + vz, -8.2, 8.2);
      const prevX = posRef.current[0];
      const prevZ = posRef.current[2];

      posRef.current = [nextX, 0, nextZ];
      rotRef.current = Math.atan2(dx, dz);

      // Smoothly follow avatar with OrbitControls target + camera offset
      const deltaX = nextX - prevX;
      const deltaZ = nextZ - prevZ;
      if (controlsRef.current) {
        controlsRef.current.target.x += deltaX;
        controlsRef.current.target.z += deltaZ;
        camera.position.x += deltaX;
        camera.position.z += deltaZ;
      }

      // Check proximity to 6 stations
      let closestId = null as (typeof LAB_STATIONS)[number]['id'] | null;
      let minDist = 2.75;
      for (const st of LAB_STATIONS) {
        const dist = Math.hypot(nextX - st.position[0], nextZ - st.position[2]);
        if (dist < minDist) {
          minDist = dist;
          closestId = st.id;
        }
      }
      if (useLabStore.getState().nearbyStation !== closestId) {
        setNearbyStation(closestId);
      }

      setLocalTransform(posRef.current, rotRef.current);
      setRenderTransform({ pos: [...posRef.current], rotY: rotRef.current, moving: true });

      syncTimerRef.current += delta;
      if (syncTimerRef.current > 0.1) {
        syncTimerRef.current = 0;
        onTransformSync(posRef.current, rotRef.current);
      }
    } else if (renderTransform.moving) {
      setRenderTransform({ pos: [...posRef.current], rotY: rotRef.current, moving: false });
      onTransformSync(posRef.current, rotRef.current);
    }
  });

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={5}
        maxDistance={22}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2.25}
        target={[0, 0.9, 2.2]}
      />

      {customAvatarUrl ? (
        <React.Suspense
          fallback={
            <LowPolyAvatar
              position={renderTransform.pos}
              rotationY={renderTransform.rotY}
              label={displayName}
              role={role}
              isMoving={renderTransform.moving}
            />
          }
        >
          <CustomGlbAvatar
            url={customAvatarUrl}
            position={renderTransform.pos}
            rotationY={renderTransform.rotY}
          />
        </React.Suspense>
      ) : (
        <LowPolyAvatar
          position={renderTransform.pos}
          rotationY={renderTransform.rotY}
          label={displayName}
          role={role}
          isMoving={renderTransform.moving}
        />
      )}
    </>
  );
};
