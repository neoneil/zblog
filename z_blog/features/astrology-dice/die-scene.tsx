"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { planets, signs, type DiceValues } from "./knowledge";

const faces = [planets.map(({ symbol }) => symbol), signs.map(({ symbol }) => symbol), Array.from({ length: 12 }, (_, i) => String(i + 1))];
const palettes = [
  { shadow: "#131a5c", body: "#3447a0", highlight: "#6393de", edge: "#aad6ff" },
  { shadow: "#32104f", body: "#79299e", highlight: "#b260d4", edge: "#edb9ff" },
  { shadow: "#77400a", body: "#cb7915", highlight: "#f2ad32", edge: "#fff0a9" },
];

function gemMaterial({ shadow, body, highlight }: (typeof palettes)[number]) {
  const geometryColor = new THREE.Color(body);
  const material = new THREE.MeshPhysicalMaterial({
    color: geometryColor,
    emissive: new THREE.Color(shadow),
    emissiveIntensity: 0.25,
    roughness: 0.29,
    metalness: 0.12,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
    specularColor: new THREE.Color(highlight),
    flatShading: true,
  });
  return material;
}
const front = new THREE.Vector3(0, 0, 1);
const diePositions = [-2.12, 0, 2.12];

function faceNormals(geometry: THREE.BufferGeometry) {
  const positions = geometry.attributes.position;
  const result: { normal: THREE.Vector3; distance: number }[] = [];
  for (let index = 0; index < positions.count; index += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(positions, index);
    const b = new THREE.Vector3().fromBufferAttribute(positions, index + 1);
    const c = new THREE.Vector3().fromBufferAttribute(positions, index + 2);
    const normal = b.sub(a).cross(c.sub(a)).normalize();
    if (!result.some((face) => face.normal.dot(normal) > 0.999)) result.push({ normal, distance: a.dot(normal) });
  }
  return result;
}

function glyphTexture(label: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  const context = canvas.getContext("2d");
  if (context) {
    context.font = "118px Georgia, 'Segoe UI Symbol', serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    const gold = context.createLinearGradient(0, 42, 20, 152);
    gold.addColorStop(0, "#fff1b4");
    gold.addColorStop(0.38, "#f9d875");
    gold.addColorStop(0.67, "#c58c3c");
    gold.addColorStop(1, "#ebbd61");
    context.strokeStyle = "#795028";
    context.lineWidth = 3;
    context.strokeText(label, 96, 102);
    context.fillStyle = gold;
    context.fillText(label, 96, 102);
  }
  return new THREE.CanvasTexture(canvas);
}

export function DieScene({ values, rolling }: { values: DiceValues; rolling: boolean }) {
  const mount = useRef<HTMLDivElement>(null);
  const latest = useRef({ values, rolling });
  const [fallback, setFallback] = useState(false);
  useEffect(() => { latest.current = { values, rolling }; }, [values, rolling]);

  useEffect(() => {
    const root = mount.current;
    if (!root) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      const timer = window.setTimeout(() => setFallback(true), 0);
      return () => window.clearTimeout(timer);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.className = "block h-full w-full";
    root.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-3.3, 3.3, 1.4, -1.4, 0.1, 30);
    camera.position.z = 8;
    scene.add(new THREE.AmbientLight(0xe7eaff, 1.65));
    const light = new THREE.DirectionalLight(0xf6f2ff, 2.6);
    light.position.set(-3, 4, 7);
    scene.add(light);
    const rim = new THREE.DirectionalLight(0xf1dcff, 2.1);
    rim.position.set(4, 1, -3);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffd58f, 1.0);
    fill.position.set(3, -4, 2);
    scene.add(fill);

    const geometry = new THREE.DodecahedronGeometry(1);
    const normals = faceNormals(geometry);
    const edgeGeometry = new THREE.EdgesGeometry(geometry);
    const edgeMaterials: THREE.LineBasicMaterial[] = [];
    const edgeGlowMaterials: THREE.MeshBasicMaterial[] = [];
    const edgeGlowGeometry = new THREE.CylinderGeometry(0.014, 0.014, 1, 6, 1, true);
    const edgeAxis = new THREE.Vector3(0, 1, 0);
    const edgePoints = edgeGeometry.attributes.position;
    const labelMesh = new THREE.PlaneGeometry(0.74, 0.74);
    const surfaces: THREE.MeshStandardMaterial[] = [];
    const labels: THREE.MeshBasicMaterial[] = [];
    const dice = faces.map((symbols, index) => {
      const group = new THREE.Group();
      const palette = palettes[index];
      const surface = gemMaterial(palette);
      const edgeMaterial = new THREE.LineBasicMaterial({ color: palette.edge, transparent: true, opacity: 0.88, toneMapped: false });
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: palette.highlight, transparent: true, opacity: 0.35, depthWrite: false,
        blending: THREE.AdditiveBlending, toneMapped: false,
      });
      surfaces.push(surface);
      edgeMaterials.push(edgeMaterial);
      edgeGlowMaterials.push(glowMaterial);
      group.add(new THREE.Mesh(geometry, surface), new THREE.LineSegments(edgeGeometry, edgeMaterial));
      for (let edge = 0; edge < edgePoints.count; edge += 2) {
        const start = new THREE.Vector3().fromBufferAttribute(edgePoints, edge);
        const end = new THREE.Vector3().fromBufferAttribute(edgePoints, edge + 1);
        const direction = end.clone().sub(start);
        const glow = new THREE.Mesh(edgeGlowGeometry, glowMaterial);
        glow.position.copy(start).lerp(end, 0.5);
        glow.scale.y = direction.length();
        glow.quaternion.setFromUnitVectors(edgeAxis, direction.normalize());
        group.add(glow);
      }
      const orientations = normals.map(({ normal, distance }, face) => {
        const material = new THREE.MeshBasicMaterial({ map: glyphTexture(symbols[face]), transparent: true, depthWrite: false });
        labels.push(material);
        const symbol = new THREE.Mesh(labelMesh, material);
        symbol.position.copy(normal).multiplyScalar(distance + 0.006);
        symbol.quaternion.setFromUnitVectors(front, normal);
        group.add(symbol);
        return symbol.quaternion.clone().invert();
      });
      group.position.x = diePositions[index];
      group.quaternion.copy(orientations[latest.current.values[index] - 1]);
      scene.add(group);
      return { group, orientations };
    });

    const resize = new ResizeObserver(() => {
      if (!root.clientWidth || !root.clientHeight) return;
      const height = 6.6 * root.clientHeight / root.clientWidth;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(root.clientWidth, root.clientHeight, false);
    });
    resize.observe(root);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame: number;
    let previous = 0;
    function tick(time: number) {
      const delta = Math.min(0.05, (time - previous) / 1000);
      previous = time;
      const state = latest.current;
      dice.forEach(({ group, orientations }, index) => {
        if (state.rolling && !reduced.matches) {
          group.rotateX(delta * (7 + index));
          group.rotateY(delta * (5 - index));
          group.position.y = 0.18 * Math.abs(Math.sin(time / 95 + index));
        } else {
          const goal = orientations[state.values[index] - 1];
          group.quaternion.slerp(goal, reduced.matches ? 1 : 1 - Math.exp(-12 * delta));
          group.position.y *= 1 - Math.min(1, delta * 12);
        }
      });
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      geometry.dispose();
      edgeGeometry.dispose();
      edgeGlowGeometry.dispose();
      edgeMaterials.forEach((material) => material.dispose());
      edgeGlowMaterials.forEach((material) => material.dispose());
      labelMesh.dispose();
      surfaces.forEach((surface) => surface.dispose());
      labels.forEach((label) => { label.map?.dispose(); label.dispose(); });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (fallback) {
    return (
      <div aria-hidden="true" className="mx-auto flex max-w-xl justify-around gap-2 py-5">
        {faces.map((symbols, index) => (
          <span key={index} style={{
            background: `linear-gradient(155deg, ${palettes[index].highlight}, ${palettes[index].body} 45%, ${palettes[index].shadow})`,
            borderColor: palettes[index].edge,
          }}
            className={`grid aspect-square w-1/4 place-items-center border-2 border-[#b5a3de]/45 text-3xl text-[#f9d875] [clip-path:polygon(50%_0,98%_35%,80%_95%,20%_95%,2%_35%)] ${rolling ? "motion-safe:animate-bounce" : ""}`}>
            {symbols[values[index] - 1]}
          </span>
        ))}
      </div>
    );
  }
  return <div ref={mount} aria-hidden="true" className="mx-auto aspect-[5/2] w-full max-w-xl" />;
}
