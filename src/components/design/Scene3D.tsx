"use client";

import { useMemo, useRef, useCallback } from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Html, Grid } from "@react-three/drei";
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

  return (
    <group>
      <mesh
        position={[mid.x, h / 2, mid.z]}
        rotation={[0, -angle, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[len, h, 0.08]} />
        <meshStandardMaterial color="#e7e2d9" side={THREE.DoubleSide} />
      </mesh>
      <Html position={[mid.x, 0.05, mid.z]} center distanceFactor={8}>
        <div className="whitespace-nowrap rounded bg-stone-900/80 px-1.5 py-0.5 text-[10px] font-medium text-white">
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

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial color="#cdbfa6" side={THREE.DoubleSide} />
    </mesh>
  );
}

/** Manages dragging placed items across the floor plane using DOM pointer events. */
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
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", end);
  }, [controls, onMove]);

  const start = useCallback(
    (uid: string) => {
      dragging.current = uid;
      if (controls) controls.enabled = false;
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", end);
    },
    [controls, onMove, end]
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
      >
        <FurnitureModel product={item.product} />
        {selected && (
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
            <ringGeometry args={[size * 0.6, size * 0.68, 40]} />
            <meshBasicMaterial color="#d97706" side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    </group>
  );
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
      <color attach="background" args={["#f5f5f4"]} />
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[8, 12, 6]}
        intensity={1.1}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <OrbitControls
        makeDefault
        target={[center.x * M, 0, center.z * M]}
        maxPolarAngle={Math.PI / 2.1}
      />

      <Grid
        args={[40, 40]}
        cellSize={1}
        cellColor="#d6d3d1"
        sectionColor="#a8a29e"
        position={[0, -0.001, 0]}
        infiniteGrid
        fadeDistance={40}
      />

      {roomPoints.length >= 3 && <Floor points={roomPoints} />}
      {edges.map((e, i) => (
        <Wall key={i} a={e.a} b={e.b} height={wallHeight} />
      ))}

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
      camera={{ position: [6, 6, 6], fov: 50 }}
      onPointerMissed={() => select(null)}
    >
      <SceneContent />
    </Canvas>
  );
}
