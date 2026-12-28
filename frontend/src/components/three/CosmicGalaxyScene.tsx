import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useNexusStore } from '../../store/useNexusStore';
import type { CustomerCLVMetric, GalaxyFilterLayer, SKUQuantMetric, WorkspaceId } from '../../types/nexus';

// -----------------------------------------------------------------------------
// 1. ARCHITECTURAL GRAPHITE & WARM PLATINUM HORIZON SHADER (ZERO NEON/PURPLE!)
// -----------------------------------------------------------------------------
const HORIZON_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HORIZON_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.2;
    float t = uTime * 0.02;

    float f = fbm(uv * 1.3 + vec2(t, -t * 0.5));
    float radial = smoothstep(1.85, 0.0, length(uv * vec2(0.8, 1.1)));

    // Deep Matte Architectural Graphite Base (Never neon, never flat #000)
    vec3 graphiteBase = vec3(0.042, 0.048, 0.062);
    vec3 col = mix(graphiteBase, uColorA, clamp(f * 0.75, 0.0, 1.0));
    col = mix(col, uColorB, clamp(f * radial * 0.55, 0.0, 1.0));
    col += uColorC * pow(clamp(f * radial, 0.0, 1.0), 3.0) * 0.28;

    col *= (0.72 + 0.28 * uIntensity);
    gl_FragColor = vec4(col, 1.0);
  }
`;

// Restrained Executive Palettes: Brushed Slate, Warm Champagne Brass, Muted Jade, Charcoal Steel
const WORKSPACE_PALETTES: Record<WorkspaceId, [string, string, string]> = {
  margin: ['#11161f', '#1c2430', '#c9a96e'],
  galaxy: ['#10141c', '#1b222c', '#94a3b8'],
  risk: ['#141318', '#241b1d', '#d49b4b'],
  orbit: ['#0f1618', '#172624', '#2ebd85'],
  hybrid: ['#10151d', '#1a2330', '#c9a96e'],
};

function ArchitecturalHorizonBackdrop() {
  const workspace = useNexusStore((s) => s.workspace);
  const intensity = useNexusStore((s) => s.galaxyIntensity);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uColorA: { value: new THREE.Color('#11161f') },
      uColorB: { value: new THREE.Color('#1c2430') },
      uColorC: { value: new THREE.Color('#c9a96e') },
    }),
    []
  );

  const targetA = useMemo(() => new THREE.Color(), []);
  const targetB = useMemo(() => new THREE.Color(), []);
  const targetC = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    if (!matRef.current) return;
    const [cA, cB, cC] = WORKSPACE_PALETTES[workspace];
    targetA.set(cA);
    targetB.set(cB);
    targetC.set(cC);
    matRef.current.uniforms.uTime.value += delta;
    matRef.current.uniforms.uIntensity.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uIntensity.value,
      intensity,
      Math.min(1, delta * 3.0)
    );
    matRef.current.uniforms.uColorA.value.lerp(targetA, Math.min(1, delta * 2.0));
    matRef.current.uniforms.uColorB.value.lerp(targetB, Math.min(1, delta * 2.0));
    matRef.current.uniforms.uColorC.value.lerp(targetC, Math.min(1, delta * 2.0));
  });

  return (
    <mesh position={[0, -6, -26]} scale={[145, 115, 1]}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={HORIZON_VERT}
        fragmentShader={HORIZON_FRAG}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

// -----------------------------------------------------------------------------
// 2. PINPOINT PLATINUM & CHAMPAGNE DATA DUST (REFINED, SUBTLE, NON-NEON)
// -----------------------------------------------------------------------------
const STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uIntensity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float twinkle = 0.65 + 0.35 * sin(uTime * (0.7 + mod(aPhase, 1.4)) + aPhase * 6.2831);
    vColor = aColor;
    vAlpha = twinkle * (0.22 + 0.28 * uIntensity);
    gl_PointSize = aSize * (165.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.4);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

function PlatinumDustField({ count = 2200 }: { count?: number }) {
  const intensity = useNexusStore((s) => s.galaxyIntensity);
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { geometry, uniforms } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#e5e7eb'),
      new THREE.Color('#cbd5e1'),
      new THREE.Color('#c9a96e'),
      new THREE.Color('#94a3b8'),
    ];

    let seed = 90210;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const r = 11 + rand() * 26;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.4;
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.85;
      positions[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) * 0.9 + 1.5;

      sizes[i] = 0.5 + Math.pow(rand(), 3.0) * 1.6;
      phases[i] = rand() * 10.0;

      const c = palette[Math.floor(rand() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    return {
      geometry: geo,
      uniforms: { uTime: { value: 0 }, uIntensity: { value: 1.0 } },
    };
  }, [count]);

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += delta;
      matRef.current.uniforms.uIntensity.value = intensity;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.006;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        ref={matRef}
        vertexShader={STAR_VERT}
        fragmentShader={STAR_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

// -----------------------------------------------------------------------------
// 3. WORKSPACE 1: ARCHITECTURAL 3D MARGIN TERRAIN (BRASS, JADE & VERMILION)
// -----------------------------------------------------------------------------
function MarginTerrain3D({ skus }: { skus: SKUQuantMetric[] }) {
  const groupRef = useRef<THREE.Group>(null);

  const { gridGeo, pillars } = useMemo(() => {
    const cols = 7;
    const rows = 7;
    const geo = new THREE.PlaneGeometry(13.5, 9.5, cols - 1, rows - 1);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const colorPos = new THREE.Color('#2ebd85');
    const colorMid = new THREE.Color('#c9a96e');
    const colorNeg = new THREE.Color('#e05252');

    const pillarData: Array<{ x: number; z: number; h: number; neg: boolean; skuId: string }> = [];

    for (let i = 0; i < pos.count; i++) {
      const sku = skus[i % Math.max(skus.length, 1)];
      const marginPct = sku ? sku.cm_margin_pct : 12;
      const height = THREE.MathUtils.clamp(marginPct / 12.5, -2.0, 2.5);
      pos.setZ(i, height);

      const c = marginPct < 0 ? colorNeg : marginPct < 12 ? colorMid : colorPos;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      if (sku && i < skus.length) {
        pillarData.push({
          x: pos.getX(i),
          z: -pos.getY(i),
          h: height,
          neg: sku.is_losing_money,
          skuId: sku.sku_id,
        });
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return { gridGeo: geo, pillars: pillarData };
  }, [skus]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.8, -1.2]}>
      <mesh geometry={gridGeo} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial vertexColors transparent opacity={0.28} roughness={0.45} metalness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={gridGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <meshBasicMaterial vertexColors wireframe transparent opacity={0.55} />
      </mesh>
      <gridHelper args={[16, 16, '#334155', '#1e293b']} position={[0, -1.8, 0]} />
      {pillars
        .filter((p) => p.neg)
        .slice(0, 12)
        .map((p) => (
          <mesh key={p.skuId} position={[p.x, p.h * 0.5, p.z]}>
            <cylinderGeometry args={[0.08, 0.16, Math.max(0.5, Math.abs(p.h) + 0.4), 12]} />
            <meshStandardMaterial color="#e05252" emissive="#991b1b" emissiveIntensity={0.8} transparent opacity={0.85} />
          </mesh>
        ))}
    </group>
  );
}

// -----------------------------------------------------------------------------
// 4. WORKSPACE 2: ARCHITECTURAL 3D SKU CONSTELLATION (BRUSHED BRASS RINGS)
// -----------------------------------------------------------------------------
function matchesGalaxyFilter(sku: SKUQuantMetric, filter: GalaxyFilterLayer): boolean {
  if (filter === 'all') return true;
  if (filter === 'losing') return sku.is_losing_money;
  if (filter === 'high_return') return sku.adjusted_return_rate >= 0.14;
  if (filter === 'complaint_spike') return (sku.delta_p.dong_goi || 0) >= 0.05 || (sku.delta_p.chat_lieu || 0) >= 0.05;
  if (filter === 'high_margin') return sku.cm_margin_pct >= 18;
  return true;
}

function SkuGalaxy3D({ skus }: { skus: SKUQuantMetric[] }) {
  const groupRef = useRef<THREE.Group>(null);
  const filter = useNexusStore((s) => s.galaxyFilter);
  const selectedSkuId = useNexusStore((s) => s.selectedSkuId);
  const setSelectedSkuId = useNexusStore((s) => s.setSelectedSkuId);

  const categories = useMemo(() => Array.from(new Set(skus.map((s) => s.category))), [skus]);

  const starNodes = useMemo(() => {
    return skus.map((sku, idx) => {
      const catIdx = Math.max(0, categories.indexOf(sku.category));
      const baseRadius = 2.4 + catIdx * 1.65;
      const angle = (idx / Math.max(skus.length, 1)) * Math.PI * 6 + catIdx * 1.1;
      const r = baseRadius + THREE.MathUtils.clamp(-sku.z_price * 0.4, -0.65, 0.65);
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = THREE.MathUtils.clamp(sku.z_qual * 1.05, -2.0, 2.2);
      const size = THREE.MathUtils.clamp(0.13 + Math.log10(sku.daily_demand_hat + 5) * 0.09, 0.14, 0.30);

      const color = sku.is_losing_money
        ? '#e05252'
        : sku.z_score >= 0.5
        ? '#2ebd85'
        : sku.z_score <= -0.5
        ? '#d49b4b'
        : '#c9a96e';

      return { sku, x, y, z, size, color };
    });
  }, [skus, categories]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.2, -1.5]}>
      {categories.map((cat, idx) => (
        <mesh key={cat} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.38 + idx * 1.65, 2.41 + idx * 1.65, 96]} />
          <meshBasicMaterial color="#c9a96e" transparent opacity={0.22} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh>
        <icosahedronGeometry args={[0.45, 1]} />
        <meshStandardMaterial color="#c9a96e" emissive="#786137" emissiveIntensity={0.6} wireframe />
      </mesh>
      {starNodes.map(({ sku, x, y, z, size, color }) => {
        const active = matchesGalaxyFilter(sku, filter);
        const isSel = selectedSkuId === sku.sku_id;
        return (
          <mesh
            key={sku.sku_id}
            position={[x, y, z]}
            scale={isSel ? 1.5 : active ? 1.0 : 0.4}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedSkuId(sku.sku_id);
            }}
          >
            <sphereGeometry args={[size, 18, 18]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={isSel ? 1.1 : active ? 0.55 : 0.08}
              roughness={0.3}
              metalness={0.35}
              transparent
              opacity={active ? 0.92 : 0.18}
            />
          </mesh>
        );
      })}
    </group>
  );
}

// -----------------------------------------------------------------------------
// 5. WORKSPACE 3: ARCHITECTURAL 3D RISK COLUMNS (OCHRE & VERMILION)
// -----------------------------------------------------------------------------
function RiskPeaks3D({ skus }: { skus: SKUQuantMetric[] }) {
  const groupRef = useRef<THREE.Group>(null);
  const topRisk = useMemo(() => [...skus].sort((a, b) => b.rar_30d - a.rar_30d).slice(0, 16), [skus]);
  const maxRar = Math.max(...topRisk.map((s) => s.rar_30d), 1);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.14) * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[0, -1.8, -1.8]}>
      <gridHelper args={[15, 18, '#475569', '#1e293b']} position={[0, 0, 0]} />
      {topRisk.map((sku, idx) => {
        const col = idx % 8;
        const row = Math.floor(idx / 8);
        const x = (col - 3.5) * 1.55;
        const z = (row - 0.5) * 2.4;
        const h = Math.max(0.45, (sku.rar_30d / maxRar) * 4.0);
        const isHigh = sku.adjusted_return_rate >= 0.2;
        const color = isHigh ? '#e05252' : '#c9a96e';
        return (
          <group key={sku.sku_id} position={[x, h / 2, z]}>
            <mesh>
              <boxGeometry args={[0.56, h, 0.56]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} transparent opacity={0.68} roughness={0.3} metalness={0.45} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// -----------------------------------------------------------------------------
// 6. WORKSPACE 4: 3D CUSTOMER ORBIT (INSTITUTIONAL JADE & CHAMPAGNE)
// -----------------------------------------------------------------------------
function CustomerOrbit3D({ customers }: { customers: CustomerCLVMetric[] }) {
  const groupRef = useRef<THREE.Group>(null);
  const sample = useMemo(() => [...customers].sort((a, b) => b.clv_extended - a.clv_extended).slice(0, 32), [customers]);
  const maxClv = Math.max(...sample.map((c) => Math.abs(c.clv_extended)), 1);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.06;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.3, -1.6]}>
      <mesh>
        <sphereGeometry args={[0.72, 28, 28]} />
        <meshStandardMaterial color="#c9a96e" emissive="#856a3b" emissiveIntensity={0.65} roughness={0.25} metalness={0.6} />
      </mesh>
      {[2.2, 3.8, 5.4, 6.8].map((radius) => (
        <mesh key={radius} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius - 0.02, radius + 0.02, 96]} />
          <meshBasicMaterial color="#94a3b8" transparent opacity={0.22} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {sample.map((c, idx) => {
        const orbitR = 1.9 + c.churn_risk * 5.0;
        const angle = (idx / Math.max(sample.length, 1)) * Math.PI * 2 + c.recency_days * 0.05;
        const x = Math.cos(angle) * orbitR;
        const z = Math.sin(angle) * orbitR;
        const y = ((idx % 5) - 2) * 0.3;
        const planetR = THREE.MathUtils.clamp(0.12 + (Math.max(0, c.clv_extended) / maxClv) * 0.28, 0.12, 0.40);
        const col = c.action_quadrant.startsWith('Giữ chân VIP')
          ? '#e05252'
          : c.churn_risk < 0.3
          ? '#2ebd85'
          : '#c9a96e';

        return (
          <mesh key={c.customer_hash} position={[x, y, z]}>
            <sphereGeometry args={[planetR, 16, 16]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.45} roughness={0.35} metalness={0.4} />
          </mesh>
        );
      })}
    </group>
  );
}

// -----------------------------------------------------------------------------
// 7. WORKSPACE 5: HYBRID ARCHITECTURAL NEXUS
// -----------------------------------------------------------------------------
function HybridConstellation3D() {
  const groupRef = useRef<THREE.Group>(null);
  const nodes: Array<[number, number, number, string]> = [
    [0, 0, 0, '#c9a96e'],
    [-3.2, 1.0, -0.8, '#e5e7eb'],
    [3.2, 1.0, -0.8, '#cbd5e1'],
    [-2.6, -1.3, 0.8, '#94a3b8'],
    [2.6, -1.3, 0.8, '#2ebd85'],
  ];

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -1.5]}>
      {nodes.map(([x, y, z, col], i) => (
        <mesh key={i} position={[x, y, z]}>
          <octahedronGeometry args={[i === 0 ? 0.68 : 0.36, 0]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.4} wireframe={i === 0} metalness={0.6} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

const CAMERA_PRESETS: Record<WorkspaceId, [number, number, number]> = {
  margin: [0, 4.4, 10.6],
  galaxy: [0, 3.6, 11.4],
  risk: [0.6, 4.1, 11.2],
  orbit: [0, 5.2, 10.8],
  hybrid: [0, 1.4, 9.6],
};

function CameraRig() {
  const workspace = useNexusStore((s) => s.workspace);
  const viewMode = useNexusStore((s) => s.viewMode);
  const { camera, pointer } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const [bx, by, bz] = CAMERA_PRESETS[workspace];
    const modeShiftZ = viewMode === 'mathlab' ? 1.8 : 0.0;
    targetPos.set(bx + pointer.x * 0.75, by + pointer.y * 0.45, bz + modeShiftZ);
    camera.position.lerp(targetPos, Math.min(1, delta * 2.2));
    camera.lookAt(0, -0.35, -1.5);
  });

  return null;
}

export const CosmicGalaxyScene: React.FC = () => {
  const workspace = useNexusStore((s) => s.workspace);
  const overview = useNexusStore((s) => s.overview);
  const intensity = useNexusStore((s) => s.galaxyIntensity);

  const skus = overview?.skus || [];
  const customers = overview?.customers || [];

  return (
    <div className="fixed inset-0 z-0 pointer-events-auto">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 4.4, 10.6], fov: 46, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      >
        <color attach="background" args={['#0a0c10']} />
        <ambientLight intensity={0.65} />
        <directionalLight position={[10, 14, 8]} intensity={1.35} color="#f5f0e6" />
        <pointLight position={[-9, -4, 6]} intensity={0.75} color="#94a3b8" />

        <ArchitecturalHorizonBackdrop />
        <PlatinumDustField count={2200} />
        <CameraRig />

        {workspace === 'margin' && skus.length > 0 && <MarginTerrain3D skus={skus} />}
        {workspace === 'galaxy' && skus.length > 0 && <SkuGalaxy3D skus={skus} />}
        {workspace === 'risk' && skus.length > 0 && <RiskPeaks3D skus={skus} />}
        {workspace === 'orbit' && customers.length > 0 && <CustomerOrbit3D customers={customers} />}
        {workspace === 'hybrid' && <HybridConstellation3D />}

        <EffectComposer multisampling={0}>
          <Bloom luminanceThreshold={0.68} mipmapBlur intensity={0.18 * intensity} radius={0.45} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};
