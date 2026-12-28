import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useNexusStore } from '../../store/useNexusStore';
import type { CustomerCLVMetric, GalaxyFilterLayer, SKUQuantMetric, WorkspaceId } from '../../types/nexus';

// -----------------------------------------------------------------------------
// 1. CUSTOM GLSL VOLUMETRIC FBM DEEP-SPACE NEBULA BACKDROP (NEVER FLAT #000!)
// -----------------------------------------------------------------------------
const NEBULA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NEBULA_FRAG = /* glsl */ `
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
    for (int i = 0; i < 5; i++) {
      v += amp * noise(p);
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.6;
    float t = uTime * 0.045;

    vec2 q = vec2(
      fbm(uv + vec2(0.0, 0.0) + t),
      fbm(uv + vec2(5.2, 1.3) - t * 0.7)
    );
    vec2 r = vec2(
      fbm(uv + 3.4 * q + vec2(1.7, 9.2) + 0.12 * t),
      fbm(uv + 3.2 * q + vec2(8.3, 2.8) - 0.10 * t)
    );

    float f = fbm(uv + 2.4 * r);
    float radial = smoothstep(1.95, 0.08, length(uv * vec2(0.75, 1.05)));

    // Deep cosmic obsidian base (NEVER pure #000 black)
    vec3 baseSpace = vec3(0.025, 0.042, 0.095);
    vec3 col = mix(baseSpace, uColorA, clamp(f * 1.15, 0.0, 1.0));
    col = mix(col, uColorB, clamp(length(q) * 0.82 * radial, 0.0, 1.0));
    col += uColorC * pow(clamp(f * radial * 1.28, 0.0, 1.0), 2.5) * 0.95;

    // Subtle cosmic dust glow band
    float band = exp(-pow((uv.y - 0.15 * sin(uv.x * 1.6 + t * 2.0)) * 1.8, 2.0));
    col += (uColorB * 0.25 + uColorC * 0.18) * band * f;

    col *= (0.55 + 0.55 * uIntensity);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const WORKSPACE_PALETTES: Record<WorkspaceId, [string, string, string]> = {
  margin: ['#0d244d', '#1d4ed8', '#38bdf8'],
  galaxy: ['#1b1447', '#4f46e5', '#a855f7'],
  risk: ['#2c1032', '#9f1239', '#fb7185'],
  orbit: ['#0b2d3c', '#0f766e', '#34d399'],
  hybrid: ['#0e2444', '#0369a1', '#22d3ee'],
};

function VolumetricNebulaBackdrop() {
  const workspace = useNexusStore((s) => s.workspace);
  const intensity = useNexusStore((s) => s.galaxyIntensity);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1.15 },
      uColorA: { value: new THREE.Color('#0d244d') },
      uColorB: { value: new THREE.Color('#1d4ed8') },
      uColorC: { value: new THREE.Color('#38bdf8') },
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
      Math.min(1, delta * 3.5)
    );
    matRef.current.uniforms.uColorA.value.lerp(targetA, Math.min(1, delta * 2.2));
    matRef.current.uniforms.uColorB.value.lerp(targetB, Math.min(1, delta * 2.2));
    matRef.current.uniforms.uColorC.value.lerp(targetC, Math.min(1, delta * 2.2));
  });

  return (
    <mesh position={[0, -6, -26]} scale={[140, 110, 1]}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={NEBULA_VERT}
        fragmentShader={NEBULA_FRAG}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

// -----------------------------------------------------------------------------
// 2. 3,600+ TWINKLING INSTANCED STARS (SINGLE DRAW CALL, 60 FPS ON iGPU)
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
    float twinkle = 0.55 + 0.45 * sin(uTime * (1.2 + mod(aPhase, 2.2)) + aPhase * 6.2831);
    vColor = aColor;
    vAlpha = twinkle * (0.45 + 0.55 * uIntensity);
    gl_PointSize = aSize * (210.0 / max(-mvPos.z, 1.0)) * (0.75 + 0.25 * twinkle);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(vColor * (1.0 + glow * 0.6), glow * vAlpha);
  }
`;

function TwinklingStarfield({ count = 3600 }: { count?: number }) {
  const intensity = useNexusStore((s) => s.galaxyIntensity);
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { geometry, uniforms } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#e0f2fe'),
      new THREE.Color('#7dd3fc'),
      new THREE.Color('#c4b5fd'),
      new THREE.Color('#fef3c7'),
      new THREE.Color('#a5f3fc'),
    ];

    // Deterministic LCG so starfield is crisp and reproducible
    let seed = 133742;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const r = 10 + rand() * 26;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.35;
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.85;
      positions[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) * 0.85 + 2.0;

      sizes[i] = 0.65 + Math.pow(rand(), 2.6) * 2.4;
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
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 1.15 },
      },
    };
  }, [count]);

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += delta;
      matRef.current.uniforms.uIntensity.value = intensity;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.012;
      pointsRef.current.rotation.x += delta * 0.004;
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
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// -----------------------------------------------------------------------------
// 3. WORKSPACE 1: 3D MARGIN TERRAIN (CM_i + FEE-SHOCK, CORAL-RED PULSE < 0)
// -----------------------------------------------------------------------------
function MarginTerrain3D({ skus }: { skus: SKUQuantMetric[] }) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const hoveredSymbol = useNexusStore((s) => s.hoveredSymbol);

  const { gridGeo, pillars } = useMemo(() => {
    const cols = 6;
    const rows = 6;
    const geo = new THREE.PlaneGeometry(13.5, 9.5, cols - 1, rows - 1);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const colorPos = new THREE.Color('#34d399');
    const colorMid = new THREE.Color('#38bdf8');
    const colorNeg = new THREE.Color('#fb7185');

    const pillarData: Array<{ x: number; z: number; h: number; neg: boolean; flipped: boolean; skuId: string }> = [];

    for (let i = 0; i < pos.count; i++) {
      const sku = skus[i % Math.max(skus.length, 1)];
      const marginPct = sku ? sku.cm_margin_pct : 12;
      const height = THREE.MathUtils.clamp(marginPct / 11.5, -2.1, 2.8);
      pos.setZ(i, height);

      const c = marginPct < 0 ? colorNeg : marginPct < 10 ? colorMid : colorPos;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      if (sku) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        pillarData.push({
          x: vx,
          z: -vy,
          h: height,
          neg: sku.is_losing_money,
          flipped: sku.flipped_negative_under_shock,
          skuId: sku.sku_id,
        });
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return { gridGeo: geo, pillars: pillarData };
  }, [skus]);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.18) * 0.16;
    }
    if (pulseMatRef.current) {
      const pulse = 1.15 + 0.85 * Math.sin(state.clock.elapsedTime * 4.5);
      pulseMatRef.current.emissiveIntensity = pulse;
    }
    void delta;
  });

  const highlightMargin = hoveredSymbol === 'CM_i' || hoveredSymbol === 'C_fee' || hoveredSymbol === 'P_i';

  return (
    <group ref={groupRef} position={[0, -0.7, -1.2]}>
      {/* Translucent elevation mesh */}
      <mesh geometry={gridGeo} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial
          vertexColors
          transparent
          opacity={highlightMargin ? 0.56 : 0.36}
          roughness={0.35}
          metalness={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Crisp wireframe contour */}
      <mesh geometry={gridGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <meshBasicMaterial vertexColors wireframe transparent opacity={0.82} />
      </mesh>
      {/* Zero-margin break-even reference plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[14.2, 10.2]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.07} wireframe />
      </mesh>
      {/* Coral-red pulsing warning beacons for CM_i < 0 SKUs */}
      {pillars
        .filter((p) => p.neg)
        .map((p) => (
          <group key={p.skuId} position={[p.x, p.h * 0.5, p.z]}>
            <mesh>
              <cylinderGeometry args={[0.12, 0.24, Math.max(0.65, Math.abs(p.h) + 0.55), 12]} />
              <meshStandardMaterial
                ref={pulseMatRef}
                color="#fb7185"
                emissive="#f43f5e"
                emissiveIntensity={1.6}
                transparent
                opacity={0.9}
              />
            </mesh>
            <mesh position={[0, 0.75, 0]}>
              <octahedronGeometry args={[p.flipped ? 0.26 : 0.18, 0]} />
              <meshStandardMaterial color="#fda4af" emissive="#fb7185" emissiveIntensity={2.0} />
            </mesh>
          </group>
        ))}
    </group>
  );
}

// -----------------------------------------------------------------------------
// 4. WORKSPACE 2: 3D SKU GALAXY (Z_{i,t} BY CATEGORY + TOGGLEABLE LAYERS)
// -----------------------------------------------------------------------------
function matchesGalaxyFilter(sku: SKUQuantMetric, filter: GalaxyFilterLayer): boolean {
  if (filter === 'all') return true;
  if (filter === 'losing') return sku.is_losing_money;
  if (filter === 'high_return') return sku.adjusted_return_rate >= 0.14;
  if (filter === 'complaint_spike') {
    return (sku.delta_p.dong_goi || 0) >= 0.05 || (sku.delta_p.chat_lieu || 0) >= 0.05;
  }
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
      const baseRadius = 2.6 + catIdx * 1.95;
      const angle = (idx / Math.max(skus.length, 1)) * Math.PI * 6 + catIdx * 1.1;
      const radialOffset = THREE.MathUtils.clamp(-sku.z_price * 0.45, -0.75, 0.75);
      const r = baseRadius + radialOffset;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = THREE.MathUtils.clamp(sku.z_qual * 1.15, -2.2, 2.4);
      const size = THREE.MathUtils.clamp(0.14 + Math.log10(sku.daily_demand_hat + 5) * 0.11, 0.16, 0.36);

      const color = sku.is_losing_money
        ? '#fb7185'
        : sku.z_score >= 0.6
        ? '#34d399'
        : sku.z_score <= -0.6
        ? '#fbbf24'
        : '#38bdf8';

      return { sku, x, y, z, size, color };
    });
  }, [skus, categories]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.09;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.2, -1.5]}>
      {/* Category orbital rings */}
      {categories.map((cat, idx) => (
        <mesh key={cat} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.58 + idx * 1.95, 2.62 + idx * 1.95, 96]} />
          <meshBasicMaterial
            color={['#38bdf8', '#a855f7', '#34d399'][idx % 3]}
            transparent
            opacity={0.32}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      {/* Central Z=0 reference core */}
      <mesh>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#818cf8" emissive="#6366f1" emissiveIntensity={1.3} wireframe />
      </mesh>
      {/* Orbiting SKU stars */}
      {starNodes.map(({ sku, x, y, z, size, color }) => {
        const active = matchesGalaxyFilter(sku, filter);
        const isSel = selectedSkuId === sku.sku_id;
        return (
          <mesh
            key={sku.sku_id}
            position={[x, y, z]}
            scale={isSel ? 1.55 : active ? 1.0 : 0.45}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedSkuId(sku.sku_id);
            }}
          >
            <sphereGeometry args={[size, 16, 16]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={isSel ? 2.4 : active ? 1.35 : 0.15}
              transparent
              opacity={active ? 0.95 : 0.22}
            />
          </mesh>
        );
      })}
    </group>
  );
}

// -----------------------------------------------------------------------------
// 5. WORKSPACE 3: 3D RISK PEAKS (RaR) & MONTE CARLO FAN RIBBONS
// -----------------------------------------------------------------------------
function RiskPeaks3D({ skus }: { skus: SKUQuantMetric[] }) {
  const groupRef = useRef<THREE.Group>(null);
  const topRisk = useMemo(
    () => [...skus].sort((a, b) => b.rar_30d - a.rar_30d).slice(0, 16),
    [skus]
  );
  const maxRar = Math.max(...topRisk.map((s) => s.rar_30d), 1);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.14;
    }
  });

  return (
    <group ref={groupRef} position={[0, -1.8, -1.8]}>
      <gridHelper args={[15, 18, '#fb7185', '#1e293b']} position={[0, 0, 0]} />
      {topRisk.map((sku, idx) => {
        const col = idx % 8;
        const row = Math.floor(idx / 8);
        const x = (col - 3.5) * 1.55;
        const z = (row - 0.5) * 2.4;
        const h = Math.max(0.45, (sku.rar_30d / maxRar) * 4.4);
        const isHigh = sku.adjusted_return_rate >= 0.15;
        const color = isHigh ? '#fb7185' : '#f59e0b';
        return (
          <group key={sku.sku_id} position={[x, h / 2, z]}>
            <mesh>
              <coneGeometry args={[0.48, h, 6]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={isHigh ? 1.45 : 0.95}
                transparent
                opacity={0.78}
                roughness={0.25}
              />
            </mesh>
            <mesh>
              <coneGeometry args={[0.50, h + 0.04, 6]} />
              <meshBasicMaterial color="#fda4af" wireframe transparent opacity={0.35} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// -----------------------------------------------------------------------------
// 6. WORKSPACE 4: 3D CUSTOMER ORBIT (CLV-RaR SOLAR SYSTEM)
// -----------------------------------------------------------------------------
function CustomerOrbit3D({ customers }: { customers: CustomerCLVMetric[] }) {
  const groupRef = useRef<THREE.Group>(null);
  const sample = useMemo(
    () => [...customers].sort((a, b) => b.clv_extended - a.clv_extended).slice(0, 32),
    [customers]
  );
  const maxClv = Math.max(...sample.map((c) => Math.abs(c.clv_extended)), 1);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.3, -1.6]}>
      {/* Central Luminous Retention Core */}
      <mesh>
        <sphereGeometry args={[0.85, 28, 28]} />
        <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={1.8} roughness={0.2} />
      </mesh>
      {[2.2, 3.8, 5.4, 6.8].map((radius, idx) => (
        <mesh key={radius} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius - 0.025, radius + 0.025, 96]} />
          <meshBasicMaterial
            color={['#34d399', '#38bdf8', '#fbbf24', '#fb7185'][idx]}
            transparent
            opacity={0.35}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      {sample.map((c, idx) => {
        const orbitR = 1.9 + c.churn_risk * 5.2;
        const angle = (idx / Math.max(sample.length, 1)) * Math.PI * 2 + c.recency_days * 0.05;
        const x = Math.cos(angle) * orbitR;
        const z = Math.sin(angle) * orbitR;
        const y = ((idx % 5) - 2) * 0.35;
        const planetR = THREE.MathUtils.clamp(0.14 + (Math.max(0, c.clv_extended) / maxClv) * 0.32, 0.14, 0.46);
        const col =
          c.clv_extended >= 600000 && c.churn_risk >= 0.35
            ? '#fb7185'
            : c.clv_extended >= 600000
            ? '#34d399'
            : c.churn_risk >= 0.35
            ? '#fbbf24'
            : '#38bdf8';

        return (
          <group key={c.customer_hash} position={[x, y, z]}>
            <mesh>
              <sphereGeometry args={[planetR, 16, 16]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.25} roughness={0.3} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// -----------------------------------------------------------------------------
// 7. WORKSPACE 5: HYBRID HUB CONSTELLATION
// -----------------------------------------------------------------------------
function HybridConstellation3D() {
  const groupRef = useRef<THREE.Group>(null);
  const nodes: Array<[number, number, number, string]> = [
    [0, 0, 0, '#38bdf8'],
    [-3.4, 1.1, -0.8, '#fb923c'],
    [3.4, 1.1, -0.8, '#f472b6'],
    [-2.8, -1.4, 0.8, '#60a5fa'],
    [2.8, -1.4, 0.8, '#34d399'],
    [0, 2.5, -1.2, '#a78bfa'],
  ];

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.18;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -1.5]}>
      {nodes.map(([x, y, z, col], i) => (
        <mesh key={i} position={[x, y, z]}>
          <octahedronGeometry args={[i === 0 ? 0.75 : 0.42, 1]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.5} wireframe={i === 0} />
        </mesh>
      ))}
    </group>
  );
}

// -----------------------------------------------------------------------------
// 8. CAMERA RIG (SMOOTH DRIFT ON TAB SWITCH + MOUSE PARALLAX)
// -----------------------------------------------------------------------------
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
    const modeShiftZ = viewMode === 'mathlab' ? 1.6 : 0.0;
    targetPos.set(bx + pointer.x * 1.15, by + pointer.y * 0.65, bz + modeShiftZ);
    camera.position.lerp(targetPos, Math.min(1, delta * 2.4));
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
        <color attach="background" args={['#050814']} />
        <ambientLight intensity={0.55} />
        <pointLight position={[8, 10, 8]} intensity={1.8} color="#7dd3fc" />
        <pointLight position={[-9, -4, 6]} intensity={1.2} color="#a78bfa" />

        <VolumetricNebulaBackdrop />
        <TwinklingStarfield count={3600} />
        <CameraRig />

        {workspace === 'margin' && skus.length > 0 && <MarginTerrain3D skus={skus} />}
        {workspace === 'galaxy' && skus.length > 0 && <SkuGalaxy3D skus={skus} />}
        {workspace === 'risk' && skus.length > 0 && <RiskPeaks3D skus={skus} />}
        {workspace === 'orbit' && customers.length > 0 && <CustomerOrbit3D customers={customers} />}
        {workspace === 'hybrid' && <HybridConstellation3D />}

        <EffectComposer multisampling={0}>
          <Bloom
            luminanceThreshold={0.42}
            mipmapBlur
            intensity={0.58 * intensity}
            radius={0.62}
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
};
