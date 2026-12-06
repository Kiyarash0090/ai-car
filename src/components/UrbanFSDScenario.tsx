import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  Camera,
  ChevronLeft,
  ChevronRight,
  Eye,
  Gauge,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  URBAN_ALGORITHM_STAGES,
  URBAN_SCENARIO_PRESETS,
  UrbanScenarioPreset,
} from '../data/evAiContent';
import { buildTeslaVehicle } from '../three/buildTeslaModel';
import {
  createConfiguredRenderer,
  createPacedRenderLoop,
  detectSoftwareGl,
  disposeObject3D,
  setupStudioEnvironment,
} from '../three/webglUtils';

type CameraPreset = 'chase' | 'bev' | 'voxel' | 'pov';

function createBuildingFacadeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#151e2b';
    ctx.fillRect(0, 0, 256, 512);
    const cols = 6;
    const rows = 14;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = ((r * 7 + c * 13) % 5) === 0;
        ctx.fillStyle = lit ? 'rgba(253, 224, 71, 0.32)' : 'rgba(56, 189, 248, 0.08)';
        ctx.fillRect(18 + c * 38, 18 + r * 34, 22, 18);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createRibbonMesh(color: number, opacity: number, pointCount: number): THREE.Mesh {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(pointCount * 2 * 3);
  const indices: number[] = [];
  for (let i = 0; i < pointCount - 1; i++) {
    const a = i * 2;
    const b = i * 2 + 1;
    const c = (i + 1) * 2;
    const d = (i + 1) * 2 + 1;
    indices.push(a, b, c, b, d, c);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}

function updateRibbonGeometry(mesh: THREE.Mesh, pts: THREE.Vector3[], halfWidth: number): void {
  const pos = mesh.geometry.attributes.position as THREE.BufferAttribute;
  const count = pts.length;
  for (let i = 0; i < count; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(count - 1, i + 1)];
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;
    pos.setXYZ(i * 2, pts[i].x + nx * halfWidth, pts[i].y, pts[i].z + nz * halfWidth);
    pos.setXYZ(i * 2 + 1, pts[i].x - nx * halfWidth, pts[i].y, pts[i].z - nz * halfWidth);
  }
  pos.needsUpdate = true;
}

function buildVelocityArrow(color: number): THREE.Group {
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8), mat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.5;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.35, 10), mat);
  head.rotation.x = Math.PI / 2;
  head.position.z = 1.15;
  grp.add(shaft, head);
  return grp;
}

function buildPedestrian(): {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
} {
  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.6 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.24), coatMat);
  torso.position.y = 1.12;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), skinMat);
  head.position.y = 1.56;
  head.castShadow = true;
  group.add(head);

  const legGeo = new THREE.BoxGeometry(0.14, 0.78, 0.16);
  legGeo.translate(0, -0.39, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.1, 0.82, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.1, 0.82, 0);
  group.add(leftLeg, rightLeg);

  const armGeo = new THREE.BoxGeometry(0.11, 0.52, 0.12);
  armGeo.translate(0, -0.24, 0);
  const leftArm = new THREE.Mesh(armGeo, coatMat);
  leftArm.position.set(-0.28, 1.35, 0);
  const rightArm = new THREE.Mesh(armGeo, coatMat);
  rightArm.position.set(0.28, 1.35, 0);
  group.add(leftArm, rightArm);

  return { group, leftLeg, rightLeg, leftArm, rightArm };
}

function buildDeliveryVan(): THREE.Group {
  const van = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.12 });
  const cabMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.2 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });

  const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.08, 2.08, 4.15), bodyMat);
  cargo.position.set(0, 1.32, -0.45);
  cargo.castShadow = true;
  van.add(cargo);

  const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 4.16), stripeMat);
  sideStripe.position.set(0, 1.05, -0.45);
  van.add(sideStripe);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.98, 1.48, 1.3), bodyMat);
  cab.position.set(0, 1.04, 2.1);
  cab.castShadow = true;
  van.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.68, 0.12), cabMat);
  windshield.position.set(0, 1.32, 2.74);
  van.add(windshield);

  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  [
    [-0.95, 0.36, 1.95],
    [0.95, 0.36, 1.95],
    [-0.95, 0.36, -1.65],
    [0.95, 0.36, -1.65],
  ].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(x, y, z);
    van.add(w);
  });

  return van;
}

function buildCyclist(): THREE.Group {
  const bike = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, metalness: 0.6, roughness: 0.3 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const riderMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.6 });

  const wheelGeo = new THREE.TorusGeometry(0.34, 0.04, 8, 22);
  wheelGeo.rotateY(Math.PI / 2);
  const fw = new THREE.Mesh(wheelGeo, wheelMat);
  fw.position.set(0, 0.36, 0.56);
  const rw = new THREE.Mesh(wheelGeo, wheelMat);
  rw.position.set(0, 0.36, -0.56);
  bike.add(fw, rw);

  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.15), frameMat);
  bar.position.set(0, 0.7, 0);
  bike.add(bar);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.55, 0.24), riderMat);
  torso.position.set(0, 1.15, -0.05);
  torso.rotation.x = 0.28;
  bike.add(torso);

  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  helmet.position.set(0, 1.54, 0.08);
  bike.add(helmet);

  return bike;
}

export default function UrbanFSDScenario() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [scenarioId, setScenarioId] = useState<UrbanScenarioPreset['id']>('pedestrian_occlusion');
  const [activeStageIdx, setActiveStageIdx] = useState(1); // start on Stage 2 (Occupancy & Blind Spot) for rich visuals
  const [showAllLayers, setShowAllLayers] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedScale, setSpeedScale] = useState<0.5 | 1>(1);
  const [progress, setProgress] = useState(0.18);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('chase');

  const [telemetry, setTelemetry] = useState({
    speedKmh: 42,
    decelMs2: 0.0,
    ttcSec: 4.5,
    steerDeg: 0.0,
    blindSpotRiskPct: 78,
    decisionState: 'اسکن نقطه کور پشت ون',
  });

  const scenario =
    URBAN_SCENARIO_PRESETS.find((s) => s.id === scenarioId) ?? URBAN_SCENARIO_PRESETS[0];
  const stage = URBAN_ALGORITHM_STAGES[activeStageIdx];

  const stateRef = useRef({
    scenarioId,
    activeStageIdx,
    showAllLayers,
    isPlaying,
    speedScale,
    progress,
    cameraPreset,
  });

  useEffect(() => {
    stateRef.current = {
      scenarioId,
      activeStageIdx,
      showAllLayers,
      isPlaying,
      speedScale,
      progress,
      cameraPreset,
    };
  }, [scenarioId, activeStageIdx, showAllLayers, isPlaying, speedScale, progress, cameraPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1017);
    scene.fog = new THREE.FogExp2(0x0b1017, 0.014);

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);
    const camera = new THREE.PerspectiveCamera(
      width / height < 1.15 ? 56 : 46,
      width / height,
      0.1,
      160
    );
    camera.position.set(5.5, 4.2, -13);

    const renderer = createConfiguredRenderer(container, isSoftwareGl);
    const envTexture = setupStudioEnvironment(renderer, scene);

    const hemiLight = new THREE.HemisphereLight(0xcbd5e1, 0x0f172a, 0.78);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.8);
    sunLight.position.set(16, 28, 12);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.left = -26;
      sunLight.shadow.camera.right = 26;
      sunLight.shadow.camera.top = 26;
      sunLight.shadow.camera.bottom = -26;
      sunLight.shadow.bias = -0.0005;
    }
    scene.add(sunLight);

    // Urban Ground Plane & Sidewalks
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(150, 150),
      new THREE.MeshStandardMaterial({ color: 0x0e141c, roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const asphaltMat = new THREE.MeshStandardMaterial({
      color: 0x1b222d,
      roughness: 0.85,
      metalness: 0.08,
    });
    const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 120), asphaltMat);
    roadNS.rotation.x = -Math.PI / 2;
    roadNS.position.y = 0.02;
    roadNS.receiveShadow = true;
    scene.add(roadNS);

    const roadEW = new THREE.Mesh(new THREE.PlaneGeometry(120, 12.4), asphaltMat);
    roadEW.rotation.x = -Math.PI / 2;
    roadEW.position.set(0, 0.022, 10);
    roadEW.receiveShadow = true;
    scene.add(roadEW);

    // Concrete Corner Sidewalks (outside x ±6.6 and z 3.8..16.2)
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x263141, roughness: 0.85 });
    [
      [-15.3, -14.3, 17, 36],
      [15.3, -14.3, 17, 36],
      [-15.3, 29.3, 17, 26],
      [15.3, 29.3, 17, 26],
    ].forEach(([sx, sz, sw, sd]) => {
      const swMesh = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.16, sd), sidewalkMat);
      swMesh.position.set(sx, 0.08, sz);
      swMesh.receiveShadow = true;
      scene.add(swMesh);
    });

    // Streetlight Poles & Warm Lamps at Intersection Corners
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });
    const streetLampMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfde047,
      emissiveIntensity: 0.3,
    });
    [
      [-7.3, 3.2, 1],
      [7.3, 16.8, -1],
      [-7.3, 16.8, 1],
    ].forEach(([lx, lz, dir]) => {
      const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 5.4, 10), poleMat);
      lPole.position.set(lx, 2.7, lz);
      const lArm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.1), poleMat);
      lArm.position.set(lx + dir * 0.75, 5.35, lz);
      const lBulb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.22), streetLampMat);
      lBulb.position.set(lx + dir * 1.3, 5.28, lz);
      scene.add(lPole, lArm, lBulb);
    });

    // Crosswalk Zebra Stripes & Stop Line
    const stripeMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    for (let x = -5.5; x <= 5.5; x += 1.1) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.4), stripeMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(x, 0.035, 2.5);
      scene.add(stripe);
    }

    const stopLine = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.35), stripeMat);
    stopLine.rotation.x = -Math.PI / 2;
    stopLine.position.set(-2.6, 0.036, 0.7);
    scene.add(stopLine);

    // Dashed Center Lane Lines (North-South & East-West Cross Street)
    const laneLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let z = -34; z < 1.5; z += 3.2) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.6), laneLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.035, z);
      scene.add(dash);
    }
    for (let z = 18; z < 44; z += 3.2) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.6), laneLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.035, z);
      scene.add(dash);
    }
    for (let x = -38; x < -7.2; x += 3.2) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.16), laneLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, 0.035, 10);
      scene.add(dash);
    }
    for (let x = 7.2; x < 38; x += 3.2) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.16), laneLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, 0.035, 10);
      scene.add(dash);
    }

    // Traffic Light at Right Intersection Corner
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 5.2, 12), poleMat);
    pole.position.set(-7.2, 2.6, 3.6);
    scene.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.14), poleMat);
    arm.position.set(-5.4, 5.0, 3.6);
    scene.add(arm);

    const housing = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 1.15, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    housing.position.set(-4.1, 4.65, 3.6);
    scene.add(housing);

    const redLampMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.0 });
    const greenLampMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.1 });
    const redLamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), redLampMat);
    redLamp.position.set(-4.1, 4.95, 3.4);
    const greenLamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), greenLampMat);
    greenLamp.position.set(-4.1, 4.35, 3.4);
    scene.add(redLamp, greenLamp);

    // City Buildings with Illuminated Facade Texture
    const facadeTex = createBuildingFacadeTexture();
    const bGeo = new THREE.BoxGeometry(1, 1, 1);
    const bMat = new THREE.MeshStandardMaterial({
      map: facadeTex,
      roughness: 0.7,
      metalness: 0.15,
    });
    const buildingCoords: [number, number, number, number, number][] = [
      [-14, -14, 9, 14, 10],
      [-14, -2, 8, 18, 9],
      [-15, 22, 10, 22, 11],
      [14, -15, 9, 16, 11],
      [14, -2, 8, 12, 8],
      [15, 22, 11, 20, 10],
      [-28, 10, 12, 26, 14],
      [28, 10, 12, 24, 14],
      [0, 34, 18, 24, 12],
      [-18, 34, 12, 16, 10],
      [18, 34, 12, 18, 10],
      [-28, -24, 14, 15, 12],
      [28, -24, 14, 17, 12],
    ];
    const buildings = new THREE.InstancedMesh(bGeo, bMat, buildingCoords.length);
    const dummy = new THREE.Object3D();
    buildingCoords.forEach(([x, z, w, h, d], idx) => {
      dummy.position.set(x, h / 2, z);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      buildings.setMatrixAt(idx, dummy.matrix);
    });
    buildings.instanceMatrix.needsUpdate = true;
    buildings.computeBoundingSphere();
    scene.add(buildings);

    // Hero Ego Tesla Vehicle + Night Headlight Cones
    const egoTesla = buildTeslaVehicle({ bodyColor: 0xb91c1c, withVisionCones: true });
    scene.add(egoTesla.root);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beamGeo = new THREE.ConeGeometry(1.75, 11, 18, 1, true);
    beamGeo.translate(0, -5.5, 0);
    beamGeo.rotateX(-Math.PI / 2);
    const beamL = new THREE.Mesh(beamGeo, beamMat);
    beamL.position.set(-0.56, 0.56, 2.25);
    const beamR = new THREE.Mesh(beamGeo, beamMat);
    beamR.position.set(0.56, 0.56, 2.25);
    egoTesla.root.add(beamL, beamR);

    // Dynamic Actors: Delivery Van, Pedestrian, Cyclist, Two Oncoming Cars
    const van = buildDeliveryVan();
    van.position.set(4.55, 0, -2.5);
    scene.add(van);

    const ped = buildPedestrian();
    ped.group.position.set(5.4, 0, 3.0);
    scene.add(ped.group);

    const cyclist = buildCyclist();
    cyclist.position.set(4.3, 0, -6);
    scene.add(cyclist);

    const oncoming = buildTeslaVehicle({ bodyColor: 0x475569, withVisionCones: false, detailed: false });
    oncoming.root.rotation.y = Math.PI;
    oncoming.root.position.set(-2.6, 0, 22);
    scene.add(oncoming.root);

    const oncoming2 = buildTeslaVehicle({ bodyColor: 0x1d4ed8, withVisionCones: false, detailed: false });
    oncoming2.root.rotation.y = Math.PI;
    oncoming2.root.position.set(-2.6, 0, 44);
    scene.add(oncoming2.root);

    // Algorithmic Overlay 1: Dynamic Blind-Spot Occlusion Shadow Polygon + Phantom Risk Volume
    const blindSpotGeo = new THREE.BufferGeometry();
    const blindSpotVerts = new Float32Array(4 * 3);
    blindSpotGeo.setAttribute('position', new THREE.BufferAttribute(blindSpotVerts, 3));
    blindSpotGeo.setIndex([0, 1, 2, 0, 2, 3]);
    const blindSpotMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const blindSpotMesh = new THREE.Mesh(blindSpotGeo, blindSpotMat);
    blindSpotMesh.frustumCulled = false;
    blindSpotMesh.renderOrder = 2;
    scene.add(blindSpotMesh);

    const phantomRiskMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.25,
      wireframe: true,
    });
    const phantomRiskBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.7, 1.4), phantomRiskMat);
    phantomRiskBox.position.set(-5.15, 0.85, 2.5);
    scene.add(phantomRiskBox);

    // Algorithmic Overlay 2: 3D Occupancy Voxel Grid (InstancedMesh)
    const voxelGeo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
    const voxelMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      roughness: 0.3,
    });
    const maxVoxels = 170;
    const voxelGrid = new THREE.InstancedMesh(voxelGeo, voxelMat, maxVoxels);
    voxelGrid.frustumCulled = false;
    scene.add(voxelGrid);

    // Algorithmic Overlay 3: 3D Detection Bounding Boxes & Velocity Vectors
    const makeBBox = (w: number, h: number, d: number, color: number) => {
      const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d));
      return new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color }));
    };
    const pedBBox = makeBBox(0.7, 1.75, 0.7, 0xf43f5e);
    const vanBBox = makeBBox(2.2, 2.2, 5.4, 0x38bdf8);
    const cyclistBBox = makeBBox(0.8, 1.75, 1.6, 0xfacc15);
    const oncomingBBox = makeBBox(2.0, 1.45, 4.7, 0xf97316);
    const oncoming2BBox = makeBBox(2.0, 1.45, 4.7, 0xf97316);
    scene.add(pedBBox, vanBBox, cyclistBBox, oncomingBBox, oncoming2BBox);

    const pedVelArrow = buildVelocityArrow(0xf43f5e);
    const cyclistVelArrow = buildVelocityArrow(0xfacc15);
    const oncomingVelArrow = buildVelocityArrow(0xf97316);
    scene.add(pedVelArrow, cyclistVelArrow, oncomingVelArrow);

    // Algorithmic Overlay 4: Thick 3D Trajectory Prediction & Optimal Planner Ribbons
    const pedPredRibbons = [
      createRibbonMesh(0xfb7185, 0.42, 6),
      createRibbonMesh(0xf43f5e, 0.72, 6),
      createRibbonMesh(0xfda4af, 0.38, 6),
    ];
    const egoOptimalRibbon = createRibbonMesh(0x10b981, 0.78, 14);
    const egoRejectedRibbonL = createRibbonMesh(0xef4444, 0.48, 10);
    const egoRejectedRibbonR = createRibbonMesh(0xf59e0b, 0.42, 10);
    scene.add(
      ...pedPredRibbons,
      egoOptimalRibbon,
      egoRejectedRibbonL,
      egoRejectedRibbonR
    );

    const plannerChevron = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.48, 3),
      new THREE.MeshBasicMaterial({ color: 0x34d399 })
    );
    plannerChevron.rotation.x = Math.PI / 2;
    scene.add(plannerChevron);

    // Night Rain Streak Particles
    const rainCount = isSoftwareGl ? 90 : 200;
    const rainPositions = new Float32Array(rainCount * 2 * 3);
    const rainSeeds = Array.from({ length: rainCount }, () => ({
      x: (Math.random() - 0.5) * 28,
      y: Math.random() * 11,
      zOffset: (Math.random() - 0.5) * 32,
      speed: 13 + Math.random() * 6,
    }));
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainLines = new THREE.LineSegments(
      rainGeo,
      new THREE.LineBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.45 })
    );
    rainLines.frustumCulled = false;
    scene.add(rainLines);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 300);
      camera.fov = w / h < 1.15 ? 56 : 46;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let simT = stateRef.current.progress;
    let lastTelemetryPush = 0;
    const camTargetPos = new THREE.Vector3();
    const camLookTarget = new THREE.Vector3();
    const vDummy = new THREE.Object3D();
    const vColor = new THREE.Color();

    const stopLoop = createPacedRenderLoop(renderer, isSoftwareGl, (delta, elapsed) => {
      const st = stateRef.current;

      if (st.isPlaying) {
        simT += delta * 0.08 * st.speedScale;
        if (simT > 1) simT = 0;
        if (elapsed - lastTelemetryPush > 0.1) {
          lastTelemetryPush = elapsed;
          setProgress(simT);
          const autoStage = Math.min(5, Math.floor(simT * 6));
          setActiveStageIdx(autoStage);
        }
      } else {
        simT = st.progress;
      }

      const preset =
        URBAN_SCENARIO_PRESETS.find((p) => p.id === st.scenarioId) ?? URBAN_SCENARIO_PRESETS[0];
      const currentStage = URBAN_ALGORITHM_STAGES[st.activeStageIdx] ?? URBAN_ALGORITHM_STAGES[0];
      const rawFlags = currentStage.visualFlags;
      const flags = st.showAllLayers
        ? {
            showCameras: true,
            showVoxels: true,
            showBlindSpot: true,
            showDetections: true,
            showTrajectories: true,
            showPlanner: true,
          }
        : rawFlags;

      // Night/Rain vs Day Adaptation
      const isNight = Boolean(preset.isNight);
      const bgHex = isNight ? 0x05080f : 0x0b1017;
      (scene.background as THREE.Color).setHex(bgHex);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(bgHex);
        scene.fog.density = isNight ? 0.025 : 0.014;
      }
      sunLight.intensity = isNight ? 0.42 : 1.75;
      hemiLight.intensity = isNight ? 0.35 : 0.78;
      streetLampMat.emissiveIntensity = isNight ? 2.4 : 0.25;
      asphaltMat.roughness = isNight ? 0.18 : 0.85;
      asphaltMat.metalness = isNight ? 0.42 : 0.08;
      egoTesla.headlightMat.emissiveIntensity = isNight ? 4.8 : 2.2;
      beamL.visible = isNight;
      beamR.visible = isNight;
      rainLines.visible = isNight;

      // Helper for exact tangential left-turn trajectory in intersection
      const evalUnprotectedLeftPose = (t: number) => {
        if (t < 0.38) {
          const p = THREE.MathUtils.clamp(t / 0.38, 0, 1);
          const ease = 1 - Math.pow(1 - p, 2);
          return { x: -2.3, z: THREE.MathUtils.lerp(-14, 5.4, ease), rotY: 0 };
        }
        if (t < 0.56) {
          return { x: -2.3, z: 5.4, rotY: 0 };
        }
        if (t < 0.88) {
          const p = (t - 0.56) / 0.32;
          const angle = p * (Math.PI / 2);
          return {
            x: 4.9 - 7.2 * Math.cos(angle),
            z: 5.4 + 7.2 * Math.sin(angle),
            rotY: angle,
          };
        }
        const pOut = (t - 0.88) / 0.12;
        return { x: 4.9 + pOut * 6.0, z: 12.6, rotY: Math.PI / 2 };
      };

      // Helpers for smooth synchronized cyclist bypass (flat-top super-Gaussian clears full van length!) + Ego Nudge
      const evalCyclistPose = (t: number) => {
        const z = THREE.MathUtils.lerp(-5.5, 6.5, t);
        const u = (z + 0.95) / 3.6;
        const vanBypass = Math.exp(-Math.pow(u, 4));
        const x = -4.55 + vanBypass * 1.25; // Min -3.64 at van corners, peaks at -3.30 -> +0.37..0.71m clear of van (-4.36)!
        const dxdz = ((-4 * Math.pow(u, 3)) / 3.6) * vanBypass * 1.25;
        return { x, z, yaw: Math.atan2(dxdz, 1), vanBypass };
      };

      const evalCyclistNudgeEgo = (t: number) => {
        const z = THREE.MathUtils.lerp(-17, 13, t);
        const nudgeEnv = Math.exp(-Math.pow((z - 0.5) / 5.2, 2));
        const x = -2.3 + nudgeEnv * 1.85; // Peaks at -0.45 -> right mirror (-1.47) is 1.48m clear of cyclist (-2.95)!
        const dxdz = ((-2 * (z - 0.5)) / (5.2 * 5.2)) * nudgeEnv * 1.85;
        return { x, z, rotY: Math.atan2(dxdz, 1), nudgeEnv };
      };

      // Actor Kinematics per Scenario (Consistent Right-Hand Traffic: Ego = -2.30, Van curb = -5.40, Oncoming = +2.85)
      let egoX = -2.3;
      let egoZ = -18;
      let egoRotY = 0;
      let egoSpeed = preset.initialSpeedKmh;
      let decel = 0;
      let ttc = 4.2;
      let steerDeg = 0;
      let blindSpotRiskPct = 20;
      let decisionState = 'حرکت نرم در لاین';
      let pedP = 0;
      let cyclistYaw = 0;

      if (preset.id === 'pedestrian_occlusion' || preset.id === 'night_rain') {
        van.visible = true;
        // Tucked neatly against -6.6 right curb (-6.44..-4.36 in X, -3.1..+2.15 in Z): 1.04m clear of Ego mirrors!
        van.position.set(-5.4, 0, -0.6);
        cyclist.visible = false;
        oncoming.root.visible = true;
        oncoming2.root.visible = true;
        if (simT < 0.5) {
          const op = simT / 0.5;
          const easeO = 1 - Math.pow(1 - op, 2);
          oncoming.root.position.set(2.85, 0, THREE.MathUtils.lerp(29, 18.5, easeO));
          oncoming2.root.position.set(2.85, 0, THREE.MathUtils.lerp(41, 26.5, easeO));
        } else if (simT < 0.78) {
          oncoming.root.position.set(2.85, 0, 18.5);
          oncoming2.root.position.set(2.85, 0, 26.5);
        } else {
          const op = (simT - 0.78) / 0.22;
          oncoming.root.position.set(2.85, 0, THREE.MathUtils.lerp(18.5, 4.0, op * op));
          oncoming2.root.position.set(2.85, 0, THREE.MathUtils.lerp(26.5, 14.0, op * op));
        }

        if (simT < 0.48) {
          const p = simT / 0.48;
          const ease = 1 - Math.pow(1 - p, 2.2);
          egoZ = THREE.MathUtils.lerp(-17.5, -1.9, ease);
          egoSpeed = Math.round(preset.initialSpeedKmh * (1 - p * 0.94));
          decel = p > 0.12 ? preset.maxDecelMs2 * Math.sin(p * Math.PI) : 0;
          ttc = Math.max(preset.minTtcSec, 4.5 - p * 3.1);
          blindSpotRiskPct = Math.round(90 - p * 36);
          decisionState = p < 0.3 ? 'اسکن نقطه کور پشت ون' : 'ترمز احیاکننده پیشگیرانه';
        } else if (simT < 0.78) {
          egoZ = -1.9; // Front bumper at +0.46, safely behind stopLine at +0.70
          egoSpeed = 0;
          decel = 0.4;
          ttc = 9.9;
          blindSpotRiskPct = 16;
          decisionState = 'توقف ایمن پشت خط عابر';
        } else {
          const p = (simT - 0.78) / 0.22;
          egoZ = THREE.MathUtils.lerp(-1.9, 9.5, p * p);
          egoSpeed = Math.round(p * 34);
          blindSpotRiskPct = 4;
          decisionState = 'عبور کامل عابر · شتاب‌گیری نرم';
        }

        ped.group.visible = true;
        pedP = THREE.MathUtils.clamp((simT - 0.06) / 0.71, 0, 1);
        ped.group.position.set(THREE.MathUtils.lerp(-6.0, 4.0, pedP), 0, 2.5);
        ped.group.rotation.y = Math.PI / 2;
        const walkPhase = pedP > 0 && pedP < 1 ? elapsed * 7.8 : 0;
        ped.leftLeg.rotation.x = Math.sin(walkPhase) * 0.45;
        ped.rightLeg.rotation.x = -Math.sin(walkPhase) * 0.45;
        ped.leftArm.rotation.x = -Math.sin(walkPhase) * 0.35;
        ped.rightArm.rotation.x = Math.sin(walkPhase) * 0.35;

        redLampMat.emissiveIntensity = simT < 0.76 ? 2.8 : 0.15;
        greenLampMat.emissiveIntensity = simT >= 0.76 ? 2.8 : 0.15;
      } else if (preset.id === 'unprotected_left') {
        van.visible = false;
        ped.group.visible = false;
        cyclist.visible = false;
        oncoming.root.visible = true;
        oncoming.root.position.set(2.85, 0, 28 - simT * 48);
        oncoming2.root.visible = true;
        oncoming2.root.position.set(2.85, 0, 58 - simT * 44);

        redLampMat.emissiveIntensity = 0.15;
        greenLampMat.emissiveIntensity = 2.6;

        const pose = evalUnprotectedLeftPose(simT);
        egoX = pose.x;
        egoZ = pose.z;
        egoRotY = pose.rotY;

        if (simT < 0.38) {
          const p = simT / 0.38;
          egoSpeed = Math.round(28 * (1 - p * 0.9));
          decel = 1.8;
          ttc = Math.max(1.8, 4.0 - p * 2.2);
          blindSpotRiskPct = Math.round(64 - p * 16);
          decisionState = 'ورود به تقاطع · رصد خودروی اول';
        } else if (simT < 0.56) {
          egoSpeed = 0;
          decel = 0.5;
          ttc = 3.4;
          blindSpotRiskPct = 22;
          decisionState = 'حق تقدم و تایید شکاف ۳.۴ ثانیه‌ای';
        } else if (simT < 0.88) {
          const p = (simT - 0.56) / 0.32;
          steerDeg = Number((Math.sin(p * Math.PI) * 28).toFixed(1));
          egoSpeed = Math.round(12 + p * 22);
          ttc = 4.6;
          blindSpotRiskPct = 8;
          decisionState = 'اجرای گردش به چپ پیش از خودروی دوم';
        } else {
          egoSpeed = 34;
          ttc = 9.9;
          blindSpotRiskPct = 4;
          decisionState = 'تثبیت نرم در مسیر جدید خیابان متقاطع';
        }
      } else if (preset.id === 'cyclist_nudge') {
        van.visible = true;
        van.position.set(-5.4, 0, -1.0); // Outer left edge at -4.36, z: -3.65..+1.75
        ped.group.visible = false;
        oncoming.root.visible = true;
        oncoming.root.position.set(3.1, 0, 28 - simT * 42);
        oncoming2.root.visible = true;
        oncoming2.root.position.set(3.1, 0, 50 - simT * 42);

        cyclist.visible = true;
        const cPose = evalCyclistPose(simT);
        cyclist.position.set(cPose.x, 0, cPose.z);
        cyclist.rotation.y = cPose.yaw;
        cyclistYaw = cPose.yaw;

        redLampMat.emissiveIntensity = 0.15;
        greenLampMat.emissiveIntensity = 2.6;

        const ePose = evalCyclistNudgeEgo(simT);
        egoX = ePose.x;
        egoZ = ePose.z;
        egoRotY = ePose.rotY;
        steerDeg = Number((egoRotY * 57.3).toFixed(1));
        egoSpeed = Math.round(38 - ePose.nudgeEnv * 7);
        decel = ePose.nudgeEnv * 1.2;
        ttc = 2.2;
        blindSpotRiskPct = Math.round(28 + ePose.nudgeEnv * 44);
        decisionState =
          ePose.nudgeEnv > 0.32 ? 'انحراف عرضی ۱.۵ متری (Nudge ایمن)' : 'تثبیت در مرکز لاین';
      }

      egoTesla.root.position.set(egoX, 0, egoZ);
      egoTesla.root.rotation.y = egoRotY;
      egoTesla.taillightMat.emissiveIntensity = decel > 0.5 || egoSpeed < 4 ? 4.4 : 1.4;
      egoTesla.wheels.forEach((w) => {
        w.rotation.x += delta * (egoSpeed * 0.22);
      });

      // Rain Update (around Ego vehicle)
      if (isNight) {
        const rAttr = rainGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < rainCount; i++) {
          const rs = rainSeeds[i];
          const yTop = ((rs.y - elapsed * rs.speed) % 11 + 11) % 11;
          const xPos = rs.x;
          const zPos = egoZ + rs.zOffset;
          rAttr.setXYZ(i * 2, xPos, yTop, zPos);
          rAttr.setXYZ(i * 2 + 1, xPos - 0.12, yTop - 0.45, zPos - 0.18);
        }
        rAttr.needsUpdate = true;
      }

      // Dynamic Ray-Projected Blind-Spot Shadow Polygon behind Van or Oncoming Car 1
      // Automatically hides once Ego passes front bumper of the occluder so shadow never flips rearward!
      const occluder = van.visible ? van : oncoming.root;
      const showBlind =
        flags.showBlindSpot &&
        ((van.visible && egoZ < occluder.position.z + 1.8) ||
          (preset.id === 'unprotected_left' && oncoming.root.position.z > egoZ + 1.5));
      blindSpotMesh.visible = showBlind;
      phantomRiskBox.visible =
        flags.showBlindSpot &&
        (preset.id === 'pedestrian_occlusion' || preset.id === 'night_rain') &&
        simT < 0.36;

      if (showBlind) {
        const camOrigin = new THREE.Vector2(egoX, egoZ + 0.5);
        const cornerA = van.visible
          ? new THREE.Vector2(occluder.position.x + 1.04, occluder.position.z - 2.3)
          : new THREE.Vector2(occluder.position.x - 0.95, occluder.position.z - 2.2);
        const cornerB = van.visible
          ? new THREE.Vector2(occluder.position.x + 1.04, occluder.position.z + 2.5)
          : new THREE.Vector2(occluder.position.x + 0.95, occluder.position.z + 2.2);

        const dirA = cornerA.clone().sub(camOrigin).normalize();
        const dirB = cornerB.clone().sub(camOrigin).normalize();
        const farA = cornerA.clone().addScaledVector(dirA, 13.5);
        const farB = cornerB.clone().addScaledVector(dirB, 13.5);

        const bPos = blindSpotGeo.attributes.position as THREE.BufferAttribute;
        bPos.setXYZ(0, cornerA.x, 0.048, cornerA.y);
        bPos.setXYZ(1, cornerB.x, 0.048, cornerB.y);
        bPos.setXYZ(2, farB.x, 0.048, farB.y);
        bPos.setXYZ(3, farA.x, 0.048, farA.y);
        bPos.needsUpdate = true;
        blindSpotMat.opacity = 0.24 + Math.sin(elapsed * 4.2) * 0.08;
      }

      if (phantomRiskBox.visible) {
        phantomRiskMat.opacity = 0.2 + Math.sin(elapsed * 5.2) * 0.1;
      }

      // Toggle Algorithmic Layers
      egoTesla.cameraConesGroup.visible = flags.showCameras;
      voxelGrid.visible = flags.showVoxels;
      pedBBox.visible = flags.showDetections && ped.group.visible;
      vanBBox.visible = flags.showDetections && van.visible;
      cyclistBBox.visible = flags.showDetections && cyclist.visible;
      oncomingBBox.visible = flags.showDetections && oncoming.root.visible;
      oncoming2BBox.visible = flags.showDetections && oncoming2.root.visible;

      if (pedBBox.visible) pedBBox.position.set(ped.group.position.x, 0.9, ped.group.position.z);
      if (vanBBox.visible) vanBBox.position.set(van.position.x, 1.1, van.position.z);
      if (cyclistBBox.visible) {
        cyclistBBox.position.set(cyclist.position.x, 0.9, cyclist.position.z);
        cyclistBBox.rotation.y = cyclistYaw;
      }
      if (oncomingBBox.visible) oncomingBBox.position.set(oncoming.root.position.x, 0.75, oncoming.root.position.z);
      if (oncoming2BBox.visible) oncoming2BBox.position.set(oncoming2.root.position.x, 0.75, oncoming2.root.position.z);

      // Velocity Vectors
      pedVelArrow.visible = flags.showDetections && ped.group.visible && pedP > 0.02 && pedP < 0.98;
      if (pedVelArrow.visible) {
        pedVelArrow.position.set(ped.group.position.x, 1.1, ped.group.position.z);
        pedVelArrow.rotation.y = Math.PI / 2;
      }
      cyclistVelArrow.visible = flags.showDetections && cyclist.visible;
      if (cyclistVelArrow.visible) {
        cyclistVelArrow.position.set(
          cyclist.position.x + Math.sin(cyclistYaw) * 0.4,
          1.1,
          cyclist.position.z + Math.cos(cyclistYaw) * 0.4
        );
        cyclistVelArrow.rotation.y = cyclistYaw;
      }
      oncomingVelArrow.visible = flags.showDetections && oncoming.root.visible;
      if (oncomingVelArrow.visible) {
        oncomingVelArrow.position.set(oncoming.root.position.x, 0.9, oncoming.root.position.z - 2.3);
        oncomingVelArrow.rotation.y = Math.PI;
      }

      // 3D Occupancy Voxels
      if (flags.showVoxels) {
        let vIdx = 0;
        const addCluster = (cx: number, cz: number, wCount: number, hCount: number, dCount: number, hex: number) => {
          vColor.setHex(hex);
          for (let ix = 0; ix < wCount; ix++) {
            for (let iy = 0; iy < hCount; iy++) {
              for (let iz = 0; iz < dCount; iz++) {
                if (vIdx >= maxVoxels) return;
                vDummy.position.set(
                  cx + (ix - (wCount - 1) / 2) * 0.48,
                  0.25 + iy * 0.48,
                  cz + (iz - (dCount - 1) / 2) * 0.48
                );
                vDummy.scale.setScalar(0.95);
                vDummy.updateMatrix();
                voxelGrid.setMatrixAt(vIdx, vDummy.matrix);
                voxelGrid.setColorAt(vIdx, vColor);
                vIdx++;
              }
            }
          }
        };

        if (van.visible) addCluster(van.position.x, van.position.z, 3, 3, 6, 0x38bdf8);
        if (ped.group.visible) addCluster(ped.group.position.x, ped.group.position.z, 2, 3, 2, 0xf43f5e);
        if (cyclist.visible) addCluster(cyclist.position.x, cyclist.position.z, 2, 3, 3, 0xfacc15);
        if (oncoming.root.visible) addCluster(oncoming.root.position.x, oncoming.root.position.z, 3, 2, 5, 0xf97316);
        if (oncoming2.root.visible) addCluster(oncoming2.root.position.x, oncoming2.root.position.z, 3, 2, 5, 0xf97316);

        vDummy.scale.setScalar(0);
        vDummy.updateMatrix();
        for (let k = vIdx; k < maxVoxels; k++) {
          voxelGrid.setMatrixAt(k, vDummy.matrix);
        }
        voxelGrid.instanceMatrix.needsUpdate = true;
        if (voxelGrid.instanceColor) voxelGrid.instanceColor.needsUpdate = true;
      }

      // 3D Multi-Agent Prediction Ribbons
      pedPredRibbons.forEach((ribbon, idx) => {
        const showPedRib = ped.group.visible && pedP < 0.96;
        const showCycRib = cyclist.visible;
        ribbon.visible = flags.showTrajectories && (showPedRib || showCycRib);
        if (ribbon.visible) {
          const spread = (idx - 1) * 0.6;
          const pts = showPedRib
            ? Array.from({ length: 6 }, (_, k) => {
                const frac = k / 5;
                return new THREE.Vector3(
                  ped.group.position.x + frac * 3.8,
                  0.09,
                  ped.group.position.z + spread * frac
                );
              })
            : Array.from({ length: 6 }, (_, k) => {
                const frac = k / 5;
                const fut = evalCyclistPose(simT + frac * 0.28);
                return new THREE.Vector3(
                  fut.x + spread * frac * 0.45,
                  0.09,
                  fut.z
                );
              });
          updateRibbonGeometry(ribbon, pts, idx === 1 ? 0.16 : 0.1);
        }
      });

      // Ego Optimal & Rejected Candidate Planner Ribbons
      egoOptimalRibbon.visible = flags.showPlanner;
      egoRejectedRibbonL.visible = flags.showPlanner;
      egoRejectedRibbonR.visible = flags.showPlanner;
      plannerChevron.visible = flags.showPlanner;
      if (flags.showPlanner) {
        const fwd = new THREE.Vector3(Math.sin(egoRotY), 0, Math.cos(egoRotY));
        const right = new THREE.Vector3(-Math.cos(egoRotY), 0, Math.sin(egoRotY));
        const base = new THREE.Vector3(egoX, 0.12, egoZ);

        let optPts: THREE.Vector3[];
        let rejLPts: THREE.Vector3[];
        let rejRPts: THREE.Vector3[];

        if (preset.id === 'unprotected_left') {
          if (simT < 0.56) {
            optPts = Array.from({ length: 14 }, (_, i) => {
              const frac = i / 13;
              if (frac < 0.25 && simT < 0.38) {
                const zStep = THREE.MathUtils.lerp(egoZ, 5.4, frac / 0.25);
                return new THREE.Vector3(-2.3, 0.12, zStep);
              }
              const arcFrac = simT < 0.38 ? (frac - 0.25) / 0.75 : frac;
              const ang = arcFrac * (Math.PI / 2);
              return new THREE.Vector3(
                4.9 - 7.2 * Math.cos(ang),
                0.12,
                5.4 + 7.2 * Math.sin(ang)
              );
            });
            rejLPts = Array.from({ length: 10 }, (_, i) => {
              const frac = i / 9;
              const ang = frac * 0.95;
              return new THREE.Vector3(
                egoX + (1 - Math.cos(ang)) * 6.5,
                0.12,
                egoZ + Math.sin(ang) * 4.5
              );
            });
            rejRPts = Array.from({ length: 10 }, (_, i) =>
              new THREE.Vector3(egoX, 0.12, egoZ + i * 0.85)
            );
          } else {
            optPts = Array.from({ length: 14 }, (_, i) => {
              const fut = evalUnprotectedLeftPose(simT + (i / 13) * 0.28);
              return new THREE.Vector3(fut.x, 0.12, fut.z);
            });
            rejLPts = Array.from({ length: 10 }, (_, i) =>
              base.clone().addScaledVector(fwd, i * 0.72).addScaledVector(right, -i * 0.22)
            );
            rejRPts = Array.from({ length: 10 }, (_, i) =>
              base.clone().addScaledVector(fwd, i * 0.72).addScaledVector(right, i * 0.18)
            );
          }
        } else if (preset.id === 'cyclist_nudge') {
          optPts = Array.from({ length: 14 }, (_, i) => {
            const fut = evalCyclistNudgeEgo(simT + (i / 13) * 0.28);
            return new THREE.Vector3(fut.x, 0.12, fut.z);
          });
          rejLPts = Array.from({ length: 10 }, (_, i) =>
            new THREE.Vector3(-2.3, 0.12, egoZ + i * 0.88)
          );
          rejRPts = Array.from({ length: 10 }, (_, i) =>
            new THREE.Vector3(-2.3 - i * 0.14, 0.12, egoZ + i * 0.82)
          );
        } else {
          const maxSafeAdvance = simT < 0.78 ? Math.max(1.2, 0.65 - egoZ) : 8.2;
          optPts = Array.from({ length: 14 }, (_, i) =>
            base.clone().addScaledVector(fwd, (i / 13) * maxSafeAdvance)
          );
          rejLPts = Array.from({ length: 10 }, (_, i) =>
            base.clone().addScaledVector(fwd, i * 0.88)
          );
          rejRPts = Array.from({ length: 10 }, (_, i) =>
            base.clone().addScaledVector(fwd, i * 0.72).addScaledVector(right, i * 0.16)
          );
        }

        updateRibbonGeometry(egoOptimalRibbon, optPts, 0.24);
        updateRibbonGeometry(egoRejectedRibbonL, rejLPts, 0.14);
        updateRibbonGeometry(egoRejectedRibbonR, rejRPts, 0.14);

        const pulsePos = (elapsed * 1.1) % 1;
        const pIdx = Math.min(optPts.length - 2, Math.floor(pulsePos * (optPts.length - 1)));
        const frac = pulsePos * (optPts.length - 1) - pIdx;
        plannerChevron.position.lerpVectors(optPts[pIdx], optPts[pIdx + 1], frac);
        plannerChevron.position.y = 0.22;
        plannerChevron.lookAt(optPts[pIdx + 1].x, 0.22, optPts[pIdx + 1].z);
      }

      // Smooth Camera Presets (Chase camera rotates cleanly behind Ego along egoRotY!)
      if (st.cameraPreset === 'chase') {
        const camFwdX = Math.sin(egoRotY);
        const camFwdZ = Math.cos(egoRotY);
        const camRightX = -camFwdZ;
        const camRightZ = camFwdX;
        camTargetPos.set(
          egoX - camFwdX * 9.2 + camRightX * 2.2,
          4.3,
          egoZ - camFwdZ * 9.2 + camRightZ * 2.2
        );
        camLookTarget.set(egoX + camFwdX * 5.8, 0.85, egoZ + camFwdZ * 5.8);
      } else if (st.cameraPreset === 'bev') {
        if (preset.id === 'unprotected_left') {
          camTargetPos.set(1.2, 24.0, 7.5);
          camLookTarget.set(1.2, 0, 7.5);
        } else {
          camTargetPos.set(-0.6, 23.0, egoZ + 3.0);
          camLookTarget.set(-0.6, 0, egoZ + 3.5);
        }
      } else if (st.cameraPreset === 'pov') {
        const fwdCam = new THREE.Vector3(Math.sin(egoRotY), 0, Math.cos(egoRotY));
        camTargetPos.set(egoX, 1.32, egoZ).addScaledVector(fwdCam, 0.38);
        camLookTarget.set(egoX, 0.9, egoZ).addScaledVector(fwdCam, 12.0);
      } else {
        camTargetPos.set(egoX + 7.5, 5.1, egoZ + 2.5);
        camLookTarget.set(egoX - 1.5, 0.9, egoZ + 3.0);
      }

      camera.position.lerp(camTargetPos, Math.min(1, delta * (st.cameraPreset === 'pov' ? 12 : 5)));
      camera.lookAt(camLookTarget);

      if (Math.abs(elapsed - lastTelemetryPush) < 0.04 || !st.isPlaying) {
        setTelemetry({
          speedKmh: egoSpeed,
          decelMs2: Number(decel.toFixed(1)),
          ttcSec: Number(ttc.toFixed(2)),
          steerDeg,
          blindSpotRiskPct,
          decisionState,
        });
      }

      renderer.render(scene, camera);
    });

    return () => {
      stopLoop();
      ro.disconnect();
      envTexture.dispose();
      facadeTex.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const totalLatencyMs = URBAN_ALGORITHM_STAGES.reduce(
    (sum, st) => sum + parseFloat(st.latencyMs),
    0
  ).toFixed(1);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top Scenario & Camera Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4 bg-[#121821] border border-slate-800/80 rounded-2xl p-3 sm:p-4">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          {URBAN_SCENARIO_PRESETS.map((preset) => {
            const active = preset.id === scenarioId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setScenarioId(preset.id);
                  setProgress(0.06);
                  setActiveStageIdx(0);
                  setIsPlaying(true);
                }}
                className={`px-3 sm:px-3.5 py-2.5 sm:py-2 min-h-[44px] sm:min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer truncate ${
                  active
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'bg-[#18202C] text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/60'
                }`}
              >
                {preset.shortTitle}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
          <div className="grid grid-cols-2 sm:flex items-center gap-1 bg-[#0B0F14] border border-slate-800 rounded-xl p-1 flex-1 sm:flex-initial">
            {(
              [
                { id: 'chase', label: 'تعقیب سه‌بعدی' },
                { id: 'pov', label: 'شیشه جلو (POV)' },
                { id: 'bev', label: 'دید پرنده' },
                { id: 'voxel', label: 'زاویه جانبی' },
              ] as { id: CameraPreset; label: string }[]
            ).map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => setCameraPreset(cam.id)}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-[38px] rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  cameraPreset === cam.id
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Camera className="w-3.5 h-3.5 shrink-0" />
                <span>{cam.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAllLayers((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[40px] w-full sm:w-auto rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showAllLayers
                ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-300'
                : 'bg-[#0B0F14] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{showAllLayers ? 'همه لایه‌ها فعال' : 'فقط لایه گام فعال'}</span>
          </button>
        </div>
      </div>

      {/* Main Split: 3D Urban Stage + 6-Stage Algorithm Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* 3D Urban Simulation Viewport */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-800/80 bg-[#0B0F14] overflow-hidden">
          <div className="relative h-[300px] sm:h-[410px] lg:h-auto lg:flex-1 lg:min-h-[500px]">
            <div ref={mountRef} className="w-full h-full" />

            {/* Live HUD Telemetry Strip inside canvas corner */}
            <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 sm:left-auto sm:top-4 sm:right-4 bg-[#0B0F14]/88 border border-slate-700/70 rounded-xl px-2.5 py-1.5 sm:px-4 sm:py-3 space-y-0.5 sm:space-y-1.5">
              <div className="hidden sm:block text-[11px] text-sky-400 font-medium truncate">
                {scenario.environment}
              </div>
              <div className="text-[11px] sm:text-sm font-bold text-white truncate">
                {telemetry.decisionState}
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 sm:gap-x-3 gap-y-0.5 text-[10px] sm:text-xs text-slate-300 pt-1 border-t border-slate-800 tabular-nums">
                <span>سرعت: {telemetry.speedKmh} km/h</span>
                <span>ترمز: {telemetry.decelMs2} m/s²</span>
                <span>TTC: {telemetry.ttcSec}s</span>
                <span className="text-amber-400">نقطه کور: {telemetry.blindSpotRiskPct}%</span>
              </div>
            </div>

            {/* Color Legend */}
            <div className="pointer-events-none absolute top-4 left-4 bg-[#0B0F14]/90 border border-slate-700/70 rounded-xl px-3 py-2 text-[11px] text-slate-300 space-y-1 hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" />
                <span>مسیر بهینه انتخابی</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-orange-500 inline-block" />
                <span>مخروط سایه نقطه کور</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
                <span>مسیر پرخطر و عامل متحرک</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 inline-block" />
                <span>واکسل اشغال و دوربین</span>
              </div>
            </div>
          </div>

          {/* Playback, Speed & Timeline Scrubber Bar */}
          <div className="bg-[#121821] border-t border-slate-800/80 p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-lg bg-sky-500 text-slate-950 text-xs font-semibold hover:bg-sky-400 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'توقف' : 'پخش'}</span>
              </button>

              <button
                type="button"
                onClick={() => setSpeedScale((s) => (s === 1 ? 0.5 : 1))}
                title="تغییر سرعت شبیه‌سازی"
                className="min-h-[44px] px-3 inline-flex items-center justify-center gap-1 rounded-lg bg-[#18202C] text-slate-200 hover:text-white border border-slate-700/60 text-xs font-mono-tech cursor-pointer"
              >
                <Gauge className="w-3.5 h-3.5 text-sky-400" />
                <span>{speedScale}x</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setProgress(0.06);
                  setActiveStageIdx(0);
                }}
                title="شروع مجدد"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg bg-[#18202C] text-slate-300 hover:text-white border border-slate-700/60 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 w-full flex items-center gap-3">
              <span className="text-xs text-slate-400 whitespace-nowrap">پیشرفت:</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(progress * 100)}
                onChange={(e) => {
                  const val = Number(e.target.value) / 100;
                  setIsPlaying(false);
                  setProgress(val);
                  setActiveStageIdx(Math.min(5, Math.floor(val * 6)));
                }}
                className="lab-slider flex-1"
                aria-label="نوار زمان سناریوی رانندگی خودران"
              />
              <span className="text-xs font-mono-tech text-slate-200 w-10 text-left">
                {Math.round(progress * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* 6-Stage Exact Algorithm Pipeline Inspector */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800/80 bg-[#121821] p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
              <span className="font-semibold text-slate-200">{scenario.title}</span>
              <span className="shrink-0 text-sky-400">{scenario.difficulty}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{scenario.description}</p>

            {/* Scenario Blind-Spot & Path Cost Quick Summary */}
            <div className="grid grid-cols-1 gap-2 text-xs bg-[#0D131C] border border-slate-800/80 rounded-xl p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-slate-300">
                  <strong className="text-amber-300 font-medium">نقطه کور: </strong>
                  {scenario.blindSpotSummary}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Eye className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-slate-300">
                  <strong className="text-emerald-300 font-medium">مقایسه مسیر: </strong>
                  {scenario.candidatePathsSummary}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive 6-Step Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>زنجیره پردازش ۶ مرحله‌ای شبکه عصبی</span>
              <span className="font-mono-tech text-sky-400">مجموع تاخیر: {totalLatencyMs} ms</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {URBAN_ALGORITHM_STAGES.map((st, idx) => {
                const active = idx === activeStageIdx;
                return (
                  <button
                    key={st.step}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setShowAllLayers(false);
                      setActiveStageIdx(idx);
                      setProgress((idx + 0.5) / 6);
                    }}
                    className={`py-2.5 sm:py-2 min-h-[44px] sm:min-h-[40px] px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'bg-rose-600 text-white font-semibold'
                        : 'bg-[#18202C] text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    گام {st.step}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Stage Details */}
          <div className="rounded-xl bg-[#0D131C] border border-slate-800 p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-sm sm:text-base font-bold text-white">{stage.title}</h4>
              <span className="text-xs font-mono-tech text-sky-400 shrink-0">
                {stage.latencyMs}
              </span>
            </div>
            <div className="text-xs text-slate-400 font-mono-tech break-words" dir="ltr">
              {stage.algorithmName}
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{stage.summary}</p>
            <div className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
              <strong className="text-amber-300">مدیریت نقطه کور: </strong>
              {stage.blindSpotRole}
            </div>
            <div
              className="rounded-lg bg-[#090D14] border border-slate-800/90 px-3 py-2 text-xs font-mono-tech text-emerald-300 max-w-full overflow-x-auto"
              dir="ltr"
            >
              {stage.mathDetail}
            </div>
          </div>

          {/* Step Nav + Outcome */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
            <div className="text-xs text-slate-400 leading-relaxed">
              نتیجه الگوریتم: <span className="text-slate-200 font-medium">{scenario.decisionOutcome}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 mr-auto sm:mr-0">
              <button
                type="button"
                onClick={() => {
                  const prev = (activeStageIdx + 5) % 6;
                  setIsPlaying(false);
                  setShowAllLayers(false);
                  setActiveStageIdx(prev);
                  setProgress((prev + 0.5) / 6);
                }}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg bg-[#18202C] text-slate-300 hover:text-white border border-slate-700/60 cursor-pointer"
                aria-label="گام قبلی"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = (activeStageIdx + 1) % 6;
                  setIsPlaying(false);
                  setShowAllLayers(false);
                  setActiveStageIdx(next);
                  setProgress((next + 0.5) / 6);
                }}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg bg-[#18202C] text-slate-300 hover:text-white border border-slate-700/60 cursor-pointer"
                aria-label="گام بعدی"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
