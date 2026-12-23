import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { AvatarAction, LAB_STATIONS } from '../../types/lab';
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
  const avatarAction = useLabStore((s) => s.avatarAction);
  const setNearbyStation = useLabStore((s) => s.setNearbyStation);
  const openDrawer = useLabStore((s) => s.openDrawer);
  const setLocalTransform = useLabStore((s) => s.setLocalTransform);
  const setAvatarAction = useLabStore((s) => s.setAvatarAction);
  const clearMoveTarget = useLabStore((s) => s.clearMoveTarget);

  const initialPos = useLabStore.getState().localPosition;
  const posRef = useRef<[number, number, number]>(initialPos);
  const rotRef = useRef<number>(Math.PI);
  const [renderState, setRenderState] = useState<{
    pos: [number, number, number];
    rotY: number;
  }>({
    pos: initialPos,
    rotY: Math.PI,
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const syncTimerRef = useRef<number>(0);
  const { camera } = useThree();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }

      const k = e.key.toLowerCase();
      keysRef.current[k] = true;

      if (k === 'e') {
        const nearest = useLabStore.getState().nearbyStation;
        if (nearest) {
          const st = LAB_STATIONS.find((s) => s.id === nearest);
          if (st) {
            useLabStore.getState().commandWalkTo(st.seatPosition, {
              action: st.defaultAction,
              rotationY: st.seatRotationY,
              openStation: st.id,
            });
          } else {
            openDrawer(nearest);
          }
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
    const state = useLabStore.getState();
    const keys = keysRef.current;

    let dx = 0;
    let dz = 0;

    if (!state.activeDrawer) {
      if (keys['w'] || keys['arrowup']) dz -= 1;
      if (keys['s'] || keys['arrowdown']) dz += 1;
      if (keys['a'] || keys['arrowleft']) dx -= 1;
      if (keys['d'] || keys['arrowright']) dx += 1;
    }

    const manualMove = dx !== 0 || dz !== 0;
    let isMoving = false;
    const speed = 5.6;

    const prevX = posRef.current[0];
    const prevZ = posRef.current[2];

    if (manualMove) {
      // Cancel auto-walk when user presses WASD/Arrows
      if (state.moveTarget) clearMoveTarget();
      const len = Math.hypot(dx, dz);
      const nextX = THREE.MathUtils.clamp(prevX + (dx / len) * speed * delta, -13.2, 13.2);
      const nextZ = THREE.MathUtils.clamp(prevZ + (dz / len) * speed * delta, -8.0, 8.2);
      posRef.current = [nextX, 0, nextZ];
      rotRef.current = Math.atan2(dx, dz);
      isMoving = true;
    } else if (state.moveTarget) {
      const [tx, , tz] = state.moveTarget;
      const distX = tx - prevX;
      const distZ = tz - prevZ;
      const dist = Math.hypot(distX, distZ);
      const step = speed * delta;

      if (dist <= step + 0.08) {
        posRef.current = [tx, 0, tz];
        const pending = state.pendingActionAtTarget;
        if (pending) {
          rotRef.current = pending.rotationY;
          setAvatarAction(pending.action);
          if (pending.openStation) {
            openDrawer(pending.openStation);
          }
        } else {
          setAvatarAction('idle');
        }
        clearMoveTarget();
        setLocalTransform(posRef.current, rotRef.current);
        setRenderState({ pos: [...posRef.current], rotY: rotRef.current });
        onTransformSync(posRef.current, rotRef.current);
      } else {
        posRef.current = [prevX + (distX / dist) * step, 0, prevZ + (distZ / dist) * step];
        rotRef.current = Math.atan2(distX, distZ);
        isMoving = true;
      }
    }

    if (isMoving) {
      if (state.avatarAction !== 'walk') {
        setAvatarAction('walk');
      }

      const deltaX = posRef.current[0] - prevX;
      const deltaZ = posRef.current[2] - prevZ;
      if (controlsRef.current) {
        controlsRef.current.target.x += deltaX;
        controlsRef.current.target.z += deltaZ;
        camera.position.x += deltaX;
        camera.position.z += deltaZ;
      }

      // Check proximity to 6 stations
      let closestId = null as (typeof LAB_STATIONS)[number]['id'] | null;
      let minDist = 3.0;
      for (const st of LAB_STATIONS) {
        const d = Math.hypot(posRef.current[0] - st.position[0], posRef.current[2] - st.position[2]);
        if (d < minDist) {
          minDist = d;
          closestId = st.id;
        }
      }
      if (state.nearbyStation !== closestId) {
        setNearbyStation(closestId);
      }

      setLocalTransform(posRef.current, rotRef.current);
      setRenderState({ pos: [...posRef.current], rotY: rotRef.current });

      syncTimerRef.current += delta;
      if (syncTimerRef.current > 0.1) {
        syncTimerRef.current = 0;
        onTransformSync(posRef.current, rotRef.current);
      }
    } else if (state.avatarAction === 'walk' && !state.moveTarget) {
      const nextAct: AvatarAction = 'idle';
      setAvatarAction(nextAct);
      onTransformSync(posRef.current, rotRef.current);
    }
  });

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={4.8}
        maxDistance={28}
        minPolarAngle={0.32}
        maxPolarAngle={Math.PI / 2.22}
        target={[initialPos[0], 1.0, initialPos[2]]}
      />

      {customAvatarUrl ? (
        <React.Suspense
          fallback={
            <LowPolyAvatar
              position={renderState.pos}
              rotationY={renderState.rotY}
              label={displayName}
              role={role}
              action={avatarAction}
            />
          }
        >
          <CustomGlbAvatar url={customAvatarUrl} position={renderState.pos} rotationY={renderState.rotY} />
        </React.Suspense>
      ) : (
        <LowPolyAvatar
          position={renderState.pos}
          rotationY={renderState.rotY}
          label={displayName}
          role={role}
          action={avatarAction}
        />
      )}
    </>
  );
};
