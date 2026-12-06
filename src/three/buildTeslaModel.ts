import * as THREE from 'three';

export interface TeslaRigParts {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  glassGroup: THREE.Group;
  cabinGlass: THREE.Mesh;
  interiorGroup: THREE.Group;
  batteryGroup: THREE.Group;
  motorsGroup: THREE.Group;
  hw4Group: THREE.Group;
  cameraConesGroup: THREE.Group;
  cameraBeaconsGroup: THREE.Group;
  wheels: THREE.Group[];
  bodyPaintMat: THREE.MeshPhysicalMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  batteryCellsMat: THREE.MeshStandardMaterial;
  hw4GlowMat: THREE.MeshStandardMaterial;
  thermalLoopMat: THREE.MeshStandardMaterial;
}

function createInfotainmentTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#070b12';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(14, 14, 184, 292);
    ctx.fillStyle = '#111827';
    ctx.fillRect(210, 14, 288, 292);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(60, 286);
    ctx.lineTo(84, 52);
    ctx.moveTo(152, 286);
    ctx.lineTo(128, 52);
    ctx.stroke();

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(106, 272);
    ctx.quadraticCurveTo(106, 165, 114, 68);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(96, 232, 20, 36);

    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.strokeRect(126, 128, 16, 22);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('FSD v13 · 94%', 26, 38);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    for (let i = 236; i < 486; i += 38) {
      ctx.beginPath();
      ctx.moveTo(i, 20);
      ctx.lineTo(i - 18, 296);
      ctx.stroke();
    }
    for (let j = 52; j < 290; j += 44) {
      ctx.beginPath();
      ctx.moveTo(216, j);
      ctx.lineTo(492, j + 10);
      ctx.stroke();
    }
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(246, 266);
    ctx.lineTo(340, 178);
    ctx.lineTo(436, 74);
    ctx.stroke();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(14, 278, 484, 28);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('21.5°C      AUTO      NAV ACTIVE', 165, 297);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHw4PcbTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0a111a';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    for (let i = 32; i < 480; i += 18) {
      ctx.beginPath();
      ctx.moveTo(i, 32);
      ctx.lineTo(i, 190);
      ctx.lineTo(i + 24, 230);
      ctx.lineTo(i + 24, 480);
      ctx.stroke();
    }

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    for (let y = 210; y <= 300; y += 15) {
      ctx.beginPath();
      ctx.moveTo(110, y);
      ctx.lineTo(402, y);
      ctx.stroke();
    }

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 492);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVisionConeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
    grad.addColorStop(0.55, 'rgba(14, 165, 233, 0.16)');
    grad.addColorStop(1, 'rgba(14, 165, 233, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const BODY_HALF_WIDTH = 0.925;

function evalBodySideProfileScale(y: number): number {
  let scale = 1.0;
  if (y > 0.66) {
    scale -= ((y - 0.66) / 0.34) * 0.075;
  }
  if (y > 0.54 && y < 0.72) {
    scale += 0.015;
  }
  if (y < 0.31) {
    scale -= (0.31 - y) * 0.12;
  }
  return scale;
}

/**
 * Watertight 1-to-N triangle subdivision: determines split edges globally so
 * adjacent triangles share identical midpoints (zero T-junctions or cracks).
 */
function subdivideLargeTriangles(
  geo: THREE.BufferGeometry,
  maxEdgeLen: number,
  passes = 2
): THREE.BufferGeometry {
  let current = geo.index ? geo.toNonIndexed() : geo.clone();

  const quantKey = (x: number, y: number, z: number) =>
    `${Math.round(x * 10000)}_${Math.round(y * 10000)}_${Math.round(z * 10000)}`;

  for (let pass = 0; pass < passes; pass++) {
    const pos = current.attributes.position as THREE.BufferAttribute;
    const triCount = Math.floor(pos.count / 3);

    const edgeSplitMap = new Map<string, [number, number, number]>();
    const makeEdgeKey = (
      ax: number,
      ay: number,
      az: number,
      bx: number,
      by: number,
      bz: number
    ) => {
      const ka = quantKey(ax, ay, az);
      const kb = quantKey(bx, by, bz);
      return ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
    };

    for (let t = 0; t < triCount; t++) {
      const i0 = t * 3;
      const i1 = t * 3 + 1;
      const i2 = t * 3 + 2;
      const pts: [number, number, number][] = [
        [pos.getX(i0), pos.getY(i0), pos.getZ(i0)],
        [pos.getX(i1), pos.getY(i1), pos.getZ(i1)],
        [pos.getX(i2), pos.getY(i2), pos.getZ(i2)],
      ];
      for (let e = 0; e < 3; e++) {
        const a = pts[e];
        const b = pts[(e + 1) % 3];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const dz = b[2] - a[2];
        if (Math.hypot(dx, dy, dz) > maxEdgeLen) {
          const ek = makeEdgeKey(a[0], a[1], a[2], b[0], b[1], b[2]);
          if (!edgeSplitMap.has(ek)) {
            edgeSplitMap.set(ek, [
              (a[0] + b[0]) * 0.5,
              (a[1] + b[1]) * 0.5,
              (a[2] + b[2]) * 0.5,
            ]);
          }
        }
      }
    }

    if (edgeSplitMap.size === 0) break;

    const outPos: number[] = [];
    const pushTri = (
      a: [number, number, number],
      b: [number, number, number],
      c: [number, number, number]
    ) => {
      outPos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    };

    for (let t = 0; t < triCount; t++) {
      const i0 = t * 3;
      const i1 = t * 3 + 1;
      const i2 = t * 3 + 2;
      const v0: [number, number, number] = [pos.getX(i0), pos.getY(i0), pos.getZ(i0)];
      const v1: [number, number, number] = [pos.getX(i1), pos.getY(i1), pos.getZ(i1)];
      const v2: [number, number, number] = [pos.getX(i2), pos.getY(i2), pos.getZ(i2)];

      const m01 = edgeSplitMap.get(makeEdgeKey(...v0, ...v1));
      const m12 = edgeSplitMap.get(makeEdgeKey(...v1, ...v2));
      const m20 = edgeSplitMap.get(makeEdgeKey(...v2, ...v0));

      const mask = (m01 ? 1 : 0) | (m12 ? 2 : 0) | (m20 ? 4 : 0);
      if (mask === 0) {
        pushTri(v0, v1, v2);
      } else if (mask === 7 && m01 && m12 && m20) {
        pushTri(v0, m01, m20);
        pushTri(m01, v1, m12);
        pushTri(m20, m12, v2);
        pushTri(m01, m12, m20);
      } else if (mask === 1 && m01) {
        pushTri(v0, m01, v2);
        pushTri(m01, v1, v2);
      } else if (mask === 2 && m12) {
        pushTri(v1, m12, v0);
        pushTri(m12, v2, v0);
      } else if (mask === 4 && m20) {
        pushTri(v2, m20, v1);
        pushTri(m20, v0, v1);
      } else if (mask === 3 && m01 && m12) {
        pushTri(v0, m01, v2);
        pushTri(m01, m12, v2);
        pushTri(m01, v1, m12);
      } else if (mask === 6 && m12 && m20) {
        pushTri(v1, m12, v0);
        pushTri(m12, m20, v0);
        pushTri(m12, v2, m20);
      } else if (mask === 5 && m20 && m01) {
        pushTri(v2, m20, v1);
        pushTri(m20, m01, v1);
        pushTri(m20, v0, m01);
      }
    }

    const next = new THREE.BufferGeometry();
    next.setAttribute('position', new THREE.Float32BufferAttribute(outPos, 3));
    current.dispose();
    current = next;
  }

  return current;
}

/**
 * Computes area-weighted smooth vertex normals across shared positions whose
 * face normals lie within `creaseAngleDeg`, turning non-indexed extrusions into
 * glossy curved automotive panels while keeping crisp edges sharp.
 */
function computeSmoothNormalsWithCrease(
  geo: THREE.BufferGeometry,
  creaseAngleDeg = 48
): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const triCount = Math.floor(pos.count / 3);
  const cosThreshold = Math.cos(THREE.MathUtils.degToRad(creaseAngleDeg));

  const areaNormals = new Float32Array(triCount * 3);
  const unitNormals = new Float32Array(triCount * 3);
  const posBuckets = new Map<string, number[]>();

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const fn = new THREE.Vector3();

  for (let t = 0; t < triCount; t++) {
    const i0 = t * 3;
    const i1 = t * 3 + 1;
    const i2 = t * 3 + 2;
    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i1);
    c.fromBufferAttribute(pos, i2);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    fn.crossVectors(ab, ac);
    areaNormals[t * 3] = fn.x;
    areaNormals[t * 3 + 1] = fn.y;
    areaNormals[t * 3 + 2] = fn.z;
    const len = fn.length();
    if (len > 1e-10) {
      unitNormals[t * 3] = fn.x / len;
      unitNormals[t * 3 + 1] = fn.y / len;
      unitNormals[t * 3 + 2] = fn.z / len;
    } else {
      unitNormals[t * 3 + 1] = 1;
    }

    for (let k = 0; k < 3; k++) {
      const idx = i0 + k;
      const key = `${Math.round(pos.getX(idx) * 2000)}_${Math.round(
        pos.getY(idx) * 2000
      )}_${Math.round(pos.getZ(idx) * 2000)}`;
      let bucket = posBuckets.get(key);
      if (!bucket) {
        bucket = [];
        posBuckets.set(key, bucket);
      }
      bucket.push(t);
    }
  }

  const outNormals = new Float32Array(pos.count * 3);
  for (let t = 0; t < triCount; t++) {
    const unx = unitNormals[t * 3];
    const uny = unitNormals[t * 3 + 1];
    const unz = unitNormals[t * 3 + 2];

    for (let k = 0; k < 3; k++) {
      const idx = t * 3 + k;
      const key = `${Math.round(pos.getX(idx) * 2000)}_${Math.round(
        pos.getY(idx) * 2000
      )}_${Math.round(pos.getZ(idx) * 2000)}`;
      const neighbors = posBuckets.get(key) || [t];
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (let n = 0; n < neighbors.length; n++) {
        const nt = neighbors[n];
        const dot =
          unx * unitNormals[nt * 3] +
          uny * unitNormals[nt * 3 + 1] +
          unz * unitNormals[nt * 3 + 2];
        if (dot >= cosThreshold) {
          sx += areaNormals[nt * 3];
          sy += areaNormals[nt * 3 + 1];
          sz += areaNormals[nt * 3 + 2];
        }
      }
      const slen = Math.hypot(sx, sy, sz);
      if (slen > 1e-10) {
        outNormals[idx * 3] = sx / slen;
        outNormals[idx * 3 + 1] = sy / slen;
        outNormals[idx * 3 + 2] = sz / slen;
      } else {
        outNormals[idx * 3] = unx;
        outNormals[idx * 3 + 1] = uny;
        outNormals[idx * 3 + 2] = unz;
      }
    }
  }

  geo.setAttribute('normal', new THREE.BufferAttribute(outNormals, 3));
}

/**
 * Sculpts extruded lower body sections to match the exact Model 3 Highland plan-view curves:
 * - Elliptical nose & tail rounding in both X width and Z plan curvature
 * - Flared rear haunches over rear wheel arches
 * - Unified side tumblehome & rocker pinch matching the door walls cleanly
 * - Domed frunk hood & rear decklid crowning
 */
function sculptHighlandBodyShell(
  geo: THREE.BufferGeometry,
  halfWidth: number,
  seamLock: 'front' | 'rear'
): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Flatten door-junction cut bevels so front/door/rear flanks mate without a V-notch
    if (seamLock === 'front' && z < 0.765) {
      z = 0.75;
      if (Math.abs(x) > 0.80) x = Math.sign(x) * halfWidth;
    } else if (seamLock === 'rear' && z > -1.005) {
      z = -0.99;
      if (Math.abs(x) > 0.80) x = Math.sign(x) * halfWidth;
    }

    const absX = Math.min(1, Math.abs(x) / Math.max(halfWidth, 0.001));
    const signX = Math.sign(x);

    // 1. Plan-view width taper & rear haunch flare (Exact 185 cm max width)
    let widthScale = evalBodySideProfileScale(y);
    if (z > 1.44) {
      const f = THREE.MathUtils.clamp((z - 1.44) / 0.92, 0, 1);
      widthScale -= Math.pow(f, 1.85) * 0.24;
    } else if (z < -1.15 && z > -1.72) {
      const haunch = Math.sin(((z + 1.72) / 0.57) * Math.PI);
      widthScale += haunch * 0.024;
    } else if (z <= -1.72) {
      const r = THREE.MathUtils.clamp((-1.72 - z) / 0.64, 0, 1);
      widthScale -= Math.pow(r, 1.8) * 0.17;
    }

    x = signX * absX * halfWidth * widthScale;

    // 2. Plan-view longitudinal bumper rounding (center extends further than outer corners!)
    if (z > 1.78) {
      const fZone = THREE.MathUtils.clamp((z - 1.78) / 0.58, 0, 1);
      z -= fZone * absX * absX * 0.23;
    } else if (z < -1.85) {
      const rZone = THREE.MathUtils.clamp((-1.85 - z) / 0.51, 0, 1);
      z += rZone * absX * absX * 0.18;
    }

    // 3. Hood crown & subtle twin hood character ribs
    if (y > 0.60 && z > 0.78 && z < 2.25) {
      const drop = (1 - absX * absX) * 0.036;
      const rib = Math.exp(-Math.pow((absX - 0.56) / 0.12, 2)) * 0.012;
      y += drop + rib;
    }

    // 4. Rear trunk center crown
    if (y > 0.85 && z < -1.1 && z > -2.32) {
      y += (1 - absX * absX) * 0.025;
    }

    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  computeSmoothNormalsWithCrease(geo, 48);
}

function sculptHighlandDoorWall(geo: THREE.BufferGeometry, side: number): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    if (z > 0.75) z = 0.75;
    if (z < -0.99) z = -0.99;

    // Sculpt outer door skin cleanly to match front & rear fender surface
    if (Math.abs(x) > 0.795) {
      const scale = evalBodySideProfileScale(y);
      x = side * BODY_HALF_WIDTH * scale;
    }
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  computeSmoothNormalsWithCrease(geo, 48);
}

interface SurfaceSample {
  point: THREE.Vector3;
  normal: THREE.Vector3;
}

/**
 * Samples a (uSegs+1) x (vSegs+1) surface grid directly onto a sculpted body mesh
 * via raycasting, then softens sampled normals across neighbors so curved lights,
 * fog pockets, and diffusers lock 100% flush onto the car with zero gaps.
 */
function sampleSurfaceGrid(
  targetMesh: THREE.Mesh,
  uSegs: number,
  vSegs: number,
  raySpec: (
    u: number,
    v: number
  ) => { origin: THREE.Vector3; target: THREE.Vector3; fallbackPoint: THREE.Vector3 }
): SurfaceSample[][] {
  targetMesh.updateMatrixWorld(true);
  const raycaster = new THREE.Raycaster();
  const dir = new THREE.Vector3();
  const grid: SurfaceSample[][] = [];

  for (let iu = 0; iu <= uSegs; iu++) {
    const col: SurfaceSample[] = [];
    const u = iu / uSegs;
    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs;
      const spec = raySpec(u, v);
      dir.subVectors(spec.target, spec.origin).normalize();
      raycaster.set(spec.origin, dir);
      const hits = raycaster.intersectObject(targetMesh, false);
      const hit = hits[0];
      const hitFace = hit?.face;
      if (hit && hitFace) {
        const n = hitFace.normal.clone().normalize();
        if (n.dot(dir) > 0) n.negate();
        col.push({ point: hit.point.clone(), normal: n });
      } else {
        col.push({
          point: spec.fallbackPoint.clone(),
          normal: dir.clone().negate(),
        });
      }
    }
    grid.push(col);
  }

  // Smooth normals gently across adjacent grid cells to prevent bevel-crease kinks
  const smoothedNormals: THREE.Vector3[][] = grid.map((col, iu) =>
    col.map((cell, iv) => {
      const acc = cell.normal.clone().multiplyScalar(2.0);
      if (iu > 0) acc.add(grid[iu - 1][iv].normal);
      if (iu < uSegs) acc.add(grid[iu + 1][iv].normal);
      if (iv > 0) acc.add(grid[iu][iv - 1].normal);
      if (iv < vSegs) acc.add(grid[iu][iv + 1].normal);
      return acc.normalize();
    })
  );

  for (let iu = 0; iu <= uSegs; iu++) {
    for (let iv = 0; iv <= vSegs; iv++) {
      grid[iu][iv].normal.copy(smoothedNormals[iu][iv]);
    }
  }

  return grid;
}

function evalGridSample(
  grid: SurfaceSample[][],
  u: number,
  v: number
): SurfaceSample {
  const uMax = grid.length - 1;
  const vMax = grid[0].length - 1;
  const fu = THREE.MathUtils.clamp(u, 0, 1) * uMax;
  const fv = THREE.MathUtils.clamp(v, 0, 1) * vMax;
  const i0 = Math.min(uMax - 1, Math.floor(fu));
  const j0 = Math.min(vMax - 1, Math.floor(fv));
  const tu = fu - i0;
  const tv = fv - j0;

  const p00 = grid[i0][j0];
  const p10 = grid[i0 + 1][j0];
  const p01 = grid[i0][j0 + 1];
  const p11 = grid[i0 + 1][j0 + 1];

  const point = new THREE.Vector3()
    .addScaledVector(p00.point, (1 - tu) * (1 - tv))
    .addScaledVector(p10.point, tu * (1 - tv))
    .addScaledVector(p01.point, (1 - tu) * tv)
    .addScaledVector(p11.point, tu * tv);

  const normal = new THREE.Vector3()
    .addScaledVector(p00.normal, (1 - tu) * (1 - tv))
    .addScaledVector(p10.normal, tu * (1 - tv))
    .addScaledVector(p01.normal, (1 - tu) * tv)
    .addScaledVector(p11.normal, tu * tv)
    .normalize();

  return { point, normal };
}

/**
 * Builds a closed curved mesh mapped onto a sub-region `[u0..u1] x [v0..v1]` of a
 * sampled body surface grid, embedded `embedDepth` into the body and rising
 * `proudOffset` outside along the local surface normal.
 */
function buildSurfaceMappedBox(
  grid: SurfaceSample[][],
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  uSegs: number,
  vSegs: number,
  embedDepth: number,
  proudOffset: number,
  mat: THREE.Material,
  edgeFeather = 0
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(1, 1, 1, uSegs, vSegs, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const bu = pos.getX(i) + 0.5; // 0..1
    const bv = pos.getY(i) + 0.5; // 0..1
    const bt = pos.getZ(i) + 0.5; // 0..1 (0 = inner embed, 1 = outer face)

    const u = THREE.MathUtils.lerp(u0, u1, bu);
    const v = THREE.MathUtils.lerp(v0, v1, bv);
    const sample = evalGridSample(grid, u, v);

    let outer = proudOffset;
    if (edgeFeather > 0) {
      const edgeU = Math.min(bu, 1 - bu) / 0.5;
      const edgeV = Math.min(bv, 1 - bv) / 0.5;
      const fade = THREE.MathUtils.clamp(Math.min(edgeU, edgeV) * 1.4, 0, 1);
      outer = THREE.MathUtils.lerp(proudOffset * (1 - edgeFeather), proudOffset, fade);
    }

    const offset = THREE.MathUtils.lerp(-embedDepth, outer, bt);
    pos.setXYZ(
      i,
      sample.point.x + sample.normal.x * offset,
      sample.point.y + sample.normal.y * offset,
      sample.point.z + sample.normal.z * offset
    );
  }

  pos.needsUpdate = true;

  // Enforce outward CCW triangle winding regardless of mirrored u/v grid direction
  const p00 = evalGridSample(grid, u0, v0);
  const p10 = evalGridSample(grid, u1, v0);
  const p01 = evalGridSample(grid, u0, v1);
  const pMid = evalGridSample(grid, (u0 + u1) * 0.5, (v0 + v1) * 0.5);
  const dU = p10.point.clone().sub(p00.point);
  const dV = p01.point.clone().sub(p00.point);
  if (new THREE.Vector3().crossVectors(dU, dV).dot(pMid.normal) < 0 && geo.index) {
    const idx = geo.index.array as Uint16Array | Uint32Array;
    for (let i = 0; i < idx.length; i += 3) {
      const tmp = idx[i + 1];
      idx[i + 1] = idx[i + 2];
      idx[i + 2] = tmp;
    }
    geo.index.needsUpdate = true;
  }

  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

const GLASS_HALF_WIDTH = 0.76;
const GLASS_BEVEL_SIZE = 0.015;
const GLASS_ROOF_SPLINE = new THREE.SplineCurve([
  new THREE.Vector2(0.78, 0.865),
  new THREE.Vector2(0.56, 1.045),
  new THREE.Vector2(0.34, 1.220),
  new THREE.Vector2(0.10, 1.355),
  new THREE.Vector2(-0.15, 1.395),
  new THREE.Vector2(-0.55, 1.372),
  new THREE.Vector2(-0.98, 1.300),
  new THREE.Vector2(-1.45, 1.175),
  new THREE.Vector2(-1.96, 0.985),
]);

function evalGlassRoofBaseY(z: number): number {
  const clampedZ = THREE.MathUtils.clamp(z, -1.96, 0.78);
  let lo = 0;
  let hi = 1;
  for (let iter = 0; iter < 12; iter++) {
    const mid = (lo + hi) * 0.5;
    // Spline X decreases monotonically from +0.78 (u=0) to -1.96 (u=1)
    if (GLASS_ROOF_SPLINE.getPoint(mid).x > clampedZ) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return GLASS_ROOF_SPLINE.getPoint((lo + hi) * 0.5).y;
}

function evalGlassSurface(z: number, sideFrac: number): THREE.Vector3 {
  const absX = Math.min(1, Math.abs(sideFrac));
  const signX = Math.sign(sideFrac);
  const yBase = evalGlassRoofBaseY(z) + GLASS_BEVEL_SIZE;
  const h = THREE.MathUtils.clamp((yBase - 0.86) / 0.56, 0, 1);
  let taper = 1.0 - h * 0.24;
  if (z > 0.35) taper -= ((z - 0.35) / 0.65) * 0.075;
  if (z < -0.95) taper -= ((-0.95 - z) / 1.15) * 0.125;

  const x = signX * absX * GLASS_HALF_WIDTH * taper;
  const y = yBase + (1 - absX * absX) * h * 0.030;
  return new THREE.Vector3(x, y, z);
}

function sculptHighlandGlassCanopy(geo: THREE.BufferGeometry, halfWidth: number): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    const z = pos.getZ(i);

    const absX = Math.min(1, Math.abs(x) / Math.max(halfWidth, 0.001));
    const signX = Math.sign(x);

    const h = THREE.MathUtils.clamp((y - 0.86) / 0.56, 0, 1);
    let taper = 1.0 - h * 0.24;
    if (z > 0.35) taper -= ((z - 0.35) / 0.65) * 0.075;
    if (z < -0.95) taper -= ((-0.95 - z) / 1.15) * 0.125;

    x = signX * absX * halfWidth * taper;
    y += (1 - absX * absX) * h * 0.030;

    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

function buildArchedRoofBar(
  zCenter: number,
  zChord: number,
  thickness: number,
  maxSideFrac: number,
  yOffset: number,
  mat: THREE.Material
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(2, thickness, zChord, 20, 1, 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i); // -1..+1 across width
    const ny = pos.getY(i); // -thickness/2..+thickness/2
    const nz = pos.getZ(i); // -zChord/2..+zChord/2
    const pt = evalGlassSurface(zCenter + nz, nx * maxSideFrac);
    pos.setXYZ(i, pt.x, pt.y + ny + yOffset, pt.z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function buildTeslaCrestBadge(mat: THREE.Material): THREE.Group {
  const badge = new THREE.Group();
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.008, 0.014), mat);
  topBar.position.set(0, 0, 0.022);
  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.008, 0.056), mat);
  stem.position.set(0, 0, -0.008);
  badge.add(topBar, stem);
  return badge;
}

export function buildTeslaVehicle(options?: {
  bodyColor?: number;
  withVisionCones?: boolean;
  scale?: number;
  detailed?: boolean;
}): TeslaRigParts {
  // Default to Pearl White Studio look matching reference Model 3 Highland render
  const bodyColor = options?.bodyColor ?? 0xf1f5f9;
  const detailed = options?.detailed ?? true;
  const root = new THREE.Group();

  const bodyPaintMat = new THREE.MeshPhysicalMaterial({
    color: bodyColor,
    metalness: 0.48,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.45,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f17,
    metalness: 0.32,
    roughness: 0.42,
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x151c28,
    metalness: 0.28,
    roughness: 0.38,
  });

  const satinChromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.9,
    roughness: 0.18,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1624,
    metalness: 0.08,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    envMapIntensity: 1.5,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x11151d,
    metalness: 0.04,
    roughness: 0.88,
  });

  const rimMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b3340,
    metalness: 0.88,
    roughness: 0.22,
    clearcoat: 0.55,
  });

  const spokeMachinedMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.94,
    roughness: 0.14,
    clearcoat: 0.65,
  });

  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.92,
    roughness: 0.25,
  });

  const caliperMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    metalness: 0.42,
    roughness: 0.24,
    clearcoat: 0.85,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 3.2,
    roughness: 0.05,
  });

  const fogLedMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 2.8,
    roughness: 0.06,
  });

  const amberTurnMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xff2442,
    emissive: 0xe11d48,
    emissiveIntensity: 3.1,
    roughness: 0.1,
  });

  // ------------------------------------------------------------------
  // 1. Exact Tesla Model 3 Highland Lower Body (4.72m L x 1.85m W, 2.88m WB)
  //    Subdivided + crease-smoothed + unified seams so front/doors/rear flow smoothly!
  // ------------------------------------------------------------------
  const bodyGroup = new THREE.Group();

  // A. Sleek Swooping Front Clip & Hood (z_world: +0.75 to +2.36)
  const frontProfile = new THREE.Shape();
  frontProfile.moveTo(-2.12, 0.18);
  frontProfile.quadraticCurveTo(-2.34, 0.22, -2.35, 0.41);
  frontProfile.bezierCurveTo(-2.34, 0.56, -2.02, 0.66, -1.52, 0.76);
  frontProfile.quadraticCurveTo(-1.12, 0.83, -0.75, 0.86);
  frontProfile.lineTo(-0.75, 0.165);
  frontProfile.lineTo(-1.05, 0.165);
  frontProfile.absarc(-1.44, 0.34, 0.39, Math.PI * -0.08, Math.PI * 1.06, false);
  frontProfile.lineTo(-2.12, 0.18);

  const frontRawGeo = new THREE.ExtrudeGeometry(frontProfile, {
    depth: 1.76,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.024,
    bevelSegments: 6,
    curveSegments: 42,
  });
  frontRawGeo.translate(0, 0, -0.88);
  frontRawGeo.rotateY(Math.PI / 2);
  const frontGeo = subdivideLargeTriangles(frontRawGeo, 0.14, 2);
  frontRawGeo.dispose();
  sculptHighlandBodyShell(frontGeo, BODY_HALF_WIDTH, 'front');

  const frontMesh = new THREE.Mesh(frontGeo, bodyPaintMat);
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  bodyGroup.add(frontMesh);

  // B. Rear Fastback Haunches & Integrated Ducktail Deck (z_world: -2.36 to -0.99)
  const rearProfile = new THREE.Shape();
  rearProfile.moveTo(0.99, 0.165);
  rearProfile.lineTo(0.99, 0.915);
  rearProfile.quadraticCurveTo(1.52, 0.985, 2.02, 0.975);
  rearProfile.lineTo(2.26, 0.96); // Highland ducktail tip
  rearProfile.quadraticCurveTo(2.35, 0.84, 2.34, 0.50);
  rearProfile.quadraticCurveTo(2.32, 0.27, 2.15, 0.20);
  rearProfile.lineTo(1.83, 0.18);
  rearProfile.absarc(1.44, 0.34, 0.39, Math.PI * -0.06, Math.PI * 1.08, false);
  rearProfile.lineTo(0.99, 0.165);

  const rearRawGeo = new THREE.ExtrudeGeometry(rearProfile, {
    depth: 1.76,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.024,
    bevelSegments: 6,
    curveSegments: 42,
  });
  rearRawGeo.translate(0, 0, -0.88);
  rearRawGeo.rotateY(Math.PI / 2);
  const rearGeo = subdivideLargeTriangles(rearRawGeo, 0.14, 2);
  rearRawGeo.dispose();
  sculptHighlandBodyShell(rearGeo, BODY_HALF_WIDTH, 'rear');

  const rearMesh = new THREE.Mesh(rearGeo, bodyPaintMat);
  rearMesh.castShadow = true;
  rearMesh.receiveShadow = true;
  bodyGroup.add(rearMesh);

  // C. Left & Right Door Side Walls (rising wedge beltline z: +0.75 to -0.99, flush 0.925m width)
  const doorProfile = new THREE.Shape();
  doorProfile.moveTo(-0.75, 0.165);
  doorProfile.lineTo(-0.75, 0.86);
  doorProfile.lineTo(0.99, 0.915);
  doorProfile.lineTo(0.99, 0.165);
  doorProfile.closePath();

  const innerDoorTrimMat = new THREE.MeshStandardMaterial({
    color: 0x161d29,
    metalness: 0.22,
    roughness: 0.45,
  });
  const doorLedMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.6,
  });

  [-1, 1].forEach((side) => {
    const doorRawGeo = new THREE.ExtrudeGeometry(doorProfile, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.018,
      bevelSegments: 5,
      curveSegments: 14,
    });
    doorRawGeo.translate(0, 0, -0.08);
    doorRawGeo.rotateY(Math.PI / 2);
    doorRawGeo.translate(side * 0.821, 0, 0);
    const doorGeo = subdivideLargeTriangles(doorRawGeo, 0.16, 2);
    doorRawGeo.dispose();
    sculptHighlandDoorWall(doorGeo, side);

    const doorMesh = new THREE.Mesh(doorGeo, bodyPaintMat);
    doorMesh.castShadow = true;
    doorMesh.receiveShadow = true;
    bodyGroup.add(doorMesh);

    const innerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.46, 1.66), innerDoorTrimMat);
    innerTrim.position.set(side * 0.665, 0.61, -0.12);
    bodyGroup.add(innerTrim);

    const doorLed = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.011, 1.48), doorLedMat);
    doorLed.position.set(side * 0.648, 0.745, -0.08);
    bodyGroup.add(doorLed);

    const doorArmrest = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.044, 0.78), trimMat);
    doorArmrest.position.set(side * 0.634, 0.585, -0.08);
    bodyGroup.add(doorArmrest);

    const speakerGrille = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.015, 16),
      satinChromeMat
    );
    speakerGrille.rotation.z = Math.PI / 2;
    speakerGrille.position.set(side * 0.649, 0.47, 0.34);
    bodyGroup.add(speakerGrille);
  });

  // Ground-hugging Black Rocker Sill Molding (tucked cleanly under door sills)
  [-0.84, 0.84].forEach((xSide) => {
    const rockerSill = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 1.92), trimMat);
    rockerSill.position.set(xSide, 0.158, -0.12);
    bodyGroup.add(rockerSill);
  });

  // ------------------------------------------------------------------
  // 1B. Surface-Locked Front Lower Grille, Vertical Slats, Chin Splitter & Fog Lights
  //     Every sub-mesh is raycast-projected directly onto `frontMesh`!
  // ------------------------------------------------------------------
  const lowerIntakeGrid = sampleSurfaceGrid(frontMesh, 18, 4, (u, v) => {
    const x = THREE.MathUtils.lerp(-0.46, 0.46, u);
    const y = THREE.MathUtils.lerp(0.205, 0.282, v);
    const zEst = 2.30 - x * x * 0.25;
    const target = new THREE.Vector3(0, y, 1.44);
    const out = new THREE.Vector3(x, 0, zEst - 1.44).normalize();
    return {
      origin: target.clone().addScaledVector(out, 1.8),
      target,
      fallbackPoint: new THREE.Vector3(x, y, zEst),
    };
  });
  // Flush recessed lower intake backing + slim satin top brow
  bodyGroup.add(buildSurfaceMappedBox(lowerIntakeGrid, 0, 1, 0, 1, 16, 3, 0.04, 0.004, trimMat));
  bodyGroup.add(
    buildSurfaceMappedBox(lowerIntakeGrid, 0.02, 0.98, 0.86, 1.0, 14, 1, 0.018, 0.009, satinChromeMat)
  );

  // 7 Vertical Carbon Grille Slats flush along the curved lower intake contour
  [-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36].forEach((sx) => {
    const uSlat = (sx + 0.46) / 0.92;
    const slat = buildSurfaceMappedBox(
      lowerIntakeGrid,
      Math.max(0.01, uSlat - 0.012),
      Math.min(0.99, uSlat + 0.012),
      0.08,
      0.88,
      1,
      2,
      0.016,
      0.01,
      carbonMat
    );
    bodyGroup.add(slat);
  });

  // Curved Aerodynamic Front Chin Splitter tucked smoothly under the curved nose
  const chinLipGrid = sampleSurfaceGrid(frontMesh, 22, 2, (u, v) => {
    const x = THREE.MathUtils.lerp(-0.64, 0.64, u);
    const y = THREE.MathUtils.lerp(0.184, 0.202, v);
    const zEst = 2.20 - x * x * 0.30;
    const target = new THREE.Vector3(0, y + 0.02, 1.44);
    const out = new THREE.Vector3(x, -0.02, zEst - 1.44).normalize();
    return {
      origin: new THREE.Vector3(0, y, 1.44).addScaledVector(out, 1.8),
      target,
      fallbackPoint: new THREE.Vector3(x, y, zEst),
    };
  });
  bodyGroup.add(
    buildSurfaceMappedBox(chinLipGrid, 0, 1, 0, 1, 20, 2, 0.042, 0.011, carbonMat, 0.45)
  );

  // Sculpted Left & Right Lower Bumper Fog-Light Pockets + Illuminated LED Fog Bars
  [-1, 1].forEach((side) => {
    const fogGrid = sampleSurfaceGrid(frontMesh, 12, 4, (u, v) => {
      // u: 0 (inner near grille) -> 1 (outer fender corner wrap)
      const x = side * THREE.MathUtils.lerp(0.48, 0.67, u);
      const yBase = THREE.MathUtils.lerp(0.288, 0.332, u);
      const heightTaper = 0.72 + 0.28 * Math.sin(u * Math.PI);
      const y = yBase + (v - 0.5) * 0.068 * heightTaper;
      const zEst = 2.28 - x * x * 0.34;
      const target = new THREE.Vector3(0, y, 1.44);
      const out = new THREE.Vector3(x, 0, zEst - 1.44).normalize();
      return {
        origin: target.clone().addScaledVector(out, 1.8),
        target,
        fallbackPoint: new THREE.Vector3(x, y, zEst),
      };
    });

    // Dark recessed aero fog pocket embedded cleanly into lower bumper corner
    bodyGroup.add(buildSurfaceMappedBox(fogGrid, 0, 1, 0, 1, 10, 3, 0.036, 0.004, trimMat, 0.35));
    // Crisp horizontal white LED fog-light blade nestled inside the dark pocket
    bodyGroup.add(
      buildSurfaceMappedBox(fogGrid, 0.12, 0.84, 0.32, 0.64, 8, 2, 0.014, 0.0085, fogLedMat, 0.2)
    );
    // Satin upper aero vane framing the fog-light pocket
    bodyGroup.add(
      buildSurfaceMappedBox(fogGrid, 0.08, 0.92, 0.72, 0.90, 8, 1, 0.014, 0.0105, satinChromeMat)
    );

    // Compact round fog-projector optic aligned directly to surface normal
    const pSample = evalGridSample(fogGrid, 0.30, 0.48);
    const fogOptic = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.022, 14), fogLedMat);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      pSample.normal
    );
    fogOptic.quaternion.copy(quat);
    fogOptic.position.copy(pSample.point).addScaledVector(pSample.normal, 0.004);
    bodyGroup.add(fogOptic);
  });

  // ------------------------------------------------------------------
  // 1C. Surface-Locked Rear Diffuser Valance, Center Arch, Aero Strakes & Reflectors
  // ------------------------------------------------------------------
  const rearDiffGrid = sampleSurfaceGrid(rearMesh, 22, 4, (u, v) => {
    const x = THREE.MathUtils.lerp(-0.64, 0.64, u);
    const y = THREE.MathUtils.lerp(0.20, 0.295, v);
    const zEst = -2.24 + x * x * 0.28;
    const target = new THREE.Vector3(0, y + 0.02, -1.44);
    const out = new THREE.Vector3(x, -0.02, zEst + 1.44).normalize();
    return {
      origin: new THREE.Vector3(0, y, -1.44).addScaledVector(out, 1.8),
      target,
      fallbackPoint: new THREE.Vector3(x, y, zEst),
    };
  });
  bodyGroup.add(
    buildSurfaceMappedBox(rearDiffGrid, 0, 1, 0, 1, 20, 3, 0.042, 0.01, trimMat, 0.4)
  );
  bodyGroup.add(
    buildSurfaceMappedBox(rearDiffGrid, 0.25, 0.75, 0.56, 0.94, 10, 2, 0.022, 0.015, carbonMat, 0.25)
  );

  if (detailed) {
    // Low-profile diffuser aero strakes following the curved rear bumper
    [-0.44, -0.20, 0.20, 0.44].forEach((fx) => {
      const uFin = (fx + 0.64) / 1.28;
      bodyGroup.add(
        buildSurfaceMappedBox(
          rearDiffGrid,
          uFin - 0.012,
          uFin + 0.012,
          0.04,
          0.76,
          1,
          3,
          0.02,
          0.024,
          carbonMat
        )
      );
    });

    // Outer corner rear bumper reflectors flush on curved rear bumper
    [-1, 1].forEach((side) => {
      const reflGrid = sampleSurfaceGrid(rearMesh, 8, 2, (u, v) => {
        const x = side * THREE.MathUtils.lerp(0.45, 0.62, u);
        const y = THREE.MathUtils.lerp(0.305, 0.328, v);
        const zEst = -2.27 + x * x * 0.28;
        const target = new THREE.Vector3(0, y, -1.44);
        const out = new THREE.Vector3(x, 0, zEst + 1.44).normalize();
        return {
          origin: target.clone().addScaledVector(out, 1.8),
          target,
          fallbackPoint: new THREE.Vector3(x, y, zEst),
        };
      });
      bodyGroup.add(
        buildSurfaceMappedBox(reflGrid, 0, 1, 0, 1, 6, 1, 0.02, 0.007, taillightMat, 0.2)
      );
    });

    // Recessed License Plate Pocket + Subtle Brow flush on rear trunk surface
    const plateGrid = sampleSurfaceGrid(rearMesh, 10, 4, (u, v) => {
      const x = THREE.MathUtils.lerp(-0.23, 0.23, u);
      const y = THREE.MathUtils.lerp(0.52, 0.66, v);
      return {
        origin: new THREE.Vector3(x * 1.05, y, -2.90),
        target: new THREE.Vector3(0, y, -1.80),
        fallbackPoint: new THREE.Vector3(x, y, -2.36),
      };
    });
    bodyGroup.add(buildSurfaceMappedBox(plateGrid, 0, 1, 0, 1, 8, 3, 0.02, 0.004, trimMat));
    bodyGroup.add(
      buildSurfaceMappedBox(plateGrid, 0, 1, 0.90, 1.04, 8, 1, 0.015, 0.011, carbonMat)
    );

    // Plan-View Frunk Hood Shutlines & Windshield Cowl Wipers
    [-1, 1].forEach((side) => {
      const hoodSeamCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.72, 0.904, 0.78),
        new THREE.Vector3(side * 0.69, 0.832, 1.38),
        new THREE.Vector3(side * 0.58, 0.726, 1.92),
        new THREE.Vector3(side * 0.32, 0.594, 2.22),
      ]);
      const hoodSeam = new THREE.Mesh(
        new THREE.TubeGeometry(hoodSeamCurve, 18, 0.0045, 5, false),
        trimMat
      );
      bodyGroup.add(hoodSeam);
    });

    const cowlPlenum = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.026, 0.11), trimMat);
    cowlPlenum.position.set(0, 0.905, 0.78);
    bodyGroup.add(cowlPlenum);

    [
      [0.24, 0.923, 0.77, 0.14],
      [-0.28, 0.921, 0.75, 0.18],
    ].forEach(([wx, wy, wz, rot]) => {
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.012, 0.016), trimMat);
      wiper.position.set(wx, wy, wz);
      wiper.rotation.y = rot;
      bodyGroup.add(wiper);
    });

    // Rear Decklid Trunk Shutline (aligned flush to rear deck surface)
    const trunkSeamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.67, 1.004, -1.78),
      new THREE.Vector3(-0.64, 0.985, -2.14),
      new THREE.Vector3(0, 1.008, -2.27),
      new THREE.Vector3(0.64, 0.985, -2.14),
      new THREE.Vector3(0.67, 1.004, -1.78),
    ]);
    bodyGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(trunkSeamCurve, 22, 0.0045, 5, false), trimMat)
    );

    // Wheel Arch Fender Liners
    const archGeo = new THREE.TorusGeometry(0.395, 0.019, 10, 32, Math.PI * 1.12);
    archGeo.rotateY(Math.PI / 2);
    [
      [-0.892, 0.34, 1.44],
      [0.892, 0.34, 1.44],
      [-0.892, 0.34, -1.44],
      [0.892, 0.34, -1.44],
    ].forEach(([x, y, z]) => {
      const arch = new THREE.Mesh(archGeo, trimMat);
      arch.position.set(x, y, z);
      bodyGroup.add(arch);
    });

    // Lower Side Rocker Character Crease + Door Shutlines + Flush Handles (contour-matched!)
    [-1, 1].forEach((sideSign) => {
      const rockerX = sideSign * (BODY_HALF_WIDTH * evalBodySideProfileScale(0.33) + 0.002);
      const rockerCrease = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.016, 1.84), carbonMat);
      rockerCrease.position.set(rockerX, 0.33, -0.12);
      bodyGroup.add(rockerCrease);

      const seamX = sideSign * (BODY_HALF_WIDTH * evalBodySideProfileScale(0.58) + 0.001);
      const seamFront = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.52, 0.009), trimMat);
      seamFront.position.set(seamX, 0.56, 0.75);
      seamFront.rotation.z = -sideSign * 0.04;
      const seamMid = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.54, 0.009), trimMat);
      seamMid.position.set(seamX, 0.57, -0.04);
      seamMid.rotation.z = -sideSign * 0.04;
      const seamRear = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.48, 0.009), trimMat);
      seamRear.position.set(seamX, 0.62, -0.99);
      seamRear.rotation.z = -sideSign * 0.04;
      bodyGroup.add(seamFront, seamMid, seamRear);

      const handleSkinX = sideSign * (BODY_HALF_WIDTH * evalBodySideProfileScale(0.775) + 0.003);
      [0.20, -0.66].forEach((zPos) => {
        const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.02, 0.165), trimMat);
        handleBar.position.set(handleSkinX, 0.775, zPos);
        const handleThumb = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.034, 0.044), trimMat);
        handleThumb.position.set(handleSkinX, 0.768, zPos - 0.062);
        bodyGroup.add(handleBar, handleThumb);
      });
    });

    // Two-Tone Side Mirrors + Sculpted Triangular Side Repeater Camera Blade
    [-1, 1].forEach((sideSign) => {
      const wallX = sideSign * (BODY_HALF_WIDTH * evalBodySideProfileScale(0.86));
      const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.034, 0.064), trimMat);
      stalk.position.set(wallX + sideSign * 0.035, 0.87, 0.68);
      const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.082, 0.125), bodyPaintMat);
      mirrorCap.position.set(wallX + sideSign * 0.14, 0.91, 0.65);
      mirrorCap.rotation.y = sideSign > 0 ? -0.25 : 0.25;
      const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.064, 0.012), trimMat);
      mirrorGlass.position.set(wallX + sideSign * 0.14, 0.91, 0.585);
      mirrorGlass.rotation.y = sideSign > 0 ? -0.25 : 0.25;
      bodyGroup.add(stalk, mirrorCap, mirrorGlass);

      const podWallX = sideSign * (BODY_HALF_WIDTH * evalBodySideProfileScale(0.725));
      const podSpear = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.036, 0.20), trimMat);
      podSpear.position.set(podWallX + sideSign * 0.008, 0.725, 0.93);
      podSpear.rotation.x = 0.06;
      const podWing = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.058, 0.078), trimMat);
      podWing.position.set(podWallX + sideSign * 0.008, 0.712, 0.995);
      const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.018, 12), satinChromeMat);
      lensRing.rotation.z = Math.PI / 2;
      lensRing.position.set(podWallX + sideSign * 0.02, 0.722, 0.91);
      bodyGroup.add(podSpear, podWing, lensRing);
    });

    // Tesla T Crest Badges (Surface-projected flush onto Front Hood & Rear Trunk Lid)
    const frontBadgeGrid = sampleSurfaceGrid(frontMesh, 2, 2, (u, v) => {
      const x = THREE.MathUtils.lerp(-0.04, 0.04, u);
      const z = THREE.MathUtils.lerp(2.14, 2.22, v);
      return {
        origin: new THREE.Vector3(x, 1.35, z),
        target: new THREE.Vector3(x, 0.2, z),
        fallbackPoint: new THREE.Vector3(x, 0.635, z),
      };
    });
    const fBadgeSample = evalGridSample(frontBadgeGrid, 0.5, 0.5);
    const frontCrest = buildTeslaCrestBadge(satinChromeMat);
    frontCrest.position.copy(fBadgeSample.point).addScaledVector(fBadgeSample.normal, 0.003);
    frontCrest.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fBadgeSample.normal);
    frontCrest.rotateY(Math.PI);
    bodyGroup.add(frontCrest);

    const rearBadgeGrid = sampleSurfaceGrid(rearMesh, 2, 2, (u, v) => {
      const x = THREE.MathUtils.lerp(-0.04, 0.04, u);
      const y = THREE.MathUtils.lerp(0.80, 0.87, v);
      return {
        origin: new THREE.Vector3(x, y, -2.90),
        target: new THREE.Vector3(x, y, -1.80),
        fallbackPoint: new THREE.Vector3(x, y, -2.37),
      };
    });
    const rBadgeSample = evalGridSample(rearBadgeGrid, 0.5, 0.5);
    const rearCrest = buildTeslaCrestBadge(satinChromeMat);
    rearCrest.position.copy(rBadgeSample.point).addScaledVector(rBadgeSample.normal, 0.004);
    rearCrest.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), rBadgeSample.normal);
    bodyGroup.add(rearCrest);

    // Subtle Front Tow-Hook Cap Ring flush on front bumper
    const towGrid = sampleSurfaceGrid(frontMesh, 2, 2, (u, v) => {
      const x = THREE.MathUtils.lerp(0.39, 0.45, u);
      const y = THREE.MathUtils.lerp(0.42, 0.48, v);
      const zEst = 2.34 - x * x * 0.22;
      const target = new THREE.Vector3(0, y, 1.44);
      const out = new THREE.Vector3(x, 0, zEst - 1.44).normalize();
      return {
        origin: target.clone().addScaledVector(out, 1.8),
        target,
        fallbackPoint: new THREE.Vector3(x, y, zEst),
      };
    });
    const towSample = evalGridSample(towGrid, 0.5, 0.5);
    const towCap = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.026, 18), trimMat);
    towCap.position.copy(towSample.point).addScaledVector(towSample.normal, 0.002);
    towCap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), towSample.normal);
    bodyGroup.add(towCap);
  }

  // ------------------------------------------------------------------
  // 1D. Surface-Locked Sleek Model 3 Highland Headlights (ZERO float / ZERO gap!)
  // ------------------------------------------------------------------
  [-1, 1].forEach((sideSign) => {
    const hlGrid = sampleSurfaceGrid(frontMesh, 16, 4, (u, v) => {
      // u: 0 (sharp inner nose tip) -> 1 (swept outer fender wing)
      const x = sideSign * THREE.MathUtils.lerp(0.36, 0.74, u);
      const yCenter = THREE.MathUtils.lerp(0.568, 0.632, Math.pow(u, 0.85));
      const bladeArch = Math.sin(Math.pow(u, 0.72) * Math.PI);
      const halfH = 0.008 + 0.022 * bladeArch;
      const y = yCenter + (v - 0.5) * 2 * halfH;
      const zEst = 2.28 - x * x * 0.42;
      const target = new THREE.Vector3(0, y - 0.02, 1.44);
      const out = new THREE.Vector3(x, 0.06, zEst - 1.44).normalize();
      return {
        origin: new THREE.Vector3(0, y, 1.44).addScaledVector(out, 1.6),
        target,
        fallbackPoint: new THREE.Vector3(x, y, zEst),
      };
    });

    // Dark recessed bezel embedded 3.6cm inside front fender & rising 3.5mm proud
    bodyGroup.add(buildSurfaceMappedBox(hlGrid, 0, 1, 0, 1, 14, 3, 0.036, 0.0035, trimMat, 0.3));
    // Translucent outer aerodynamic lens cover flush over housing
    const lensMesh = buildSurfaceMappedBox(hlGrid, 0.01, 0.99, 0.02, 0.98, 14, 3, 0.004, 0.0095, glassMat, 0.25);
    lensMesh.renderOrder = 2;
    bodyGroup.add(lensMesh);
    // Sweeping J-blade LED daytime running light strip along bottom edge
    bodyGroup.add(
      buildSurfaceMappedBox(hlGrid, 0.05, 0.96, 0.08, 0.30, 12, 1, 0.015, 0.007, headlightMat)
    );
    // Outer amber side-marker accent
    bodyGroup.add(
      buildSurfaceMappedBox(hlGrid, 0.78, 0.95, 0.36, 0.68, 4, 1, 0.014, 0.0065, amberTurnMat)
    );

    // Dual recessed projector optics oriented along exact local surface normal
    [0.42, 0.62].forEach((uProj) => {
      const ps = evalGridSample(hlGrid, uProj, 0.58);
      const proj = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.026, 14),
        headlightMat
      );
      proj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ps.normal);
      proj.position.copy(ps.point).addScaledVector(ps.normal, 0.001);
      bodyGroup.add(proj);
    });
  });

  // ------------------------------------------------------------------
  // 1E. Surface-Locked Wrap-Around C-Claw Rear Taillights (ZERO float at corners!)
  // ------------------------------------------------------------------
  [-1, 1].forEach((sideSign) => {
    const tlGrid = sampleSurfaceGrid(rearMesh, 16, 5, (u, v) => {
      // Polar sweep around rear quarter center (0, y, -1.56): from rear trunk face to side quarter flank
      const theta = THREE.MathUtils.lerp(0.56, 1.18, u);
      const y = THREE.MathUtils.lerp(0.775, 0.86, v);
      const target = new THREE.Vector3(0, y, -1.56);
      const origin = new THREE.Vector3(
        sideSign * Math.sin(theta) * 1.8,
        y + 0.02,
        -1.56 - Math.cos(theta) * 1.8
      );
      return {
        origin,
        target,
        fallbackPoint: new THREE.Vector3(sideSign * THREE.MathUtils.lerp(0.42, 0.74, u), y, -2.22),
      };
    });

    // Dark wrap-around taillight housing embedded 3.8cm deep into rear quarter
    bodyGroup.add(buildSurfaceMappedBox(tlGrid, 0, 1, 0, 1, 14, 4, 0.038, 0.004, trimMat, 0.25));
    // Top horizontal red claw arm
    bodyGroup.add(
      buildSurfaceMappedBox(tlGrid, 0.04, 0.96, 0.74, 0.94, 14, 1, 0.014, 0.009, taillightMat)
    );
    // Bottom horizontal red claw arm
    bodyGroup.add(
      buildSurfaceMappedBox(tlGrid, 0.12, 0.96, 0.06, 0.26, 12, 1, 0.014, 0.009, taillightMat)
    );
    // Outer vertical C-connector wrapping cleanly around the rear corner onto the flank
    bodyGroup.add(
      buildSurfaceMappedBox(tlGrid, 0.80, 0.96, 0.06, 0.94, 3, 4, 0.014, 0.0095, taillightMat)
    );
    // Inner amber indicator slit
    bodyGroup.add(
      buildSurfaceMappedBox(tlGrid, 0.06, 0.68, 0.43, 0.57, 10, 1, 0.014, 0.0085, amberTurnMat)
    );
  });

  root.add(bodyGroup);

  // ------------------------------------------------------------------
  // 2. Sculpted Glasshouse Canopy WITH Flush Roof Side Rails & 3-Bay Arches
  //    (All curved from shared evalGlassSurface so zero floating or gaps!)
  // ------------------------------------------------------------------
  const glassGroup = new THREE.Group();

  // Exact Fastback Greenhouse Profile (peak height = 1.44m exact)
  const glassShape = new THREE.Shape();
  const roofSampleCount = 34;
  glassShape.moveTo(-0.78, 0.855);
  for (let i = 0; i <= roofSampleCount; i++) {
    const zSample = THREE.MathUtils.lerp(0.78, -1.96, i / roofSampleCount);
    glassShape.lineTo(-zSample, evalGlassRoofBaseY(zSample));
  }
  glassShape.lineTo(1.76, 0.93);
  glassShape.lineTo(-0.74, 0.855);
  glassShape.closePath();

  const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
    depth: 1.44,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: GLASS_BEVEL_SIZE,
    bevelSegments: 5,
    curveSegments: 24,
  });
  glassGeo.translate(0, 0, -0.72);
  glassGeo.rotateY(Math.PI / 2);
  sculptHighlandGlassCanopy(glassGeo, GLASS_HALF_WIDTH);

  const cabinGlass = new THREE.Mesh(glassGeo, glassMat);
  cabinGlass.renderOrder = 3;
  glassGroup.add(cabinGlass);

  // Body-Colored Structural Roof Side Rails + Swept A/C-Pillars (twist-free & locked onto evalGlassSurface)
  [-1, 1].forEach((side) => {
    const railGeo = new THREE.BoxGeometry(0.056, 0.032, 2, 1, 1, 36);
    const rPos = railGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < rPos.count; i++) {
      const vx = rPos.getX(i);
      const vy = rPos.getY(i);
      const vz = rPos.getZ(i); // -1..+1
      const zWorld = THREE.MathUtils.lerp(-1.94, 0.77, (vz + 1) * 0.5);
      const pt = evalGlassSurface(zWorld, side * 0.99);
      rPos.setXYZ(i, pt.x + vx, pt.y + vy + 0.004, pt.z);
    }
    rPos.needsUpdate = true;
    railGeo.computeVertexNormals();
    const paintedRail = new THREE.Mesh(railGeo, bodyPaintMat);
    paintedRail.castShadow = true;
    glassGroup.add(paintedRail);

    // Matte-black DLO Beltline Window Trim & B-Pillar Divider
    const beltCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.755, 0.87, 0.72),
      new THREE.Vector3(side * 0.76, 0.895, -0.05),
      new THREE.Vector3(side * 0.76, 0.925, -1.02),
      new THREE.Vector3(side * 0.74, 0.96, -1.56),
    ]);
    glassGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 18, 0.013, 6, false), trimMat)
    );

    const bBot = new THREE.Vector3(side * 0.755, 0.895, -0.05);
    const bTop = evalGlassSurface(-0.05, side * 0.985);
    const bMid = bBot.clone().lerp(bTop, 0.5);
    const bLen = bBot.distanceTo(bTop);
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.026, bLen, 0.105), trimMat);
    bPillar.position.copy(bMid);
    bPillar.rotation.z = Math.atan2(bBot.x - bTop.x, bTop.y - bBot.y);
    glassGroup.add(bPillar);
  });

  // 3-Bay Panoramic Roof Arches locked flush onto evalGlassSurface (Zero Frenet twist, zero float!)
  glassGroup.add(buildArchedRoofBar(0.34, 0.055, 0.022, 0.97, 0.004, trimMat));
  glassGroup.add(buildArchedRoofBar(-0.22, 0.13, 0.026, 0.98, 0.006, bodyPaintMat));
  glassGroup.add(buildArchedRoofBar(-0.22, 0.15, 0.018, 0.97, 0.001, trimMat));
  glassGroup.add(buildArchedRoofBar(-1.66, 0.055, 0.02, 0.95, 0.003, trimMat));

  const chmslPt = evalGlassSurface(-1.66, 0);
  const chmslStrip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.022), taillightMat);
  chmslStrip.position.set(0, chmslPt.y + 0.006, -1.66);
  glassGroup.add(chmslStrip);

  // Single Clean Teardrop Triple-Camera Windshield Pod + Interior Mirror (tucked cleanly inside top windshield!)
  const camPodPt = evalGlassSurface(0.35, 0);
  const camTeardropPod = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.075, 0.085), trimMat);
  camTeardropPod.position.set(0, camPodPt.y - 0.045, 0.36);
  camTeardropPod.rotation.x = -0.52;
  const mirrorStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.065, 8), trimMat);
  mirrorStalk.position.set(0, camPodPt.y - 0.08, 0.31);
  mirrorStalk.rotation.x = 0.35;
  const rearviewMirror = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.046, 0.022), trimMat);
  rearviewMirror.position.set(0, camPodPt.y - 0.105, 0.28);
  glassGroup.add(camTeardropPod, mirrorStalk, rearviewMirror);

  root.add(glassGroup);

  // ------------------------------------------------------------------
  // 3. Detailed Two-Tone Luxury Interior Cabin (Cleanly Inside Hollow Cockpit)
  // ------------------------------------------------------------------
  const interiorGroup = new THREE.Group();
  if (detailed) {
    const carpetMat = new THREE.MeshStandardMaterial({ color: 0x111722, roughness: 0.88 });
    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.38,
      metalness: 0.04,
    });
    const bolsterMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.48,
    });
    const ambientLedMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.8,
    });

    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.04, 1.66), carpetMat);
    cabinFloor.position.set(0, 0.36, -0.12);
    interiorGroup.add(cabinFloor);

    const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.36, 0.03), carpetMat);
    firewall.position.set(0, 0.54, 0.705);
    interiorGroup.add(firewall);

    const brakePedal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 0.015), satinChromeMat);
    brakePedal.position.set(0.32, 0.45, 0.65);
    brakePedal.rotation.x = -0.35;
    const accelPedal = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.095, 0.015), satinChromeMat);
    accelPedal.position.set(0.22, 0.44, 0.65);
    accelPedal.rotation.x = -0.4;
    interiorGroup.add(brakePedal, accelPedal);

    const centerConsole = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 1.14), carbonMat);
    centerConsole.position.set(0, 0.49, 0.0);
    interiorGroup.add(centerConsole);

    const armrest = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.44), leatherMat);
    armrest.position.set(0, 0.615, -0.26);
    interiorGroup.add(armrest);

    [0.04, 0.14].forEach((cz) => {
      const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 8, 16), satinChromeMat);
      cupRim.rotation.x = Math.PI / 2;
      cupRim.position.set(0, 0.603, cz);
      interiorGroup.add(cupRim);
    });

    const chargePad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.22), trimMat);
    chargePad.position.set(0, 0.595, 0.31);
    chargePad.rotation.x = 0.25;
    interiorGroup.add(chargePad);

    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.15, 0.28), carbonMat);
    dash.position.set(0, 0.685, 0.565);
    interiorGroup.add(dash);

    const ambientStrip = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.012, 0.015), ambientLedMat);
    ambientStrip.position.set(0, 0.745, 0.415);
    interiorGroup.add(ambientStrip);

    const screenTex = createInfotainmentTexture();
    const screenPivot = new THREE.Group();
    screenPivot.position.set(0, 0.76, 0.39);
    screenPivot.rotation.x = 0.16;
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.02), trimMat);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.33, 0.195),
      new THREE.MeshBasicMaterial({ map: screenTex })
    );
    screen.position.set(0, 0, -0.012);
    screen.rotation.y = Math.PI;
    screenPivot.add(screenFrame, screen);
    interiorGroup.add(screenPivot);

    const rearScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.15, 0.095),
      new THREE.MeshBasicMaterial({ map: screenTex })
    );
    rearScreen.position.set(0, 0.52, -0.575);
    rearScreen.rotation.y = Math.PI;
    interiorGroup.add(rearScreen);

    const steeringCol = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.035, 0.18, 12), trimMat);
    steeringCol.rotation.x = Math.PI / 2 + 0.28;
    steeringCol.position.set(0.34, 0.72, 0.44);

    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(0.34, 0.75, 0.36);
    wheelGroup.rotation.x = 0.32;
    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.017, 10, 24), trimMat);
    const wheelHub = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.048, 0.024), satinChromeMat);
    const wheelSpokeDown = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.09, 0.018), satinChromeMat);
    wheelSpokeDown.position.set(0, -0.055, 0);
    wheelGroup.add(wheelRing, wheelHub, wheelSpokeDown);
    interiorGroup.add(steeringCol, wheelGroup);

    [
      [-0.34, 0.38, 0.02],
      [0.34, 0.38, 0.02],
      [-0.34, 0.38, -0.66],
      [0.34, 0.38, -0.66],
    ].forEach(([sx, sy, sz]) => {
      const seatGroup = new THREE.Group();
      seatGroup.position.set(sx, sy, sz);

      const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.38), leatherMat);
      seatBase.position.set(0, 0.04, 0);
      const bolsterL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.36), bolsterMat);
      bolsterL.position.set(-0.175, 0.06, 0);
      const bolsterR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.36), bolsterMat);
      bolsterR.position.set(0.175, 0.06, 0);
      seatGroup.add(seatBase, bolsterL, bolsterR);

      const backPivot = new THREE.Group();
      backPivot.position.set(0, 0.08, -0.16);
      backPivot.rotation.x = -0.22;

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.41, 0.082), leatherMat);
      backrest.position.set(0, 0.205, 0);
      const backWingL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 0.095), bolsterMat);
      backWingL.position.set(-0.17, 0.2, 0.015);
      const backWingR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 0.095), bolsterMat);
      backWingR.position.set(0.17, 0.2, 0.015);
      const backShell = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.39, 0.025), carbonMat);
      backShell.position.set(0, 0.205, -0.046);
      const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.075), leatherMat);
      headrest.position.set(0, 0.47, 0);

      backPivot.add(backrest, backWingL, backWingR, backShell, headrest);
      seatGroup.add(backPivot);

      interiorGroup.add(seatGroup);
    });
  }
  root.add(interiorGroup);

  // ------------------------------------------------------------------
  // 4. Four Highland 19" Nova/Photon 10-Spoke Alloy Wheels + Calipers
  //    Wheelbase = 2.88m (+1.44 front, -1.44 rear), Tire Radius = 0.34m
  // ------------------------------------------------------------------
  const wheels: THREE.Group[] = [];
  const wheelCoords: [number, number, number][] = [
    [-0.815, 0.34, 1.44],
    [0.815, 0.34, 1.44],
    [-0.815, 0.34, -1.44],
    [0.815, 0.34, -1.44],
  ];

  const tirePts = [
    new THREE.Vector2(0.24, -0.118),
    new THREE.Vector2(0.315, -0.122),
    new THREE.Vector2(0.338, -0.09),
    new THREE.Vector2(0.342, 0),
    new THREE.Vector2(0.338, 0.09),
    new THREE.Vector2(0.315, 0.122),
    new THREE.Vector2(0.24, 0.118),
    new THREE.Vector2(0.24, -0.118),
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 32);
  tireGeo.rotateZ(Math.PI / 2);

  const barrelGeo = new THREE.CylinderGeometry(0.242, 0.242, 0.22, 28, 1, true);
  barrelGeo.rotateZ(Math.PI / 2);
  const rimLipGeo = new THREE.TorusGeometry(0.238, 0.015, 10, 32);
  rimLipGeo.rotateY(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.13, 18);
  hubGeo.rotateZ(Math.PI / 2);
  const rotorGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.03, 24);
  rotorGeo.rotateZ(Math.PI / 2);
  const spokeBackGeo = new THREE.BoxGeometry(0.022, 0.2, 0.034);
  const spokeFaceGeo = new THREE.BoxGeometry(0.012, 0.2, 0.018);
  const caliperGeo = new THREE.BoxGeometry(0.075, 0.145, 0.105);

  wheelCoords.forEach(([x, y, z]) => {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(x, y, z);
    const sideSign = Math.sign(x);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    wheelGroup.add(tire);

    wheelGroup.add(new THREE.Mesh(barrelGeo, rimMat));

    const outerLip = new THREE.Mesh(rimLipGeo, spokeMachinedMat);
    outerLip.position.x = sideSign * 0.11;
    wheelGroup.add(outerLip);

    const rotor = new THREE.Mesh(rotorGeo, rotorMat);
    rotor.position.x = -sideSign * 0.02;
    wheelGroup.add(rotor);

    const hub = new THREE.Mesh(hubGeo, trimMat);
    hub.position.x = sideSign * 0.055;
    wheelGroup.add(hub);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.02, 16),
      spokeMachinedMat
    );
    cap.rotation.z = Math.PI / 2;
    cap.position.x = sideSign * 0.118;
    wheelGroup.add(cap);

    // 5 Twin-Spoke ("5-V / 10-Spoke Sport") Alloy Wheels matching Side Blueprint!
    for (let cluster = 0; cluster < 5; cluster++) {
      const baseAngle = (cluster * Math.PI * 2) / 5;
      [-0.22, 0.22].forEach((vSplit) => {
        const spokeAngle = baseAngle + vSplit * 0.55;
        const radialDist = 0.138;
        const spokeBack = new THREE.Mesh(spokeBackGeo, rimMat);
        spokeBack.position.set(
          sideSign * 0.088,
          Math.cos(spokeAngle) * radialDist,
          Math.sin(spokeAngle) * radialDist
        );
        spokeBack.rotation.x = spokeAngle + vSplit * 0.55;
        wheelGroup.add(spokeBack);

        const spokeFace = new THREE.Mesh(spokeFaceGeo, spokeMachinedMat);
        spokeFace.position.set(
          sideSign * 0.102,
          Math.cos(spokeAngle) * radialDist,
          Math.sin(spokeAngle) * radialDist
        );
        spokeFace.rotation.x = spokeAngle + vSplit * 0.55;
        wheelGroup.add(spokeFace);
      });
    }

    const caliper = new THREE.Mesh(caliperGeo, caliperMat);
    caliper.position.set(sideSign * 0.01, 0.06, -0.14);
    wheelGroup.add(caliper);

    root.add(wheelGroup);
    wheels.push(wheelGroup);
  });

  // ------------------------------------------------------------------
  // 5. 4680 Structural Battery Pack + Busbars
  // ------------------------------------------------------------------
  const batteryGroup = new THREE.Group();
  const packFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.105, 2.42),
    new THREE.MeshStandardMaterial({ color: 0x1a2230, metalness: 0.72, roughness: 0.35 })
  );
  packFrame.position.set(0, 0.22, 0);
  batteryGroup.add(packFrame);

  const batteryCellsMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.75,
    metalness: 0.65,
    roughness: 0.22,
  });

  const cellGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.088, 10);
  const cols = 12;
  const rows = 20;
  const cellsInstanced = new THREE.InstancedMesh(cellGeo, batteryCellsMat, cols * rows);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dummy.position.set(-0.57 + c * 0.103, 0.245, -1.02 + r * 0.107);
      dummy.updateMatrix();
      cellsInstanced.setMatrixAt(idx++, dummy.matrix);
    }
  }
  cellsInstanced.instanceMatrix.needsUpdate = true;
  cellsInstanced.computeBoundingSphere();
  batteryGroup.add(cellsInstanced);

  if (detailed) {
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.9,
      roughness: 0.22,
    });
    [-0.67, 0.67].forEach((x) => {
      const busbar = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.028, 2.16), copperMat);
      busbar.position.set(x, 0.285, 0);
      batteryGroup.add(busbar);
    });
  }
  root.add(batteryGroup);

  // ------------------------------------------------------------------
  // 6. Dual Electric Motors + Octovalve Thermal Loop + HV Cables
  // ------------------------------------------------------------------
  const motorsGroup = new THREE.Group();
  const motorMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.88,
    roughness: 0.24,
  });
  const frontMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.56, 20), motorMat);
  frontMotor.rotation.z = Math.PI / 2;
  frontMotor.position.set(0, 0.34, 1.44);
  motorsGroup.add(frontMotor);

  const rearMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.66, 20), motorMat);
  rearMotor.rotation.z = Math.PI / 2;
  rearMotor.position.set(0, 0.35, -1.44);
  motorsGroup.add(rearMotor);

  const thermalLoopMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0284c7,
    emissiveIntensity: 0.8,
    roughness: 0.3,
  });

  if (detailed) {
    const octovalve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.18, 8),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.25 })
    );
    octovalve.position.set(-0.28, 0.43, 1.68);
    motorsGroup.add(octovalve);

    const thermalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.28, 0.43, 1.68),
      new THREE.Vector3(-0.32, 0.36, 1.2),
      new THREE.Vector3(-0.55, 0.3, 0.8),
      new THREE.Vector3(-0.55, 0.3, -0.9),
      new THREE.Vector3(0.55, 0.3, -0.9),
      new THREE.Vector3(0.55, 0.3, 0.8),
      new THREE.Vector3(-0.22, 0.43, 1.62),
    ]);
    motorsGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(thermalCurve, 48, 0.02, 8, false), thermalLoopMat)
    );

    const hvMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 });
    const hvCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.16, 0.32, -1.05),
      new THREE.Vector3(0.18, 0.36, -1.35),
      new THREE.Vector3(0.05, 0.4, -1.44),
    ]);
    motorsGroup.add(new THREE.Mesh(new THREE.TubeGeometry(hvCurve, 16, 0.02, 8, false), hvMat));
  }
  root.add(motorsGroup);

  // ------------------------------------------------------------------
  // 7. Full Detailed HW4 Dual-SoC FSD Computer
  // ------------------------------------------------------------------
  const hw4Group = new THREE.Group();
  const pcbTex = createHw4PcbTexture();
  const hw4BoardMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    metalness: 0.45,
    roughness: 0.42,
  });

  const carrierTray = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.025, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.28 })
  );
  carrierTray.position.set(0, 0.62, 1.06);
  hw4Group.add(carrierTray);

  const hw4Board = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.44), hw4BoardMat);
  hw4Board.position.set(0, 0.648, 1.06);
  hw4Group.add(hw4Board);

  const hw4GlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 2.0,
    metalness: 0.75,
    roughness: 0.16,
  });

  [-0.145, 0.145].forEach((xOffset) => {
    const substrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.022, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x065f46, metalness: 0.4, roughness: 0.4 })
    );
    substrate.position.set(xOffset, 0.674, 1.06);
    hw4Group.add(substrate);

    const ihsFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.028, 0.14),
      satinChromeMat
    );
    ihsFrame.position.set(xOffset, 0.69, 1.06);
    hw4Group.add(ihsFrame);

    const neuralCore = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.032, 0.095), hw4GlowMat);
    neuralCore.position.set(xOffset, 0.694, 1.06);
    hw4Group.add(neuralCore);
  });

  if (detailed) {
    const ramMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 });
    [-0.145, 0.145].forEach((xChip) => {
      [-0.135, 0.135].forEach((zRam) => {
        [-0.045, 0.045].forEach((xRam) => {
          const ram = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.018, 0.035), ramMat);
          ram.position.set(xChip + xRam, 0.67, 1.06 + zRam);
          hw4Group.add(ram);
        });
      });
    });

    [-0.275, 0.275].forEach((xFin) => {
      for (let f = -3; f <= 3; f++) {
        const fin = new THREE.Mesh(
          new THREE.BoxGeometry(0.042, 0.055, 0.015),
          satinChromeMat
        );
        fin.position.set(xFin, 0.686, 1.06 + f * 0.048);
        hw4Group.add(fin);
      }
    });

    const fakraMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      metalness: 0.6,
      roughness: 0.3,
    });
    for (let c = 0; c < 8; c++) {
      const port = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.036, 0.05), fakraMat);
      port.position.set(-0.21 + c * 0.06, 0.678, 0.86);
      hw4Group.add(port);
    }
  }
  root.add(hw4Group);

  // ------------------------------------------------------------------
  // 8. 8-Camera Surround Vision Cones & Lens Beacons (Front = +Z)
  // ------------------------------------------------------------------
  const cameraConesGroup = new THREE.Group();
  const cameraBeaconsGroup = new THREE.Group();

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 2.5,
  });
  const beaconGeo = new THREE.SphereGeometry(0.024, 12, 12);
  const frontCamY = camPodPt.y - 0.045;

  const cameraCoords: [number, number, number][] = [
    [-0.04, frontCamY, 0.40],
    [0, frontCamY, 0.40],
    [0.04, frontCamY, 0.40],
    [-0.71, 1.13, -0.05],
    [0.71, 1.13, -0.05],
    [-0.955, 0.725, 0.91],
    [0.955, 0.725, 0.91],
    [0, 0.75, -2.35],
  ];

  cameraCoords.forEach(([cx, cy, cz]) => {
    const lens = new THREE.Mesh(beaconGeo, beaconMat);
    lens.position.set(cx, cy, cz);
    cameraBeaconsGroup.add(lens);
  });
  root.add(cameraBeaconsGroup);

  if (options?.withVisionCones !== false) {
    const coneTex = createVisionConeTexture();
    const coneMatFront = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      map: coneTex,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const coneMatNarrow = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      map: coneTex,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const coneMatSide = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      map: coneTex,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const addVisionCone = (
      pos: [number, number, number],
      rotY: number,
      rotX: number,
      length: number,
      radius: number,
      mat: THREE.Material,
      withEdgeRing = false
    ) => {
      const geo = new THREE.ConeGeometry(radius, length, 24, 1, true);
      geo.translate(0, -length / 2, 0);
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      mesh.rotation.order = 'YXZ';
      mesh.rotation.y = rotY;
      mesh.rotation.x = rotX;
      cameraConesGroup.add(mesh);

      if (withEdgeRing) {
        const ringGeo = new THREE.RingGeometry(radius * 0.985, radius, 28);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.34,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.set(0, 0, length);
        mesh.add(ring);
      }
    };

    addVisionCone([0, 1.25, 0.39], 0, 0.08, 3.8, 0.72, coneMatNarrow, true);
    addVisionCone([0, 1.25, 0.39], 0, 0.1, 2.75, 1.45, coneMatFront, true);
    addVisionCone([0, 1.25, 0.39], 0, 0.12, 1.75, 1.85, coneMatSide);

    addVisionCone([-0.71, 1.13, -0.04], -Math.PI * 0.36, 0.1, 2.4, 0.95, coneMatSide);
    addVisionCone([0.71, 1.13, -0.04], Math.PI * 0.36, 0.1, 2.4, 0.95, coneMatSide);

    addVisionCone([-0.955, 0.725, 0.91], -Math.PI * 0.82, 0.06, 2.5, 0.82, coneMatSide);
    addVisionCone([0.955, 0.725, 0.91], Math.PI * 0.82, 0.06, 2.5, 0.82, coneMatSide);

    addVisionCone([0, 0.75, -2.35], Math.PI, 0.08, 2.6, 1.05, coneMatSide, true);
  }
  root.add(cameraConesGroup);

  if (options?.scale) {
    root.scale.setScalar(options.scale);
  }

  return {
    root,
    bodyGroup,
    glassGroup,
    cabinGlass,
    interiorGroup,
    batteryGroup,
    motorsGroup,
    hw4Group,
    cameraConesGroup,
    cameraBeaconsGroup,
    wheels,
    bodyPaintMat,
    headlightMat,
    taillightMat,
    batteryCellsMat,
    hw4GlowMat,
    thermalLoopMat,
  };
}
