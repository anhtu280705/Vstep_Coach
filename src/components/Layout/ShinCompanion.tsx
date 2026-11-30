import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useApp } from '../../context/AppContext';

const CANVAS_PX = 164;
const VIEWPORT_PAD = 18;
const CURSOR_OFFSET = 78;
const MAX_SPEED = 320;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function createPajamaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#edf1f7';
  ctx.fillRect(0, 0, 512, 256);

  // Note: Three.js LatheGeometry maps u=0 / u=1 (x=0 / x=512) to +Z (front center)
  const motifs = [
    // Front (+Z, wrapping around x=0/512)
    { type: 'circle', color: '#22c55e', x: 468, y: 120, r: 22 },
    { type: 'triangle', color: '#ef4444', x: 44, y: 128, r: 24 },
    { type: 'rect', color: '#facc15', x: 506, y: 184, r: 19 },
    { type: 'rect', color: '#facc15', x: -6, y: 184, r: 19 },
    // Sides & Back
    { type: 'rect', color: '#facc15', x: 118, y: 158, r: 21 },
    { type: 'triangle', color: '#ef4444', x: 186, y: 92, r: 23 },
    { type: 'circle', color: '#22c55e', x: 256, y: 132, r: 24 },
    { type: 'rect', color: '#facc15', x: 318, y: 174, r: 20 },
    { type: 'triangle', color: '#ef4444', x: 392, y: 112, r: 22 },
  ];

  for (const m of motifs) {
    ctx.fillStyle = m.color;
    ctx.strokeStyle = '#1f232c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (m.type === 'circle') {
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    } else if (m.type === 'rect') {
      ctx.roundRect(m.x - m.r, m.y - m.r, m.r * 2, m.r * 2, 4);
    } else {
      ctx.moveTo(m.x, m.y - m.r);
      ctx.lineTo(m.x + m.r, m.y + m.r * 0.85);
      ctx.lineTo(m.x - m.r, m.y + m.r * 0.85);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createPillowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#bae8da';
  ctx.fillRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 22, 128, 128, 96);
  grad.addColorStop(0, '#fde68a');
  grad.addColorStop(0.65, '#f5f0c8');
  grad.addColorStop(1, '#bae8da');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(128, 128, 86, 104, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBlushTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(244, 114, 148, 0.55)');
  grad.addColorStop(0.6, 'rgba(244, 114, 148, 0.20)');
  grad.addColorStop(1, 'rgba(244, 114, 148, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createZzzTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '700 40px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.strokeText(label, 32, 34);
  ctx.fillStyle = '#93c5fd';
  ctx.fillText(label, 32, 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Interactive 3D Three.js companion: sleepy Shin-chan holding a frilly pillow,
 * steering fluidly toward the user's cursor with natural 3D turning, look-at
 * head tracking, jog lean, click hops, and sleepy dozing.
 */
export const ShinCompanion: React.FC = () => {
  const { state } = useApp();
  const showCompanion = state.settings.showDragon;
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!showCompanion || !host) return undefined;

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(CANVAS_PX, CANVAS_PX);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = `${CANVAS_PX}px`;
    renderer.domElement.style.height = `${CANVAS_PX}px`;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();
    disposables.push(envRT);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 1.02, 4.65);
    camera.lookAt(0, 0.84, 0);

    // 3-point soft vinyl studio lighting
    const hemi = new THREE.HemisphereLight('#fff7ed', '#94a3b8', 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff8ee', 1.45);
    keyLight.position.set(2.5, 4.2, 3.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#93c5fd', 1.15);
    rimLight.position.set(-2.8, 2.2, -2.5);
    scene.add(rimLight);

    // Shared vinyl/clay materials
    const skinMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#f8cba8',
        roughness: 0.56,
        metalness: 0,
        clearcoat: 0.14,
        clearcoatRoughness: 0.5,
      })
    );
    const hairMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#1b1b20',
        roughness: 0.65,
        metalness: 0.02,
        clearcoat: 0.12,
      })
    );
    const darkFeatureMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#141418',
        roughness: 0.18,
        clearcoat: 0.5,
      })
    );
    const catchlightMat = track(new THREE.MeshBasicMaterial({ color: '#ffffff' }));

    const pajamaTex = track(createPajamaTexture());
    const pajamaMat = track(
      new THREE.MeshPhysicalMaterial({
        map: pajamaTex,
        roughness: 0.78,
        metalness: 0,
        clearcoat: 0.05,
      })
    );
    const whiteCottonMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#edf1f7',
        roughness: 0.78,
      })
    );
    const pillowTex = track(createPillowTexture());
    const pillowMat = track(
      new THREE.MeshPhysicalMaterial({
        map: pillowTex,
        roughness: 0.72,
        clearcoat: 0.06,
      })
    );
    const ruffleMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#b2e5d6',
        roughness: 0.72,
      })
    );
    const outlineMat = track(
      new THREE.MeshBasicMaterial({
        color: '#27272e',
        side: THREE.BackSide,
      })
    );

    // Ground Contact Shadow (follows root X/Z, shrinks during hop)
    const shadowTex = track(createShadowTexture());
    const shadowMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    const shadowGeo = track(new THREE.PlaneGeometry(1.15, 1.15));
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.01;
    scene.add(shadowMesh);

    // Character Rig Hierarchy
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const bodyPivot = new THREE.Group();
    rootGroup.add(bodyPivot);

    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.44, 0);
    bodyPivot.add(torsoGroup);

    // Pajama torso (chibi cozy A-line Lathe)
    const torsoPts = [
      new THREE.Vector2(0.0, 0.01),
      new THREE.Vector2(0.24, 0.02),
      new THREE.Vector2(0.28, 0.18),
      new THREE.Vector2(0.25, 0.42),
      new THREE.Vector2(0.21, 0.56),
      new THREE.Vector2(0.0, 0.58),
    ];
    const torsoGeo = track(new THREE.LatheGeometry(torsoPts, 32));
    const torsoMesh = new THREE.Mesh(torsoGeo, pajamaMat);
    torsoMesh.scale.set(1.04, 1, 0.88);
    torsoGroup.add(torsoMesh);

    const torsoOutline = new THREE.Mesh(torsoGeo, outlineMat);
    torsoOutline.scale.set(1.09, 1.03, 0.93);
    torsoOutline.position.y = -0.008;
    torsoGroup.add(torsoOutline);

    // Soft pajama shorts pelvis cap
    const pelvisGeo = track(new THREE.SphereGeometry(0.26, 28, 20));
    const pelvisMesh = new THREE.Mesh(pelvisGeo, pajamaMat);
    pelvisMesh.scale.set(1.02, 0.52, 0.86);
    pelvisMesh.position.set(0, 0.02, 0);
    torsoGroup.add(pelvisMesh);

    // Articulated Legs
    const cuffGeo = track(new THREE.CylinderGeometry(0.105, 0.12, 0.17, 20));
    const calfGeo = track(new THREE.CapsuleGeometry(0.062, 0.11, 8, 16));
    const footGeo = track(new THREE.SphereGeometry(0.086, 20, 16));

    const buildLeg = (xSign: number) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(xSign * 0.13, 0.43, 0);

      const cuff = new THREE.Mesh(cuffGeo, whiteCottonMat);
      cuff.position.y = -0.07;
      legGroup.add(cuff);
      const cuffOutline = new THREE.Mesh(cuffGeo, outlineMat);
      cuffOutline.position.y = -0.07;
      cuffOutline.scale.set(1.08, 1.04, 1.08);
      legGroup.add(cuffOutline);

      const calf = new THREE.Mesh(calfGeo, skinMat);
      calf.position.y = -0.23;
      legGroup.add(calf);

      const foot = new THREE.Mesh(footGeo, skinMat);
      foot.scale.set(0.95, 0.62, 1.35);
      foot.position.set(0, -0.37, 0.035);
      legGroup.add(foot);
      const footOutline = new THREE.Mesh(footGeo, outlineMat);
      footOutline.scale.set(1.05, 0.72, 1.44);
      footOutline.position.set(0, -0.37, 0.035);
      legGroup.add(footOutline);

      bodyPivot.add(legGroup);
      return legGroup;
    };

    const leftLeg = buildLeg(1);
    const rightLeg = buildLeg(-1);

    // Free Arm (+X, swings naturally)
    const sleeveGeo = track(new THREE.CapsuleGeometry(0.072, 0.11, 8, 16));
    const forearmGeo = track(new THREE.CapsuleGeometry(0.056, 0.13, 8, 16));
    const handGeo = track(new THREE.SphereGeometry(0.07, 18, 14));

    const leftArm = new THREE.Group();
    leftArm.position.set(0.24, 0.50, 0);
    const lSleeve = new THREE.Mesh(sleeveGeo, whiteCottonMat);
    lSleeve.position.set(0.04, -0.06, 0);
    lSleeve.rotation.z = 0.25;
    leftArm.add(lSleeve);
    const lForearm = new THREE.Mesh(forearmGeo, skinMat);
    lForearm.position.set(0.08, -0.21, 0.02);
    lForearm.rotation.z = 0.14;
    leftArm.add(lForearm);
    const lHand = new THREE.Mesh(handGeo, skinMat);
    lHand.position.set(0.09, -0.31, 0.03);
    leftArm.add(lHand);
    torsoGroup.add(leftArm);

    // Pillow-hugging Arm (-X)
    const rightArm = new THREE.Group();
    rightArm.position.set(-0.23, 0.50, 0.02);
    const rSleeve = new THREE.Mesh(sleeveGeo, whiteCottonMat);
    rSleeve.position.set(-0.05, -0.06, 0.03);
    rSleeve.rotation.z = -0.32;
    rSleeve.rotation.x = -0.25;
    rightArm.add(rSleeve);
    const rForearm = new THREE.Mesh(forearmGeo, skinMat);
    rForearm.position.set(-0.10, -0.19, 0.11);
    rForearm.rotation.z = -0.22;
    rForearm.rotation.x = -0.55;
    rightArm.add(rForearm);
    const rHand = new THREE.Mesh(handGeo, skinMat);
    rHand.scale.set(1.05, 0.9, 1.15);
    rHand.position.set(-0.13, -0.24, 0.20);
    rightArm.add(rHand);
    torsoGroup.add(rightArm);

    // Puffy Frilly 3D Pillow tucked under right arm
    const pillowGroup = new THREE.Group();
    pillowGroup.position.set(-0.33, 0.23, 0.11);
    pillowGroup.rotation.set(0.08, 0.24, 0.11);

    const pillowGeo = track(new THREE.BoxGeometry(0.19, 0.52, 0.34, 12, 16, 12));
    const pPos = pillowGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const vx = pPos.getX(i);
      const vy = pPos.getY(i);
      const vz = pPos.getZ(i);
      const ny = clamp(vy / 0.26, -1, 1);
      const nz = clamp(vz / 0.17, -1, 1);
      const puff = Math.cos(ny * Math.PI * 0.48) * Math.cos(nz * Math.PI * 0.48);
      const pinch = 0.65 + 0.35 * puff;
      pPos.setXYZ(
        i,
        vx * (0.72 + 0.68 * puff),
        vy * (0.94 + 0.06 * puff),
        vz * pinch + Math.sin(vy * 3.1) * 0.015
      );
    }
    pillowGeo.computeVertexNormals();
    const pillowMesh = new THREE.Mesh(pillowGeo, pillowMat);
    pillowGroup.add(pillowMesh);

    // Scalloped frilly border around the pillow rim
    const rufflePts: THREE.Vector3[] = [];
    const ruffleSteps = 56;
    for (let i = 0; i < ruffleSteps; i++) {
      const a = (i / ruffleSteps) * Math.PI * 2;
      const wave = Math.sin(a * 14) * 0.018;
      const ry = Math.sin(a) * (0.265 + wave);
      const rz = Math.cos(a) * (0.165 + wave);
      const rx = Math.sin(a * 14) * 0.01;
      rufflePts.push(new THREE.Vector3(rx, ry, rz));
    }
    const ruffleCurve = new THREE.CatmullRomCurve3(rufflePts, true);
    const ruffleGeo = track(new THREE.TubeGeometry(ruffleCurve, 72, 0.022, 8, true));
    const ruffleMesh = new THREE.Mesh(ruffleGeo, ruffleMat);
    pillowGroup.add(ruffleMesh);
    const pillowOutline = new THREE.Mesh(pillowGeo, outlineMat);
    pillowOutline.scale.set(1.12, 1.05, 1.07);
    pillowGroup.add(pillowOutline);
    torsoGroup.add(pillowGroup);

    // Sculpted 3D Head Group
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.58, 0.02);
    torsoGroup.add(headGroup);

    // Potato-shaped sculpted cranium + iconic puffy cheeks
    const headGeo = track(new THREE.SphereGeometry(0.41, 48, 36));
    const hPos = headGeo.attributes.position;
    for (let i = 0; i < hPos.count; i++) {
      let vx = hPos.getX(i);
      let vy = hPos.getY(i);
      let vz = hPos.getZ(i);
      const ny = vy / 0.41;
      // Narrow upper skull slightly, puff lower cheeks outward & slightly forward
      const cheekMask = Math.exp(-Math.pow((ny + 0.30) / 0.36, 2));
      const topMask = Math.max(0, ny);
      vx *= 1 - topMask * 0.08 + cheekMask * 0.18;
      vy *= 0.96;
      vz *= 0.94 + cheekMask * 0.14;
      if (vz > 0 && ny < -0.05) {
        vz += cheekMask * 0.045;
      }
      hPos.setXYZ(i, vx, vy, vz);
    }
    headGeo.computeVertexNormals();
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headMesh.position.y = 0.32;
    headGroup.add(headMesh);
    const headOutline = new THREE.Mesh(headGeo, outlineMat);
    headOutline.position.y = 0.32;
    headOutline.scale.set(1.032, 1.032, 1.032);
    headGroup.add(headOutline);

    // Velvet buzzcut hair cap (tilted smooth dome)
    const hairGeo = track(
      new THREE.SphereGeometry(0.422, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.57)
    );
    const hairPos = hairGeo.attributes.position;
    for (let i = 0; i < hairPos.count; i++) {
      const vx = hairPos.getX(i);
      const vy = hairPos.getY(i);
      const vz = hairPos.getZ(i);
      const ny = vy / 0.422;
      const topMask = Math.max(0, ny);
      hairPos.setXYZ(i, vx * (1 - topMask * 0.08), vy * 0.97, vz * 0.95);
    }
    hairGeo.computeVertexNormals();
    const hairMesh = new THREE.Mesh(hairGeo, hairMat);
    hairMesh.position.set(0, 0.325, -0.015);
    hairMesh.rotation.x = -0.34;
    headGroup.add(hairMesh);

    // Rounded chibi ears
    const earGeo = track(new THREE.SphereGeometry(0.092, 24, 18));
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, skinMat);
      ear.scale.set(0.62, 1.0, 0.72);
      ear.position.set(s * 0.415, 0.28, -0.04);
      headGroup.add(ear);
    }

    // Thick arched 3D eyebrows
    const buildBrow = (xSign: number) => {
      const pts = [
        new THREE.Vector3(xSign * 0.06, 0.44, 0.365),
        new THREE.Vector3(xSign * 0.14, 0.505, 0.368),
        new THREE.Vector3(xSign * 0.22, 0.44, 0.335),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      const tubeGeo = track(new THREE.TubeGeometry(curve, 20, 0.032, 12, false));
      const mesh = new THREE.Mesh(tubeGeo, hairMat);
      headGroup.add(mesh);

      const capGeo = track(new THREE.SphereGeometry(0.032, 12, 10));
      const cap1 = new THREE.Mesh(capGeo, hairMat);
      cap1.position.copy(pts[0]);
      const cap2 = new THREE.Mesh(capGeo, hairMat);
      cap2.position.copy(pts[2]);
      headGroup.add(cap1, cap2);
    };
    buildBrow(-1);
    buildBrow(1);

    // Sleepy 3D Eyes + Spherical Animated Eyelid Caps
    const eyeGeo = track(new THREE.SphereGeometry(0.054, 24, 18));
    const dotGeo = track(new THREE.SphereGeometry(0.014, 12, 10));
    const lidGeo = track(
      new THREE.SphereGeometry(0.060, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52)
    );
    const lashGeo = track(new THREE.TorusGeometry(0.059, 0.0075, 8, 24, Math.PI));

    const eyelids: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const eyeSocket = new THREE.Group();
      eyeSocket.position.set(s * 0.135, 0.33, 0.372);
      eyeSocket.rotation.y = s * 0.22;

      const iris = new THREE.Mesh(eyeGeo, darkFeatureMat);
      iris.scale.set(1.12, 0.88, 0.65);
      eyeSocket.add(iris);

      const catchlight = new THREE.Mesh(dotGeo, catchlightMat);
      catchlight.position.set(-0.02, 0.016, 0.032);
      eyeSocket.add(catchlight);

      const lidPivot = new THREE.Group();
      const lid = new THREE.Mesh(lidGeo, skinMat);
      lid.scale.set(1.12, 0.92, 0.72);
      lidPivot.add(lid);

      const lash = new THREE.Mesh(lashGeo, darkFeatureMat);
      lash.scale.set(1.12, 0.72, 1);
      lash.rotation.x = Math.PI / 2;
      lidPivot.add(lash);

      lidPivot.rotation.x = 0.24; // Sleepy half-closed default
      eyeSocket.add(lidPivot);
      eyelids.push(lidPivot);
      headGroup.add(eyeSocket);
    }

    // Soft rosy cheek blushes
    const blushTex = track(createBlushTexture());
    const blushMat = track(
      new THREE.MeshBasicMaterial({
        map: blushTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    const blushGeo = track(new THREE.PlaneGeometry(0.15, 0.11));
    for (const s of [-1, 1]) {
      const blush = new THREE.Mesh(blushGeo, blushMat);
      blush.position.set(s * 0.25, 0.20, 0.355);
      blush.rotation.y = s * 0.45;
      headGroup.add(blush);
    }

    // Tiny sleepy mouth
    const mouthPts = [
      new THREE.Vector3(-0.042, 0.145, 0.415),
      new THREE.Vector3(0, 0.165, 0.422),
      new THREE.Vector3(0.042, 0.145, 0.415),
    ];
    const mouthGeo = track(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mouthPts), 14, 0.011, 8, false)
    );
    const mouthMesh = new THREE.Mesh(mouthGeo, hairMat);
    headGroup.add(mouthMesh);

    // Floating Zzz sprites (visible when dozing)
    const zSprites: Array<{ sprite: THREE.Sprite; phase: number }> = [];
    const zLabels = ['z', 'Z', 'z'];
    for (let i = 0; i < 3; i++) {
      const zTex = track(createZzzTexture(zLabels[i]));
      const zMat = track(
        new THREE.SpriteMaterial({
          map: zTex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      const sprite = new THREE.Sprite(zMat);
      sprite.scale.set(0.19, 0.19, 1);
      scene.add(sprite);
      zSprites.push({ sprite, phase: i * 0.33 });
    }

    // Motion state & Spring Cursor Physics
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    const pos = {
      x: clamp(vw - 170, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - CANVAS_PX - VIEWPORT_PAD)),
      y: clamp(vh - 185, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - CANVAS_PX - VIEWPORT_PAD)),
    };
    const vel = { x: 0, y: 0 };
    const pointer = {
      x: pos.x + CANVAS_PX * 0.5 - 90,
      y: pos.y + CANVAS_PX * 0.5,
      lastMoveAt: performance.now() - 3000,
    };
    let idleTarget = { x: pos.x, y: pos.y };
    let nextIdleSwitch = 0;

    let yaw = -0.35; // Slight 3/4 friendly angle toward viewer
    let gaitPhase = 0;
    let breathPhase = 0;
    let hopY = 0;
    let hopVy = 0;
    let squash = 1;
    let startledUntil = 0;
    let blinkTimer = 3.2;
    let blinkProgress = 0;
    let lidAngle = 0.24;
    let headLookX = 0;
    let headLookY = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.lastMoveAt = performance.now();
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.lastMoveAt = performance.now();
      if (hopY <= 0.02) {
        hopVy = 2.6;
        squash = 1.16;
        startledUntil = performance.now() + 450;
      }
    };

    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      pos.x = clamp(pos.x, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vw - CANVAS_PX - VIEWPORT_PAD));
      pos.y = clamp(pos.y, VIEWPORT_PAD, Math.max(VIEWPORT_PAD, vh - CANVAS_PX - VIEWPORT_PAD));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', onResize);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Determine desired anchor around cursor (polite offset so Shin doesn't cover cursor)
      const cx = pos.x + CANVAS_PX * 0.5;
      const cy = pos.y + CANVAS_PX * 0.58;

      const idleSeconds = (now - pointer.lastMoveAt) / 1000;
      let goalX: number;
      let goalY: number;

      if (idleSeconds > 10) {
        if (now >= nextIdleSwitch) {
          idleTarget = {
            x: VIEWPORT_PAD + Math.random() * Math.max(40, vw - CANVAS_PX - VIEWPORT_PAD * 2),
            y: VIEWPORT_PAD + Math.random() * Math.max(40, vh - CANVAS_PX - VIEWPORT_PAD * 2),
          };
          nextIdleSwitch = now + 4500 + Math.random() * 3500;
        }
        goalX = idleTarget.x;
        goalY = idleTarget.y;
      } else {
        const dxToCursor = cx - pointer.x;
        const dyToCursor = cy - pointer.y;
        const dToCursor = Math.hypot(dxToCursor, dyToCursor) || 1;
        const anchorCursorX = pointer.x + (dxToCursor / dToCursor) * CURSOR_OFFSET;
        const anchorCursorY = pointer.y + (dyToCursor / dToCursor) * CURSOR_OFFSET;
        goalX = clamp(
          anchorCursorX - CANVAS_PX * 0.5,
          VIEWPORT_PAD,
          Math.max(VIEWPORT_PAD, vw - CANVAS_PX - VIEWPORT_PAD)
        );
        goalY = clamp(
          anchorCursorY - CANVAS_PX * 0.58,
          VIEWPORT_PAD,
          Math.max(VIEWPORT_PAD, vh - CANVAS_PX - VIEWPORT_PAD)
        );
      }

      const toGoalX = goalX - pos.x;
      const toGoalY = goalY - pos.y;
      const distGoal = Math.hypot(toGoalX, toGoalY);

      const desiredSpeed =
        distGoal < 8 ? 0 : Math.min(MAX_SPEED, distGoal * 2.6);
      const desiredVx = distGoal > 0.001 ? (toGoalX / distGoal) * desiredSpeed : 0;
      const desiredVy = distGoal > 0.001 ? (toGoalY / distGoal) * desiredSpeed : 0;

      const accelSmooth = 1 - Math.exp(-8.5 * dt);
      vel.x += (desiredVx - vel.x) * accelSmooth;
      vel.y += (desiredVy - vel.y) * accelSmooth;

      pos.x = clamp(
        pos.x + vel.x * dt,
        VIEWPORT_PAD,
        Math.max(VIEWPORT_PAD, vw - CANVAS_PX - VIEWPORT_PAD)
      );
      pos.y = clamp(
        pos.y + vel.y * dt,
        VIEWPORT_PAD,
        Math.max(VIEWPORT_PAD, vh - CANVAS_PX - VIEWPORT_PAD)
      );

      host.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;

      const speed = Math.hypot(vel.x, vel.y);
      const speedRatio = clamp(speed / MAX_SPEED, 0, 1);
      const isMoving = speed > 14;
      const isDozing = !isMoving && idleSeconds > 2.4 && now > startledUntil;

      // 3D Turning: face travel velocity while moving; turn 3/4 toward cursor when resting
      const cursorDirX = pointer.x - (pos.x + CANVAS_PX * 0.5);
      const targetYaw = isMoving
        ? Math.atan2(vel.x, Math.max(20, vel.y * 0.55 + 95))
        : clamp(cursorDirX / 240, -0.55, 0.55);
      yaw = lerpAngle(yaw, targetYaw, 1 - Math.exp(-9 * dt));
      rootGroup.rotation.y = yaw;

      // Hop & squash-stretch physics
      if (hopY > 0 || hopVy !== 0) {
        hopVy -= 10.5 * dt;
        hopY += hopVy * dt;
        if (hopY <= 0) {
          hopY = 0;
          hopVy = 0;
          squash = 0.84;
        }
      }
      squash += (1 - squash) * (1 - Math.exp(-14 * dt));

      // Gait & Breathing cycles
      gaitPhase += dt * (2.5 + speedRatio * 10.5);
      breathPhase += dt * (isDozing ? 1.8 : 3.2);

      const stride = Math.sin(gaitPhase) * speedRatio;
      const stepLift = Math.abs(Math.sin(gaitPhase)) * speedRatio;

      rootGroup.position.y = hopY + stepLift * 0.055;
      bodyPivot.scale.set(
        2 - squash > 0.7 ? 1 / Math.sqrt(squash) : 1,
        squash,
        1 / Math.sqrt(squash)
      );

      // Shadow reacts cleanly to hop height
      const shadowScale = clamp(1 - hopY * 0.45, 0.55, 1);
      shadowMesh.scale.set(shadowScale, shadowScale, 1);
      shadowMat.opacity = clamp(1 - hopY * 0.55, 0.35, 1);

      // Limbs & Torso lean/bank
      leftLeg.rotation.x = stride * 0.62;
      rightLeg.rotation.x = -stride * 0.62;

      leftArm.rotation.x = -stride * 0.55 + (hopY > 0.02 ? -0.6 : 0);
      leftArm.rotation.z = 0.08 + speedRatio * 0.14;

      // Subtle hug & secondary spring wobble on pillow + torso lean
      torsoGroup.rotation.x = speedRatio * 0.16 + Math.sin(breathPhase) * 0.02;
      torsoGroup.rotation.z =
        clamp(-vel.x / 900, -0.14, 0.14) + Math.sin(gaitPhase) * 0.04 * speedRatio;
      pillowGroup.rotation.z =
        0.11 + Math.sin(gaitPhase - 0.6) * 0.07 * speedRatio + Math.sin(breathPhase) * 0.02;
      pillowGroup.rotation.x = 0.08 - speedRatio * 0.08;

      // 3D Head Look-At Cursor tracking + drowsy head nod when dozing
      const relX = clamp((pointer.x - (pos.x + CANVAS_PX * 0.5)) / 260, -1, 1);
      const relY = clamp((pointer.y - (pos.y + CANVAS_PX * 0.42)) / 260, -1, 1);
      const wantLookY = clamp(relX * 0.55 - yaw * 0.5, -0.52, 0.52);
      const wantLookX = isDozing
        ? 0.14 + Math.sin(breathPhase * 0.8) * 0.05
        : clamp(relY * 0.24, -0.22, 0.26);

      const lookSmooth = 1 - Math.exp(-8 * dt);
      headLookY += (wantLookY - headLookY) * lookSmooth;
      headLookX += (wantLookX - headLookX) * lookSmooth;
      headGroup.rotation.y = headLookY;
      headGroup.rotation.x = headLookX;

      // Blink & Sleepy Eyelids
      blinkTimer -= dt;
      if (blinkTimer <= 0 && blinkProgress === 0) {
        blinkProgress = 1;
        blinkTimer = 2.8 + Math.random() * 2.8;
      }
      let targetLid = isDozing ? 0.62 : 0.24;
      if (now < startledUntil) targetLid = -0.18;
      if (blinkProgress > 0) {
        blinkProgress -= dt * 5.2;
        if (blinkProgress < 0) blinkProgress = 0;
        const blinkCurve = Math.sin(blinkProgress * Math.PI);
        targetLid = Math.max(targetLid, 0.24 + blinkCurve * 1.15);
      }
      lidAngle += (targetLid - lidAngle) * (1 - Math.exp(-18 * dt));
      for (const lid of eyelids) {
        lid.rotation.x = lidAngle;
      }

      // Tiny sleepy mouth opens slightly on hop
      const mouthOpen = now < startledUntil || hopY > 0.05 ? 1.55 : 1;
      mouthMesh.scale.y += (mouthOpen - mouthMesh.scale.y) * (1 - Math.exp(-14 * dt));

      // Floating Zzz sprites during doze
      for (const z of zSprites) {
        const mat = z.sprite.material as THREE.SpriteMaterial;
        if (isDozing) {
          z.phase = (z.phase + dt * 0.36) % 1;
          const p = z.phase;
          const fade = p < 0.2 ? p / 0.2 : Math.max(0, 1 - (p - 0.2) / 0.8);
          mat.opacity = fade * 0.92;
          z.sprite.position.set(
            0.34 + p * 0.24 + Math.sin(p * 6) * 0.03,
            1.42 + p * 0.45,
            0.25
          );
          const s = 0.14 + p * 0.09;
          z.sprite.scale.set(s, s, 1);
        } else {
          mat.opacity = Math.max(0, mat.opacity - dt * 4);
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [showCompanion]);

  if (!showCompanion) return null;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{ width: CANVAS_PX, height: CANVAS_PX, willChange: 'transform' }}
      className="fixed top-0 left-0 pointer-events-none z-20 select-none"
    />
  );
};
