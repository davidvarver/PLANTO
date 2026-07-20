"use client";

import { useMemo, useRef, useCallback, useEffect, Suspense } from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  OrbitControls,
  Html,
  Grid,
  SoftShadows,
  ContactShadows,
  Environment,
  Lightformer,
  useTexture,
} from "@react-three/drei";
import * as THREE from "three";
import { useDesign, type PlacedItem, type FloorPoint } from "@/store/design";
import { FurnitureModel } from "./FurnitureModel";

const M = 0.01; // cm -> m

function Wall({
  a,
  b,
  height,
}: {
  a: FloorPoint;
  b: FloorPoint;
  height: number;
}) {
  const ax = a.x * M;
  const az = a.z * M;
  const bx = b.x * M;
  const bz = b.z * M;
  const dx = bx - ax;
  const dz = bz - az;
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dz, dx);
  const h = height * M;
  const mid = { x: (ax + bx) / 2, z: (az + bz) / 2 };

  const plaster = useTexture("/textures/wall-plaster.jpg");
  useMemo(() => {
    plaster.wrapS = plaster.wrapT = THREE.RepeatWrapping;
    plaster.repeat.set(2, 2);
    plaster.anisotropy = 4;
    plaster.colorSpace = THREE.SRGBColorSpace;
    plaster.needsUpdate = true;
  }, [plaster]);

  return (
    <group>
      <mesh
        position={[mid.x, h / 2, mid.z]}
        rotation={[0, -angle, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[len, h, 0.1]} />
        <meshStandardMaterial
          map={plaster}
          color="#f4efe7"
          roughness={0.96}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* zócalo */}
      <mesh position={[mid.x, 0.05, mid.z]} rotation={[0, -angle, 0]}>
        <boxGeometry args={[len, 0.1, 0.12]} />
        <meshStandardMaterial color="#e0d8c9" roughness={0.9} />
      </mesh>
      <Html position={[mid.x, 0.02, mid.z]} center distanceFactor={9}>
        <div className="whitespace-nowrap rounded-md bg-stone-900/85 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
          {len.toFixed(2)} m
        </div>
      </Html>
    </group>
  );
}

function Floor({ points }: { points: FloorPoint[] }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    points.forEach((p, i) => {
      if (i === 0) shape.moveTo(p.x * M, p.z * M);
      else shape.lineTo(p.x * M, p.z * M);
    });
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, [points]);

  const wood = useTexture("/textures/wood-floor.jpg");
  useMemo(() => {
    // UV de ShapeGeometry viene en metros: repeat 0.4 => 1 tira de textura ≈ 2.5 m.
    wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
    wood.repeat.set(0.4, 0.4);
    wood.anisotropy = 8;
    wood.colorSpace = THREE.SRGBColorSpace;
    wood.needsUpdate = true;
  }, [wood]);

  return (
    <mesh geometry={geometry} receiveShadow position={[0, 0, 0]}>
      <meshStandardMaterial map={wood} roughness={0.72} metalness={0.02} />
    </mesh>
  );
}

/** Arrastre de muebles sobre el plano de piso usando eventos de puntero DOM. */
function useDragManager() {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const controls = useThree((s) => s.controls) as unknown as
    | { enabled: boolean }
    | null;
  const moveItem = useDesign((s) => s.moveItem);

  const dragging = useRef<string | null>(null);
  const plane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const raycaster = useRef(new THREE.Raycaster());
  const ndc = useRef(new THREE.Vector2());
  const hit = useRef(new THREE.Vector3());

  const onMove = useCallback(
    (ev: PointerEvent) => {
      if (!dragging.current) return;
      const rect = gl.domElement.getBoundingClientRect();
      ndc.current.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.current.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.current.setFromCamera(ndc.current, camera);
      if (raycaster.current.ray.intersectPlane(plane.current, hit.current)) {
        moveItem(dragging.current, hit.current.x / M, hit.current.z / M);
      }
    },
    [camera, gl, moveItem]
  );

  const end = useCallback(() => {
    dragging.current = null;
    if (controls) controls.enabled = true;
    gl.domElement.style.cursor = "";
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", end);
  }, [controls, onMove, gl]);

  const start = useCallback(
    (uid: string) => {
      dragging.current = uid;
      if (controls) controls.enabled = false;
      gl.domElement.style.cursor = "grabbing";
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", end);
    },
    [controls, onMove, end, gl]
  );

  return start;
}

function DraggableItem({
  item,
  selected,
  onSelect,
  onGrab,
}: {
  item: PlacedItem;
  selected: boolean;
  onSelect: () => void;
  onGrab: (uid: string) => void;
}) {
  const size = Math.max(item.product.width, item.product.depth) * M;

  return (
    <group position={[item.x * M, 0, item.z * M]} rotation={[0, item.rot, 0]}>
      <group
        onPointerDown={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onSelect();
          onGrab(item.uid);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "grab";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        <FurnitureModel product={item.product} />
        {selected && (
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
            <ringGeometry args={[size * 0.62, size * 0.72, 48]} />
            <meshBasicMaterial color="#c2612f" side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    </group>
  );
}

/**
 * Evita el "WebGL Context Lost" al alternar entre editor y 3D o regenerar la
 * escena: previene la pérdida (para permitir restauración) y libera el contexto
 * de la GPU al desmontar, en vez de dejar contextos acumulados.
 */
function ContextGuard() {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (e: Event) => e.preventDefault();
    const onRestored = () => invalidate();
    canvas.addEventListener("webglcontextlost", onLost, false);
    canvas.addEventListener("webglcontextrestored", onRestored, false);
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      try {
        gl.forceContextLoss();
        gl.dispose();
      } catch {
        // el contexto ya pudo haberse liberado
      }
    };
  }, [gl, invalidate]);

  return null;
}

function SceneContent() {
  const { roomPoints, wallHeight, placed, selectedUid, select } = useDesign();
  const startDrag = useDragManager();

  const edges = useMemo(() => {
    const e: { a: FloorPoint; b: FloorPoint }[] = [];
    for (let i = 0; i < roomPoints.length; i++) {
      e.push({
        a: roomPoints[i],
        b: roomPoints[(i + 1) % roomPoints.length],
      });
    }
    return e;
  }, [roomPoints]);

  const center = useMemo(() => {
    if (roomPoints.length === 0) return { x: 0, z: 0 };
    const s = roomPoints.reduce(
      (acc, p) => ({ x: acc.x + p.x, z: acc.z + p.z }),
      { x: 0, z: 0 }
    );
    return { x: s.x / roomPoints.length, z: s.z / roomPoints.length };
  }, [roomPoints]);

  return (
    <>
      <color attach="background" args={["#e9e6df"]} />
      <fog attach="fog" args={["#e9e6df", 18, 45]} />

      <SoftShadows size={28} samples={12} focus={0.9} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#fff7ea", "#d8cfbf", 0.7]} />
      <directionalLight
        position={[7, 12, 6]}
        intensity={1.15}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-6, 6, -4]} intensity={0.35} />

      <Environment resolution={128}>
        <Lightformer
          intensity={1.2}
          position={[0, 6, 0]}
          scale={[12, 12, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer intensity={0.6} position={[5, 3, 5]} scale={[6, 6, 1]} />
        <Lightformer intensity={0.5} position={[-5, 3, -5]} scale={[6, 6, 1]} />
      </Environment>

      <OrbitControls
        makeDefault
        target={[center.x * M, 0.4, center.z * M]}
        maxPolarAngle={Math.PI / 2.05}
        minDistance={2}
        maxDistance={20}
        enableDamping
      />

      <Grid
        args={[60, 60]}
        cellSize={1}
        cellThickness={0.6}
        cellColor="#cfc9bd"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#b3aa98"
        position={[0, -0.002, 0]}
        infiniteGrid
        fadeDistance={38}
        fadeStrength={1.5}
      />

      {roomPoints.length >= 3 && <Floor points={roomPoints} />}
      {edges.map((e, i) => (
        <Wall key={i} a={e.a} b={e.b} height={wallHeight} />
      ))}

      <ContactShadows
        position={[center.x * M, 0.005, center.z * M]}
        opacity={0.4}
        scale={30}
        blur={2.2}
        far={6}
        resolution={1024}
        color="#3a2f1f"
      />

      {placed.map((item) => (
        <DraggableItem
          key={item.uid}
          item={item}
          selected={selectedUid === item.uid}
          onSelect={() => select(item.uid)}
          onGrab={startDrag}
        />
      ))}
    </>
  );
}

export function Scene3D() {
  const select = useDesign((s) => s.select);
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        powerPreference: "high-performance",
      }}
      camera={{ position: [6, 5, 7], fov: 45 }}
      onPointerMissed={() => select(null)}
    >
      <ContextGuard />
      <Suspense fallback={null}>
        <SceneContent />
      </Suspense>
    </Canvas>
  );
}
