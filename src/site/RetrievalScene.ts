import * as THREE from "three";
import { retrievalModes, type RetrievalMode } from "./retrievalModes";

type Point = [number, number, number];
const paths: Record<RetrievalMode, Point[][]> = {
  Sparse: [
    [[-4.4, 0.4, 0], [-3.1, 0.4, 0], [-2.25, 0.4, -1.25], [0.95, 0.4, -1.25], [2.9, 0.8, -0.85], [4.4, 0.8, -0.85]],
    [[-4.4, 0.4, 0], [-3.1, 0.4, 0], [-2.25, 0.4, 1.25], [0.95, 0.4, 1.25], [2.9, 0.3, 0.85], [4.4, 0.3, 0.85]],
    [[-4.4, 0.4, 0], [-3.1, 0.4, 0], [-2.25, 0.4, -0.62], [0.95, 0.4, -0.62], [2.9, 0.56, 0], [4.4, 0.56, 0]],
  ],
  Dense: [
    [[-4.4, 0.4, 0], [-2.3, 0.9, -1.5], [0.1, 1.95, -1.5], [2.4, 0.9, 0.1], [4.4, 0.8, -0.85]],
    [[-4.4, 0.4, 0], [-2.3, 0.22, 1.6], [0.1, 1.35, 1.2], [2.4, 0.98, -0.55], [4.4, 0.3, 0.85]],
    [[-4.4, 0.4, 0], [-2.3, 0.65, 0.3], [0.1, 0.4, -0.8], [2.4, 0.58, 0.65], [4.4, 0.56, 0]],
  ],
  Rerank: [
    [[-4.4, 0.4, 0], [-2.3, 0.4, 0], [-1.2, 0.62, -1.45], [0.42, 1.35, 0], [1.9, 0.62, 1.0], [4.4, 0.3, 0.85]],
    [[-4.4, 0.4, 0], [-2.3, 0.4, 0], [-1.2, 0.65, 1.45], [0.42, 1.35, 0], [1.9, 1.0, -1.0], [4.4, 0.8, -0.85]],
    [[-4.4, 0.4, 0], [-2.3, 0.4, 0], [-1.2, 0.8, 0], [0.42, 1.35, 0], [1.9, 0.65, 0], [4.4, 0.56, 0]],
  ],
};

function makeCurve(points: Point[], mode: RetrievalMode) {
  const vectors = points.map((point) => new THREE.Vector3(...point));
  if (mode === "Dense") return new THREE.CatmullRomCurve3(vectors);
  const curve = new THREE.CurvePath<THREE.Vector3>();
  vectors.slice(1).forEach((end, index) => curve.add(new THREE.LineCurve3(vectors[index], end)));
  return curve;
}

export function mountRetrievalScene(canvas: HTMLCanvasElement, initialMode: RetrievalMode) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const instrument = new THREE.Group();
  scene.add(instrument);
  const base = new THREE.Group();
  instrument.add(base);
  const grid = new THREE.GridHelper(11, 28, 0x325365, 0x233341);
  grid.scale.z = 0.43;
  grid.position.y = -0.23;
  base.add(grid);
  const cyan = new THREE.MeshBasicMaterial({ color: 0x98aea9, wireframe: true, transparent: true, opacity: 0.52 });
  const socket = new THREE.Mesh(new THREE.IcosahedronGeometry(0.48, 1), cyan);
  socket.position.set(-4.38, 0.4, 0);
  base.add(socket);
  const railMaterial = new THREE.LineBasicMaterial({ color: 0x4d6573, transparent: true, opacity: 0.7 });
  const frameGeometry = new THREE.BoxGeometry(0.045, 1.78, 3.5);
  const frameEdges = new THREE.EdgesGeometry(frameGeometry);
  frameGeometry.dispose();
  for (let index = 0; index < 5; index += 1) {
    const frame = new THREE.LineSegments(frameEdges, railMaterial);
    frame.position.set(-2.65 + index * 1.24, 0.68, 0);
    base.add(frame);
  }
  const cloudPositions = new Float32Array(132 * 3);
  for (let index = 0; index < 132; index += 1) {
    cloudPositions[index * 3] = Math.sin(index * 17.32) * 3.6 + 0.25;
    cloudPositions[index * 3 + 1] = Math.cos(index * 8.01) * 1.1 + 0.8;
    cloudPositions[index * 3 + 2] = Math.cos(index * 27.7) * 1.6;
  }
  const cloudGeometry = new THREE.BufferGeometry();
  cloudGeometry.setAttribute("position", new THREE.BufferAttribute(cloudPositions, 3));
  base.add(new THREE.Points(cloudGeometry, new THREE.PointsMaterial({
    color: 0x84a8bd, size: 0.032, opacity: 0.66, transparent: true,
  })));

  function makeVariant(mode: RetrievalMode) {
    const group = new THREE.Group();
    const color = new THREE.Color(retrievalModes[mode].color);
    const line = new THREE.MeshBasicMaterial({ color });
    const halo = new THREE.MeshBasicMaterial({ color, opacity: 0.15, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const marker = new THREE.MeshBasicMaterial({ color: 0xf8fff9 });
    const orb = new THREE.SphereGeometry(0.056, 9, 7);
    const signals = paths[mode].map((points) => {
      const curve = makeCurve(points, mode);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.018, 5, false), line));
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.09, 6, false), halo));
      const destination = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.48), line);
      destination.position.set(...points[points.length - 1]);
      group.add(destination);
      const dots = Array.from({ length: 6 }, () => {
        const dot = new THREE.Mesh(orb, marker);
        group.add(dot);
        return dot;
      });
      return { curve, dots };
    });
    if (mode === "Rerank") {
      const lens = new THREE.Mesh(new THREE.OctahedronGeometry(0.57), new THREE.MeshBasicMaterial({ color, wireframe: true }));
      lens.position.set(0.42, 1.35, 0);
      group.add(lens);
    }
    instrument.add(group);
    return { group, signals };
  }
  const variants = { Sparse: makeVariant("Sparse"), Dense: makeVariant("Dense"), Rerank: makeVariant("Rerank") };
  const point = new THREE.Vector3();
  let activeMode = initialMode;
  function setMode(mode: RetrievalMode) {
    activeMode = mode;
    for (const key of Object.keys(variants) as RetrievalMode[]) variants[key].group.visible = key === mode;
  }
  setMode(initialMode);
  function draw(time: number, x: number, y: number) {
    instrument.rotation.y = -0.08 + x * 0.23;
    instrument.rotation.x = y * 0.14;
    variants[activeMode].signals.forEach(({ curve, dots }, lineIndex) => {
      dots.forEach((dot, index) => {
        curve.getPointAt((time * 0.33 + index / dots.length + lineIndex * 0.07) % 1, point);
        dot.position.copy(point);
      });
    });
    renderer.render(scene, camera);
  }
  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    const distance = Math.max(0.72, 1.65 / camera.aspect);
    camera.position.set(0.85, 7.2 * distance, 11.1 * distance);
    camera.lookAt(0, 0.52, 0);
    camera.updateProjectionMatrix();
  }
  return {
    setMode, draw, resize,
    dispose() {
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points) {
          geometries.add(object.geometry);
          const list = Array.isArray(object.material) ? object.material : [object.material];
          list.forEach((material) => materials.add(material));
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
    },
  };
}
