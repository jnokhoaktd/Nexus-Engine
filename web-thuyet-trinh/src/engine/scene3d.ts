import * as THREE from 'three';
import gsap from 'gsap';

export interface CameraTarget {
  x: number;
  y: number;
  z: number;
  rotY: number;
  rotX: number;
  latticeScale: number;
  latticeOpacity: number;
}

const SLIDE_CAMERA_PRESETS: CameraTarget[] = [
  // Slide 01: Prominent Nexus Core Lattice & Orbital Satellites
  { x: 2.2, y: 0.4, z: 7.4, rotY: 0.25, rotX: 0.12, latticeScale: 1.12, latticeOpacity: 0.85 },
  // Slide 02: Subtle framing to the right
  { x: -3.2, y: 1.4, z: 10.5, rotY: 0.75, rotX: -0.15, latticeScale: 0.85, latticeOpacity: 0.35 },
  // Slide 03: Top-down structural grid perspective
  { x: 0.0, y: 2.6, z: 11.2, rotY: 1.35, rotX: 0.22, latticeScale: 0.9, latticeOpacity: 0.32 },
  // Slide 04: Dual-stream architectural view
  { x: 3.4, y: -1.1, z: 10.8, rotY: 2.1, rotX: -0.1, latticeScale: 0.88, latticeOpacity: 0.32 },
  // Slide 05: Quantitative volatility angle
  { x: -2.8, y: -1.5, z: 10.2, rotY: 2.8, rotX: 0.28, latticeScale: 0.92, latticeOpacity: 0.34 },
  // Slide 06: Quadrant cluster view
  { x: 2.9, y: 1.6, z: 10.4, rotY: 3.5, rotX: -0.22, latticeScale: 0.9, latticeOpacity: 0.34 },
  // Slide 07: Statistical validation symmetry
  { x: -1.6, y: 2.2, z: 11.0, rotY: 4.1, rotX: 0.16, latticeScale: 0.85, latticeOpacity: 0.3 },
  // Slide 08: Roadmap horizon view
  { x: 2.0, y: -0.8, z: 10.2, rotY: 4.9, rotX: 0.08, latticeScale: 0.95, latticeOpacity: 0.36 },
];

export class NexusScene3D {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private latticeGroup: THREE.Group;
  private outerWireMaterial: THREE.LineBasicMaterial;
  private innerWireMaterial: THREE.LineBasicMaterial;
  private satelliteMaterial: THREE.MeshBasicMaterial;
  private gridHelper: THREE.GridHelper;
  private satellites: { mesh: THREE.Mesh; radius: number; speed: number; phase: number; tilt: number }[] = [];
  private mouseX = 0;
  private mouseY = 0;
  private animId = 0;
  private baseRotY = 0.25;
  private baseRotX = 0.12;
  private clock = new THREE.Clock();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(2.2, 0.4, 7.4);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.latticeGroup = new THREE.Group();
    this.latticeGroup.position.set(2.2, 0.1, 0);
    this.scene.add(this.latticeGroup);

    // Outer icosahedral wireframe
    const icoGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const icoEdges = new THREE.EdgesGeometry(icoGeo);
    this.outerWireMaterial = new THREE.LineBasicMaterial({
      color: 0x0f4c81,
      transparent: true,
      opacity: 0.48,
    });
    const outerWire = new THREE.LineSegments(icoEdges, this.outerWireMaterial);
    this.latticeGroup.add(outerWire);

    // Inner octahedral wireframe
    const octGeo = new THREE.OctahedronGeometry(0.95, 0);
    const octEdges = new THREE.EdgesGeometry(octGeo);
    this.innerWireMaterial = new THREE.LineBasicMaterial({
      color: 0x111318,
      transparent: true,
      opacity: 0.35,
    });
    const innerWire = new THREE.LineSegments(octEdges, this.innerWireMaterial);
    this.latticeGroup.add(innerWire);

    // Orbital ring
    const ringGeo = new THREE.RingGeometry(2.35, 2.365, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x0f4c81,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.38;
    ringMesh.rotation.y = Math.PI * 0.15;
    this.latticeGroup.add(ringMesh);

    // Data satellites orbiting the core
    this.satelliteMaterial = new THREE.MeshBasicMaterial({ color: 0xd9480f });
    const emeraldMat = new THREE.MeshBasicMaterial({ color: 0x059669 });
    const cobaltMat = new THREE.MeshBasicMaterial({ color: 0x0f4c81 });
    const nodeGeo = new THREE.SphereGeometry(0.065, 12, 12);

    const configs = [
      { radius: 2.35, speed: 0.55, phase: 0.0, tilt: 0.3, mat: this.satelliteMaterial },
      { radius: 2.35, speed: 0.55, phase: 2.1, tilt: 0.3, mat: emeraldMat },
      { radius: 2.35, speed: 0.55, phase: 4.2, tilt: 0.3, mat: cobaltMat },
      { radius: 2.0, speed: -0.4, phase: 1.0, tilt: -0.55, mat: cobaltMat },
      { radius: 2.65, speed: 0.32, phase: 3.3, tilt: 0.85, mat: emeraldMat },
    ];

    for (const cfg of configs) {
      const mesh = new THREE.Mesh(nodeGeo, cfg.mat);
      this.latticeGroup.add(mesh);
      this.satellites.push({
        mesh,
        radius: cfg.radius,
        speed: cfg.speed,
        phase: cfg.phase,
        tilt: cfg.tilt,
      });
    }

    // Spatial technical grid floor
    this.gridHelper = new THREE.GridHelper(32, 32, 0x0f4c81, 0x111318);
    this.gridHelper.position.y = -3.4;
    const gridMats = Array.isArray(this.gridHelper.material)
      ? this.gridHelper.material
      : [this.gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.09;
    });
    this.scene.add(this.gridHelper);

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove);

    this.animate();
  }

  public setTheme(theme: 'light' | 'dark'): void {
    if (theme === 'dark') {
      this.outerWireMaterial.color.setHex(0x4d8fd6);
      this.innerWireMaterial.color.setHex(0xf3f4f6);
    } else {
      this.outerWireMaterial.color.setHex(0x0f4c81);
      this.innerWireMaterial.color.setHex(0x111318);
    }
  }

  public transitionToSlide(index: number): void {
    const preset = SLIDE_CAMERA_PRESETS[index] ?? SLIDE_CAMERA_PRESETS[0];

    gsap.to(this.camera.position, {
      x: preset.x,
      y: preset.y,
      z: preset.z,
      duration: 1.1,
      ease: 'power3.out',
    });

    gsap.to(this.latticeGroup.scale, {
      x: preset.latticeScale,
      y: preset.latticeScale,
      z: preset.latticeScale,
      duration: 1.0,
      ease: 'power3.out',
    });

    gsap.to(this.outerWireMaterial, {
      opacity: preset.latticeOpacity * 0.65,
      duration: 0.9,
    });

    gsap.to(this.innerWireMaterial, {
      opacity: preset.latticeOpacity * 0.45,
      duration: 0.9,
    });

    // Reposition lattice cleanly for Cover vs Content slides
    gsap.to(this.latticeGroup.position, {
      x: index === 0 ? 2.1 : 3.2,
      y: index === 0 ? 0.1 : -0.4,
      duration: 1.0,
      ease: 'power3.out',
    });

    this.baseRotY = preset.rotY;
    this.baseRotX = preset.rotX;
  }

  private handlePointerMove = (ev: PointerEvent): void => {
    this.mouseX = (ev.clientX / window.innerWidth - 0.5) * 2;
    this.mouseY = (ev.clientY / window.innerHeight - 0.5) * 2;
  };

  private handleResize = (): void => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  private animate = (): void => {
    this.animId = requestAnimationFrame(this.animate);
    const t = this.clock.getElapsedTime();

    const targetY = this.baseRotY + t * 0.14 + this.mouseX * 0.25;
    const targetX = this.baseRotX + Math.sin(t * 0.35) * 0.08 - this.mouseY * 0.18;

    this.latticeGroup.rotation.y += (targetY - this.latticeGroup.rotation.y) * 0.06;
    this.latticeGroup.rotation.x += (targetX - this.latticeGroup.rotation.x) * 0.06;

    for (const sat of this.satellites) {
      const angle = sat.phase + t * sat.speed;
      sat.mesh.position.x = Math.cos(angle) * sat.radius;
      sat.mesh.position.z = Math.sin(angle) * sat.radius;
      sat.mesh.position.y = Math.sin(angle) * sat.radius * Math.sin(sat.tilt);
    }

    this.camera.lookAt(0.4, 0, 0);
    this.renderer.render(this.scene, this.camera);
  };

  public destroy(): void {
    cancelAnimationFrame(this.animId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.dispose();
  }
}
