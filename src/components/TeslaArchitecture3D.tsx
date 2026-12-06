import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { Armchair, ChevronDown, ChevronUp, Cpu, Eye, Layers, Zap } from 'lucide-react';
import { TESLA_SUBSYSTEMS, TeslaSubSystem } from '../data/evAiContent';
import { buildTeslaVehicle, TeslaRigParts } from '../three/buildTeslaModel';
import {
  createConfiguredRenderer,
  createPacedRenderLoop,
  detectSoftwareGl,
  disposeObject3D,
  setupStudioEnvironment,
} from '../three/webglUtils';

type ModeId = TeslaSubSystem['id'];

const PAINT_SWATCHES = [
  { id: 'pearl_white', label: 'سفید صدفی', hex: 0xf1f5f9, css: '#f1f5f9' },
  { id: 'ultra_red', label: 'قرمز الترا', hex: 0xb91c1c, css: '#b91c1c' },
  { id: 'quicksilver', label: 'نقره‌ای کوئیک', hex: 0x94a3b8, css: '#94a3b8' },
  { id: 'deep_blue', label: 'آبی متالیک', hex: 0x1d4ed8, css: '#1d4ed8' },
  { id: 'stealth_grey', label: 'خاکستری تیره', hex: 0x334155, css: '#334155' },
];

function createShowroomFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0d131c';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 14 + Math.floor(Math.random() * 16);
      ctx.fillStyle = `rgb(${v},${v + 5},${v + 12})`;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.28)';
    ctx.lineWidth = 2;
    for (let p = 0; p < 512; p += 128) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(512, p);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

export default function TeslaArchitecture3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeMode, setActiveMode] = useState<ModeId>('vision');
  const [paintHex, setPaintHex] = useState<number>(PAINT_SWATCHES[0].hex);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const modeRef = useRef<ModeId>(activeMode);
  const paintRef = useRef<number>(paintHex);
  const transitionCamRef = useRef<boolean>(false);

  useEffect(() => {
    modeRef.current = activeMode;
    transitionCamRef.current = true;
  }, [activeMode]);

  useEffect(() => {
    paintRef.current = paintHex;
  }, [paintHex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d13);
    scene.fog = new THREE.FogExp2(0x090d13, 0.036);

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);

    const camera = new THREE.PerspectiveCamera(width / height < 1.15 ? 48 : 38, width / height, 0.1, 80);
    camera.position.set(4.5, 2.25, 5.1);

    const renderer = createConfiguredRenderer(container, isSoftwareGl);
    const envTexture = setupStudioEnvironment(renderer, scene);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.6;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.475;
    controls.minPolarAngle = 0.14;
    controls.target.set(0, 0.68, 0);

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.62);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
    keyLight.position.set(5.5, 8.2, 4.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    rimLight.position.set(-5.5, 3.6, -5.8);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const overheadSoftbox = new THREE.RectAreaLight(0xf8fafc, 2.4, 6.2, 2.6);
      overheadSoftbox.position.set(0, 4.8, 0);
      overheadSoftbox.lookAt(0, 0.6, 0);
      scene.add(overheadSoftbox);

      const sideSoftbox = new THREE.RectAreaLight(0xbae6fd, 1.5, 5.0, 1.4);
      sideSoftbox.position.set(-5.2, 1.8, 1.5);
      sideSoftbox.lookAt(0, 0.7, 0);
      scene.add(sideSoftbox);
    }

    const floorTex = createShowroomFloorTexture();
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(22, 64),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        metalness: 0.22,
        roughness: 0.58,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const turntable = new THREE.Mesh(
      new THREE.CylinderGeometry(3.25, 3.35, 0.06, 64),
      new THREE.MeshStandardMaterial({
        color: 0x151d29,
        metalness: 0.55,
        roughness: 0.35,
      })
    );
    turntable.position.y = 0.03;
    turntable.receiveShadow = true;
    scene.add(turntable);

    const turntableRing = new THREE.Mesh(
      new THREE.RingGeometry(3.26, 3.32, 72),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      })
    );
    turntableRing.rotation.x = -Math.PI / 2;
    turntableRing.position.y = 0.062;
    scene.add(turntableRing);

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 18, 128, 128, 124);
      grad.addColorStop(0, 'rgba(0,0,0,0.82)');
      grad.addColorStop(0.6, 'rgba(0,0,0,0.34)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const contactTex = new THREE.CanvasTexture(shadowCanvas);
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 5.7),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.065;
    scene.add(contactShadow);

    const tesla: TeslaRigParts = buildTeslaVehicle({
      bodyColor: paintRef.current,
      withVisionCones: true,
      detailed: true,
    });
    tesla.root.position.y = 0.06;
    scene.add(tesla.root);

    const pulseCount = 48;
    const pulsePositions = new Float32Array(pulseCount * 3);
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePositions, 3));
    const neuralPulses = new THREE.Points(
      pulseGeo,
      new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.058,
        transparent: true,
        opacity: 0.92,
      })
    );
    tesla.root.add(neuralPulses);

    const thermalCount = 28;
    const thermalPositions = new Float32Array(thermalCount * 3);
    const thermalGeo = new THREE.BufferGeometry();
    thermalGeo.setAttribute('position', new THREE.BufferAttribute(thermalPositions, 3));
    const thermalPoints = new THREE.Points(
      thermalGeo,
      new THREE.PointsMaterial({ color: 0x22d3ee, size: 0.055, transparent: true, opacity: 0.9 })
    );
    tesla.root.add(thermalPoints);

    let userDragging = false;
    controls.addEventListener('start', () => {
      userDragging = true;
      transitionCamRef.current = false;
    });

    let bodyLift = 0;
    let glassLift = 0;
    let interiorLift = 0;
    let batteryDrop = 0;
    let hw4Lift = 0;
    let hw4Scale = 1;
    let coneScale = 1;

    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    const targetPaintColor = new THREE.Color();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 300);
      camera.fov = w / h < 1.15 ? 48 : 38;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const stopLoop = createPacedRenderLoop(renderer, isSoftwareGl, (delta, elapsed) => {
      const mode = modeRef.current;

      // Smoothly transition exterior paint color when user clicks swatch
      targetPaintColor.setHex(paintRef.current);
      tesla.bodyPaintMat.color.lerp(targetPaintColor, Math.min(1, delta * 8));

      // Cleanly separated vertical explosion heights (zero overlap across chassis, battery, cabin, body, glass)
      const targetGlassLift =
        mode === 'hw4'
          ? 1.84
          : mode === 'exploded'
            ? 1.85
            : mode === 'battery'
              ? 1.62
              : mode === 'interior'
                ? 1.18
                : 0;
      const targetBodyLift =
        mode === 'hw4' ? 1.42 : mode === 'exploded' ? 1.24 : mode === 'battery' ? 1.12 : 0;
      const targetInteriorLift =
        mode === 'exploded' ? 0.36 : mode === 'battery' ? 0.44 : 0;
      const targetHw4Lift = mode === 'hw4' ? 0.32 : mode === 'exploded' ? 0.34 : 0;
      const targetHw4Scale = mode === 'hw4' ? 1.42 : mode === 'exploded' ? 1.15 : 1.0;
      const targetBatteryDrop = mode === 'exploded' || mode === 'battery' ? -0.18 : 0;
      const targetConeScale = mode === 'vision' ? 1 : 0.001;

      bodyLift = THREE.MathUtils.damp(bodyLift, targetBodyLift, 5.5, delta);
      glassLift = THREE.MathUtils.damp(glassLift, targetGlassLift, 5.5, delta);
      interiorLift = THREE.MathUtils.damp(interiorLift, targetInteriorLift, 5.5, delta);
      batteryDrop = THREE.MathUtils.damp(batteryDrop, targetBatteryDrop, 5.5, delta);
      hw4Lift = THREE.MathUtils.damp(hw4Lift, targetHw4Lift, 5.5, delta);
      hw4Scale = THREE.MathUtils.damp(hw4Scale, targetHw4Scale, 5.5, delta);
      coneScale = THREE.MathUtils.damp(coneScale, targetConeScale, 6.5, delta);

      tesla.bodyGroup.position.y = bodyLift;
      tesla.glassGroup.position.y = glassLift;
      tesla.interiorGroup.position.y = interiorLift;
      tesla.batteryGroup.position.y = batteryDrop;
      tesla.hw4Group.position.y = hw4Lift;
      tesla.hw4Group.scale.setScalar(hw4Scale);
      tesla.cameraBeaconsGroup.position.y = glassLift;

      tesla.cameraConesGroup.position.y = glassLift;
      tesla.cameraConesGroup.scale.setScalar(coneScale);
      tesla.cameraConesGroup.visible = coneScale > 0.03;

      tesla.hw4GlowMat.emissiveIntensity =
        mode === 'hw4' || mode === 'exploded' ? 2.4 + Math.sin(elapsed * 4.8) * 0.8 : 0.85;
      tesla.batteryCellsMat.emissiveIntensity =
        mode === 'battery' || mode === 'exploded' ? 1.2 + Math.sin(elapsed * 3.2) * 0.45 : 0.35;
      tesla.thermalLoopMat.emissiveIntensity =
        mode === 'battery' || mode === 'exploded' ? 1.6 + Math.sin(elapsed * 4.0) * 0.5 : 0.4;

      const wheelSpeed = mode === 'vision' ? delta * 2.1 : 0;
      tesla.wheels.forEach((w) => {
        w.rotation.x += wheelSpeed;
      });

      if (!userDragging) {
        tesla.root.rotation.y =
          mode === 'hw4'
            ? Math.sin(elapsed * 0.25) * 0.22 + 0.45
            : mode === 'interior'
              ? Math.sin(elapsed * 0.2) * 0.28 + 0.52
              : Math.sin(elapsed * 0.22) * 0.36 + 0.62;
      }

      if (transitionCamRef.current) {
        if (mode === 'hw4') {
          desiredCamPos.set(1.85, 2.05, 2.55);
          desiredTarget.set(0, 0.92, 1.06);
        } else if (mode === 'interior') {
          desiredCamPos.set(-1.75, 2.05, -1.65);
          desiredTarget.set(0.05, 0.72, 0.08);
        } else if (mode === 'battery') {
          desiredCamPos.set(4.1, 1.65, 4.1);
          desiredTarget.set(0, 0.5, 0);
        } else if (mode === 'exploded') {
          desiredCamPos.set(5.5, 3.25, 5.9);
          desiredTarget.set(0, 1.25, 0);
        } else {
          desiredCamPos.set(4.5, 2.25, 5.1);
          desiredTarget.set(0, 0.68, 0);
        }

        camera.position.lerp(desiredCamPos, Math.min(1, delta * 3.8));
        controls.target.lerp(desiredTarget, Math.min(1, delta * 4.2));
        if (camera.position.distanceTo(desiredCamPos) < 0.05) {
          transitionCamRef.current = false;
        }
      }

      const showPulses = mode === 'hw4' || mode === 'vision' || mode === 'exploded';
      neuralPulses.visible = showPulses;
      if (showPulses) {
        const attr = pulseGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pulseCount; i++) {
          const t = (elapsed * 0.85 + i / pulseCount) % 1;
          const lane = i % 4;
          const startX = lane === 0 ? 0 : lane === 1 ? -0.71 : lane === 2 ? 0.71 : 0;
          const startY =
            lane === 0 ? 1.25 + glassLift : lane === 3 ? 0.75 + bodyLift : 1.13 + glassLift;
          const startZ = lane === 0 ? 0.34 : lane === 3 ? -2.35 : -0.04;
          const endX = (lane % 2 === 0 ? -0.145 : 0.145) * hw4Scale;
          const endY = 0.695 * hw4Scale + hw4Lift;
          const endZ = 1.06;
          attr.setXYZ(
            i,
            THREE.MathUtils.lerp(startX, endX, t),
            THREE.MathUtils.lerp(startY, endY, t) + Math.sin(t * Math.PI) * 0.12,
            THREE.MathUtils.lerp(startZ, endZ, t)
          );
        }
        attr.needsUpdate = true;
      }

      const showThermal = mode === 'battery' || mode === 'exploded';
      thermalPoints.visible = showThermal;
      if (showThermal) {
        const tAttr = thermalGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < thermalCount; i++) {
          const p = (elapsed * 0.45 + i / thermalCount) % 1;
          const side = i % 2 === 0 ? -0.55 : 0.55;
          const zVal = THREE.MathUtils.lerp(1.45, -1.05, Math.abs(p * 2 - 1));
          const yVal = zVal > 0.9 ? 0.42 : 0.32 + batteryDrop * 0.6;
          tAttr.setXYZ(i, side, yVal, zVal);
        }
        tAttr.needsUpdate = true;
      }

      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      stopLoop();
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      envTexture.dispose();
      floorTex.dispose();
      contactTex.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentInfo = TESLA_SUBSYSTEMS.find((s) => s.id === activeMode) ?? TESLA_SUBSYSTEMS[0];

  const modeIcons: Record<ModeId, typeof Eye> = {
    vision: Eye,
    hw4: Cpu,
    battery: Zap,
    interior: Armchair,
    exploded: Layers,
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
      {/* 3D Interactive Stage + Integrated Mobile Below-Canvas Controls */}
      <div className="lg:col-span-8 flex flex-col lg:block relative rounded-2xl overflow-hidden border border-slate-800/80 bg-[#090D13]">
        <div className="relative h-[300px] sm:h-[460px] lg:h-full lg:min-h-[580px]">
          <div ref={mountRef} className="w-full h-full" />

          {contextLost && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0B0F14]/95 text-slate-300 text-sm">
              در حال بازیابی موتور گرافیکی سه‌بعدی...
            </div>
          )}

          {/* Top-Right Minimal Spec Label (no backdrop-filter over WebGL) */}
          <div className="pointer-events-none absolute top-2.5 right-2.5 sm:top-4 sm:right-4 bg-[#121821]/90 border border-slate-700/60 rounded-xl px-2.5 py-1.5 sm:px-4 sm:py-2.5 max-w-[205px] sm:max-w-xs">
            <div className="text-[10.5px] sm:text-xs text-sky-400 font-medium">
              پلتفرم مرجع تسلا · مدل استودیویی
            </div>
            <div className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
              <span className="sm:hidden">لمس برای چرخش · دو انگشت زوم</span>
              <span className="hidden sm:inline">برای چرخش بکشید و با اسکرول بزرگ‌نمایی کنید</span>
            </div>
          </div>
        </div>

        {/* Unified Control Dock (Below canvas on mobile so 3D view stays 100% clear; floating on desktop) */}
        <div className="p-3 lg:p-0 bg-[#0E141D] lg:bg-transparent border-t border-slate-800/80 lg:border-t-0 lg:absolute lg:bottom-4 lg:left-1/2 lg:-translate-x-1/2 w-full lg:w-[94%] lg:max-w-[740px] flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="hidden lg:inline-flex mb-1.5 items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#121821]/95 border border-b-0 border-slate-700/70 text-xs text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>نمایش کنترل‌های مدل</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>پنهان کردن کنترل‌ها</span>
              </>
            )}
          </button>

          <div
            className={`w-full bg-[#121821]/95 border border-slate-700/70 rounded-xl p-2 space-y-2 ${
              dockCollapsed ? 'block lg:hidden' : 'block'
            }`}
          >
              <div className="flex lg:grid lg:grid-cols-5 gap-1.5 overflow-x-auto no-scrollbar">
                {TESLA_SUBSYSTEMS.map((sub) => {
                  const Icon = modeIcons[sub.id];
                  const active = sub.id === activeMode;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setActiveMode(sub.id)}
                      className={`flex items-center justify-center gap-1.5 px-3 lg:px-2.5 py-2.5 lg:py-2 min-h-[44px] lg:min-h-0 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-sky-500 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:bg-slate-800/80 hover:text-white bg-[#17202C] lg:bg-transparent'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {sub.id === 'vision' && 'بینایی ۸ دوربین'}
                        {sub.id === 'hw4' && 'مغز HW4'}
                        {sub.id === 'battery' && 'باتری ۴۶۸۰'}
                        {sub.id === 'interior' && 'کابین داخلی'}
                        {sub.id === 'exploded' && 'نمای منفجرشده'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Paint Color Finishes Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80 px-1">
                <span className="text-[11px] text-slate-400">رنگ بدنه متالیک:</span>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {PAINT_SWATCHES.map((swatch) => {
                    const selected = swatch.hex === paintHex;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setPaintHex(swatch.hex)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-[36px] rounded-md text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          selected
                            ? 'bg-slate-800 text-white border border-sky-400/70'
                            : 'text-slate-400 hover:text-slate-200 border border-transparent'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/25 inline-block"
                          style={{ backgroundColor: swatch.css }}
                        />
                        <span>{swatch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
        </div>
      </div>

      {/* Engineering Detail Panel */}
      <div className="lg:col-span-4 rounded-2xl border border-slate-800/80 bg-[#121821] p-4 sm:p-6 flex flex-col justify-between gap-6">
        <div>
          <div className="text-xs text-sky-400 font-medium mb-2">
            تحلیل زیرسیستم فعال · معماری پایه تسلا
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">{currentInfo.title}</h3>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">{currentInfo.subtitle}</p>
          <p className="text-sm text-slate-300 leading-relaxed mt-3 sm:mt-4">{currentInfo.description}</p>
        </div>

        <div className="space-y-3 pt-4 border-t border-slate-800/80">
          <div className="text-xs font-semibold text-slate-400">مشخصات فنی کلیدی</div>
          <div className="space-y-2.5">
            {currentInfo.specs.map((spec) => (
              <div key={spec.label} className="flex items-center justify-between gap-4 text-xs sm:text-sm">
                <span className="text-slate-400">{spec.label}</span>
                <span className="text-slate-100 font-medium tabular-nums text-left">{spec.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
