import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { formatSigned, formatVnd } from '../../utils/format';

export interface TopographicSkuPoint {
  sku_id: string;
  sku_name: string;
  category: string;
  sku_price: number;
  spread_vnd: number;
  realized_vol: number;
  z_score: number;
  momentum: number;
  signal: string;
}

type StudioThemeKey = 'graphite' | 'slate' | 'carbon' | 'platinum';

const STUDIO_THEMES: Record<
  StudioThemeKey,
  { label: string; bg: string; fog: number; grid1: number; grid2: number; wire: number; textLight: boolean }
> = {
  graphite: {
    label: 'Graphite & Brass',
    bg: 'radial-gradient(ellipse at 50% 15%, #1a202c 0%, #10141b 58%, #0a0c10 100%)',
    fog: 0x10141b,
    grid1: 0xc9a96e,
    grid2: 0x262f3d,
    wire: 0xe5e7eb,
    textLight: true,
  },
  slate: {
    label: 'Deep Oceanic Slate',
    bg: 'radial-gradient(ellipse at 50% 15%, #13283c 0%, #0b1824 58%, #070d14 100%)',
    fog: 0x0b1824,
    grid1: 0x6495b8,
    grid2: 0x1b3044,
    wire: 0x93c5fd,
    textLight: true,
  },
  carbon: {
    label: 'Warm Carbon',
    bg: 'radial-gradient(ellipse at 50% 18%, #261b18 0%, #141010 58%, #0a0909 100%)',
    fog: 0x141010,
    grid1: 0xd49b4b,
    grid2: 0x332622,
    wire: 0xfcd34d,
    textLight: true,
  },
  platinum: {
    label: 'Platinum Daylight',
    bg: 'radial-gradient(ellipse at 50% 18%, #f8fafc 0%, #e2e8f0 62%, #cbd5e1 100%)',
    fog: 0xe2e8f0,
    grid1: 0x475569,
    grid2: 0x94a3b8,
    wire: 0x0f172a,
    textLight: false,
  },
};

function getTopographicColor(h: number, minH = -2.8, maxH = 3.4): { r: number; g: number; b: number } {
  const t = Math.max(0, Math.min(1, (h - minH) / (maxH - minH)));
  // Institutional Quant Elevation Colormap (Deep Navy Slate -> Jade Plains -> Champagne Ochre -> Vermilion Peak)
  const stops = [
    { t: 0.0, r: 22 / 255, g: 46 / 255, b: 82 / 255 },    // Deep Basin #162e52
    { t: 0.28, r: 42 / 255, g: 111 / 255, b: 142 / 255 }, // Steel Channel #2a6f8e
    { t: 0.5, r: 46 / 255, g: 189 / 255, b: 133 / 255 },  // Institutional Jade Plains #2ebd85
    { t: 0.74, r: 201 / 255, g: 169 / 255, b: 110 / 255 },// Champagne Highlands #c9a96e
    { t: 0.88, r: 212 / 255, g: 130 / 255, b: 68 / 255 }, // Warm Copper #d48244
    { t: 1.0, r: 224 / 255, g: 82 / 255, b: 82 / 255 },   // Vermilion Peak #e05252
  ];
  let lower = stops[0];
  let upper = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (t >= stops[i].t && t <= stops[i + 1].t) {
      lower = stops[i];
      upper = stops[i + 1];
      break;
    }
  }
  const f = (t - lower.t) / Math.max(upper.t - lower.t, 1e-5);
  return {
    r: lower.r + f * (upper.r - lower.r),
    g: lower.g + f * (upper.g - lower.g),
    b: lower.b + f * (upper.b - lower.b),
  };
}

function makeTextSprite(label: string, accentHex: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 68;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'rgba(13, 16, 22, 0.90)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(6, 6, 244, 56, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F3F4F6';
  ctx.font = '600 23px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label.slice(0, 14), 128, 35);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.8, 1.02, 1);
  return sprite;
}

export const TopographicQuantSurface3D: React.FC<{ items: TopographicSkuPoint[] }> = ({ items }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<StudioThemeKey>('graphite');
  const [autoRotate, setAutoRotate] = useState(true);
  const [waveActive, setWaveActive] = useState(true);
  const [hoveredSku, setHoveredSku] = useState<TopographicSkuPoint | null>(null);

  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const waveActiveRef = useRef(waveActive);
  waveActiveRef.current = waveActive;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const palette = STUDIO_THEMES[theme];
    const width = container.clientWidth || 780;
    const height = 430;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(palette.fog, 0.012);

    const camera = new THREE.PerspectiveCamera(43, width / height, 0.1, 500);
    let camRadius = 33;
    let camTheta = 0.72;
    let camPhi = 0.96;

    const updateCameraPos = () => {
      camera.position.x = camRadius * Math.sin(camPhi) * Math.cos(camTheta);
      camera.position.y = camRadius * Math.cos(camPhi);
      camera.position.z = camRadius * Math.sin(camPhi) * Math.sin(camTheta);
      camera.lookAt(0, -0.4, 0);
    };
    updateCameraPos();

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const dirLight = new THREE.DirectionalLight(0xf5efe6, 1.35);
    dirLight.position.set(16, 26, 18);
    scene.add(dirLight);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Architectural Coordinate Floor Grid + Compass Ring + Radar Sweep
    const gridHelper = new THREE.GridHelper(26, 26, palette.grid1, palette.grid2);
    gridHelper.position.y = -4.2;
    worldGroup.add(gridHelper);

    const compassRing = new THREE.Mesh(
      new THREE.RingGeometry(13.2, 13.45, 80),
      new THREE.MeshBasicMaterial({ color: palette.grid1, side: THREE.DoubleSide, transparent: true, opacity: 0.42 })
    );
    compassRing.rotation.x = -Math.PI / 2;
    compassRing.position.y = -4.15;
    worldGroup.add(compassRing);

    const sweepMesh = new THREE.Mesh(
      new THREE.CircleGeometry(13.2, 48, 0, Math.PI / 6),
      new THREE.MeshBasicMaterial({ color: palette.grid1, side: THREE.DoubleSide, transparent: true, opacity: 0.09 })
    );
    sweepMesh.rotation.x = -Math.PI / 2;
    sweepMesh.position.y = -4.12;
    worldGroup.add(sweepMesh);

    // Map real SKU Quant metrics to Gaussian Terrain Anchors
    const anchors = items.slice(0, 14).map((s, idx) => {
      const x = Math.max(-9.2, Math.min(9.2, s.momentum * 8.5 + ((idx % 5) - 2) * 1.1));
      const z = Math.max(-9.2, Math.min(9.2, (s.realized_vol - 0.22) * 20.0 + (Math.floor(idx / 5) - 1) * 1.8));
      const amp = Math.max(-2.4, Math.min(3.3, s.z_score * 1.15));
      return { sku: s, x, z, amp };
    });

    // 64x64 High-Resolution Topographic Volatility Surface
    const seg = 64;
    const surfaceGeo = new THREE.PlaneGeometry(22, 22, seg, seg);
    const posAttr = surfaceGeo.attributes.position;
    const baseXY = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      baseXY[i * 2] = posAttr.getX(i);
      baseXY[i * 2 + 1] = posAttr.getY(i);
    }
    const colorArr = new Float32Array(posAttr.count * 3);
    surfaceGeo.setAttribute('color', new THREE.BufferAttribute(colorArr, 3));

    const evalHeightAt = (x: number, planeY: number, tSec: number): number => {
      let h =
        0.85 * Math.sin(x * 0.3 + tSec * 0.75) * Math.cos(planeY * 0.3 - tSec * 0.55) +
        0.42 * Math.cos(Math.sqrt(x * x + planeY * planeY) * 0.42 - tSec * 0.9);
      for (let k = 0; k < anchors.length; k++) {
        const a = anchors[k];
        const dx = x - a.x;
        const dy = -planeY - a.z;
        h += a.amp * Math.exp(-(dx * dx + dy * dy) / 11.5) * (1 + 0.06 * Math.sin(tSec * 1.8 + k));
      }
      return h;
    };

    const updateSurface = (tSec: number) => {
      const colAttr = surfaceGeo.attributes.color;
      for (let i = 0; i < posAttr.count; i++) {
        const x = baseXY[i * 2];
        const y = baseXY[i * 2 + 1];
        const h = evalHeightAt(x, y, tSec);
        posAttr.setZ(i, h);
        const c = getTopographicColor(h, -2.6, 3.2);
        colAttr.setXYZ(i, c.r, c.g, c.b);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
      surfaceGeo.computeVertexNormals();
    };
    updateSurface(0);

    const surfaceMesh = new THREE.Mesh(
      surfaceGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.3,
        metalness: 0.28,
        side: THREE.DoubleSide,
      })
    );
    surfaceMesh.rotation.x = -Math.PI / 2;
    worldGroup.add(surfaceMesh);

    const wireMesh = new THREE.Mesh(
      surfaceGeo,
      new THREE.MeshBasicMaterial({
        color: palette.wire,
        wireframe: true,
        transparent: true,
        opacity: 0.13,
      })
    );
    wireMesh.rotation.x = -Math.PI / 2;
    wireMesh.position.y = 0.025;
    worldGroup.add(wireMesh);

    // Real SKU Orbs + Laser Drop-Pins + Floating Monospace Sprites + Orbital Rings
    const orbMeshes: THREE.Mesh[] = [];
    const orbNodes: Array<{
      anchor: (typeof anchors)[number];
      orb: THREE.Mesh;
      halo: THREE.Mesh;
      sprite: THREE.Sprite;
      pin: THREE.Line;
    }> = [];

    anchors.forEach((a) => {
      const accentHex = a.sku.z_score >= 0.5 ? '#2ebd85' : a.sku.z_score <= -0.8 ? '#e05252' : '#c9a96e';
      const orbGeo = new THREE.SphereGeometry(0.42, 20, 20);
      const orbMat = new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.5,
      });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.userData = { sku: a.sku };
      worldGroup.add(orb);
      orbMeshes.push(orb);

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.58, 0.66, 32),
        new THREE.MeshBasicMaterial({ color: accentHex, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
      );
      halo.rotation.x = Math.PI / 2;
      worldGroup.add(halo);

      const sprite = makeTextSprite(a.sku.sku_id, accentHex);
      worldGroup.add(sprite);

      const pinGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(a.x, -4.2, a.z),
        new THREE.Vector3(a.x, 1.5, a.z),
      ]);
      const pin = new THREE.Line(
        pinGeo,
        new THREE.LineBasicMaterial({ color: accentHex, transparent: true, opacity: 0.45 })
      );
      worldGroup.add(pin);

      orbNodes.push({ anchor: a, orb, halo, sprite, pin });
    });

    // Pointer Drag-to-Rotate + Wheel Zoom + Raycaster SKU Hover
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    const raycaster = new THREE.Raycaster();
    const mouseNdc = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        prevX = e.clientX;
        prevY = e.clientY;
        camTheta -= dx * 0.007;
        camPhi = Math.max(0.35, Math.min(1.42, camPhi - dy * 0.006));
        updateCameraPos();
      }

      raycaster.setFromCamera(mouseNdc, camera);
      const hits = raycaster.intersectObjects(orbMeshes, false);
      if (hits.length > 0) {
        const sku = hits[0].object.userData?.sku as TopographicSkuPoint;
        setHoveredSku(sku || null);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredSku(null);
        renderer.domElement.style.cursor = isDragging ? 'grabbing' : 'grab';
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camRadius = Math.max(18, Math.min(52, camRadius + e.deltaY * 0.02));
      updateCameraPos();
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 780;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    let simTime = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (waveActiveRef.current) {
        simTime += 0.018;
        updateSurface(simTime);
      }
      if (autoRotateRef.current && !isDragging) {
        camTheta += 0.0025;
        updateCameraPos();
      }
      sweepMesh.rotation.z -= 0.012;

      orbNodes.forEach(({ anchor, orb, halo, sprite, pin }, idx) => {
        const surfY = evalHeightAt(anchor.x, -anchor.z, simTime);
        const orbY = surfY + 1.05 + 0.12 * Math.sin(simTime * 2 + idx);
        orb.position.set(anchor.x, orbY, anchor.z);
        halo.position.set(anchor.x, orbY, anchor.z);
        halo.rotation.z = simTime * 1.2 + idx;
        sprite.position.set(anchor.x, orbY + 0.95, anchor.z);
        const pinPos = pin.geometry.attributes.position;
        pinPos.setXYZ(0, anchor.x, -4.2, anchor.z);
        pinPos.setXYZ(1, anchor.x, orbY, anchor.z);
        pinPos.needsUpdate = true;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      surfaceGeo.dispose();
      renderer.dispose();
    };
  }, [items, theme]);

  const activeTheme = STUDIO_THEMES[theme];

  return (
    <div className="obsidian-glass rounded-2xl p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#C9A96E]">
            3D VOLATILITY & STATISTICAL ARBITRAGE TOPOGRAPHY • 64×64 GAUSSIAN MESH
          </div>
          <h3 className="text-base font-bold text-white mt-0.5">
            Bề Mặt Tôpô Định Lượng 3D Sống Động — Bản Đồ Nhiệt Cao Độ (Animated Topographic 3D Quant Surface)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Địa hình sóng Gaussian động 64×64 dựng trực tiếp từ tọa độ SKU thật (Trục X: Momentum • Trục Z: Realized Volatility σ • Độ cao Y: Z-Score). Kéo chuột xoay 360°, cuộn để thu phóng, rê chuột vào tâm SKU để đọc chỉ số.
          </p>
        </div>

        {/* Studio Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(STUDIO_THEMES) as StudioThemeKey[]).map((k) => (
            <button
              key={k}
              onClick={() => setTheme(k)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-all ${
                theme === k
                  ? 'exec-pill-active'
                  : 'bg-slate-900/70 border-slate-700/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              {STUDIO_THEMES[k].label}
            </button>
          ))}
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-900/80 border border-slate-700 text-slate-200 hover:border-[#C9A96E]/50"
          >
            {autoRotate ? '⏸ Dừng xoay' : '▶ Tự xoay'}
          </button>
          <button
            onClick={() => setWaveActive(!waveActive)}
            className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-900/80 border border-slate-700 text-slate-200 hover:border-[#C9A96E]/50"
          >
            {waveActive ? '≈ Sóng động' : '— Mặt tĩnh'}
          </button>
        </div>
      </div>

      {/* 3D Viewport Box */}
      <div
        className="relative w-full h-[430px] rounded-xl overflow-hidden border border-white/10"
        style={{ background: activeTheme.bg }}
      >
        <div ref={mountRef} className="w-full h-full" />

        {/* Live Raycaster Hover Readout */}
        <div className="pointer-events-none absolute top-3 left-3 px-3.5 py-2 rounded-xl bg-[#0c0f14]/90 border border-white/10 text-xs font-mono max-w-md">
          {hoveredSku ? (
            <div className="space-y-0.5">
              <div className="text-[#C9A96E] font-bold">
                {hoveredSku.sku_id} • <span className="text-white font-sans">{hoveredSku.category}</span>
              </div>
              <div className="text-slate-200 tabular-nums">
                Giá: <b>{formatVnd(hoveredSku.sku_price)}</b> | Spread: <b>{hoveredSku.spread_vnd >= 0 ? '+' : ''}{formatVnd(hoveredSku.spread_vnd)}</b>
              </div>
              <div className="text-slate-300 tabular-nums">
                Độ cao Z: <b className="text-[#2EBD85]">{formatSigned(hoveredSku.z_score)}</b> | Vol σ: <b>{(hoveredSku.realized_vol * 100).toFixed(1)}%</b> | {hoveredSku.signal}
              </div>
            </div>
          ) : (
            <span className="text-slate-300">
              Rê chuột vào đỉnh cầu SKU để soi tọa độ định lượng • Kéo trái/phải xoay góc nhìn 360°
            </span>
          )}
        </div>

        {/* Topographic Elevation Colormap Legend */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#0c0f14]/88 border border-white/10 text-[11px] font-mono">
          <span className="text-slate-400 font-semibold">Thang cao độ Tôpô (Elevation Colormap):</span>
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-3 h-3 rounded-sm bg-[#162e52] border border-white/20 inline-block" /> Vực sâu (Z &lt; −1.0)
            </span>
            <span className="flex items-center gap-1.5 text-[#2EBD85]">
              <span className="w-3 h-3 rounded-sm bg-[#2ebd85] inline-block" /> Đồng bằng (−0.5 ≤ Z ≤ 0.5)
            </span>
            <span className="flex items-center gap-1.5 text-[#C9A96E]">
              <span className="w-3 h-3 rounded-sm bg-[#c9a96e] inline-block" /> Cao nguyên (0.5 &lt; Z ≤ 2.0)
            </span>
            <span className="flex items-center gap-1.5 text-[#E05252]">
              <span className="w-3 h-3 rounded-sm bg-[#e05252] inline-block" /> Đỉnh rủi ro / Biên lệch (Z &gt; 2.0)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
