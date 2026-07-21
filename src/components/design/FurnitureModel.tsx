"use client";

import { useMemo } from "react";
import { RoundedBox, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as skeletonClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { ProductDTO } from "@/lib/types";

// Muebles con modelos 3D reales (GLB con texturas PBR, licencia CC0 Poly Haven)
// escalados a las medidas reales del producto. Para categorías sin modelo real
// (lámpara, decoración/tapete) o productos personalizados se usa un modelo
// paramétrico como respaldo.
// width->X, depth->Z, height->Y. Centrado en el origen, apoyado en el piso.

const WOOD = "#6b4f34";
const WOOD_LIGHT = "#a9865c";

// Ruta del gltf empaquetado (gltf + bin + texturas) por slug de Poly Haven.
const modelUrl = (slug: string) => `/models/${slug}/${slug}_1k.gltf`;

const MODEL_BY_NAME: Record<string, string> = {
  "Sofá Escandinavo Verde": "sofa_03",
  "Sofá Terracota 2 plazas": "sofa_02",
  "Sofá Capitoné Gris": "Sofa_01",
  "Cama Chester Beige": "GothicBed_01",
  "Cama Nórdica Roble": "GothicBed_01",
  "Cama King Contemporánea": "GothicBed_01",
  "Mesa Redonda Blanca": "round_wooden_table_01",
  "Mesa de Comedor Roble": "dining_table",
  "Sillón de Lectura Gris": "mid_century_lounge_chair",
  "Banco Alto Nórdico": "bar_chair_round_01",
  "Silla Windsor Madera": "WoodenChair_01",
  "Silla Tapizada Gris": "dining_chair_02",
  "Librero Biblioteca": "wooden_bookshelf_worn",
};

const MODEL_BY_CATEGORY: Record<string, string> = {
  sofa: "sofa_02",
  cama: "GothicBed_01",
  mesa: "dining_table",
  silla: "WoodenChair_01",
  estante: "wooden_bookshelf_worn",
};

function slugFor(product: ProductDTO): string | null {
  return MODEL_BY_NAME[product.name] ?? MODEL_BY_CATEGORY[product.category] ?? null;
}

// Muebles tapizados: se recolorea la tela al color real del producto,
// conservando el normal/roughness del modelo para el detalle realista.
const RECOLOR_CATEGORIES = new Set(["sofa", "silla"]);

const ALL_SLUGS = Array.from(
  new Set([...Object.values(MODEL_BY_NAME), ...Object.values(MODEL_BY_CATEGORY)])
);
ALL_SLUGS.forEach((s) => useGLTF.preload(modelUrl(s)));

/** Carga un GLB real y lo escala a las medidas reales del producto. */
function GLBModel({ url, product }: { url: string; product: ProductDTO }) {
  const { scene } = useGLTF(url);

  const { root, scale, offset } = useMemo(() => {
    const cloned = skeletonClone(scene);
    const recolor = RECOLOR_CATEGORIES.has(product.category);
    const tint = new THREE.Color(product.color || "#b0a08f");
    cloned.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (recolor) {
        const single = !Array.isArray(mesh.material);
        const mats = (single
          ? [mesh.material]
          : (mesh.material as THREE.Material[])) as THREE.MeshStandardMaterial[];
        const recolored = mats.map((m) => {
          const cm = m.clone();
          cm.map = null;
          cm.color = tint.clone();
          cm.needsUpdate = true;
          return cm;
        });
        mesh.material = single ? recolored[0] : recolored;
      }
    });
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const tw = product.width / 100;
    const th = product.height / 100;
    const td = product.depth / 100;
    const scale: [number, number, number] = [
      tw / (size.x || 1),
      th / (size.y || 1),
      td / (size.z || 1),
    ];
    // Offset (en coords del modelo) para centrar en X/Z y apoyar en el piso.
    const offset: [number, number, number] = [-center.x, -box.min.y, -center.z];
    return { root: cloned, scale, offset };
  }, [
    scene,
    product.width,
    product.height,
    product.depth,
    product.category,
    product.color,
  ]);

  return (
    <group scale={scale}>
      <primitive object={root} position={offset} />
    </group>
  );
}

export function FurnitureModel({ product }: { product: ProductDTO }) {
  const slug = slugFor(product);
  if (slug) return <GLBModel url={modelUrl(slug)} product={product} />;
  return <ParametricModel product={product} />;
}

function Fabric({ color }: { color: string }) {
  return <meshStandardMaterial color={color} roughness={0.95} metalness={0} />;
}
function Wood({ color = WOOD }: { color?: string }) {
  return <meshStandardMaterial color={color} roughness={0.6} metalness={0.05} />;
}

function Leg({
  x,
  z,
  h,
  r = 0.03,
  color = WOOD,
}: {
  x: number;
  z: number;
  h: number;
  r?: number;
  color?: string;
}) {
  return (
    <mesh position={[x, h / 2, z]} castShadow>
      <cylinderGeometry args={[r, r * 0.8, h, 12]} />
      <meshStandardMaterial color={color} roughness={0.55} metalness={0.1} />
    </mesh>
  );
}

function ParametricModel({ product }: { product: ProductDTO }) {
  const w = product.width / 100;
  const d = product.depth / 100;
  const h = product.height / 100;
  const c = product.color || "#b0a08f";

  switch (product.category) {
    case "sofa": {
      const legH = 0.12;
      const seatY = legH;
      const seatH = Math.max(0.28, h * 0.32);
      const armW = Math.min(0.22, w * 0.14);
      const backH = h - seatY;
      const seatCount = w > 1.7 ? 3 : 2;
      const innerW = w - armW * 2;
      const cushW = innerW / seatCount;
      return (
        <group>
          {/* base tapizada */}
          <RoundedBox
            args={[w, seatH, d]}
            radius={0.05}
            smoothness={4}
            position={[0, seatY + seatH / 2, 0]}
            castShadow
            receiveShadow
          >
            <Fabric color={c} />
          </RoundedBox>
          {/* cojines del asiento */}
          {Array.from({ length: seatCount }).map((_, i) => (
            <RoundedBox
              key={i}
              args={[cushW * 0.92, 0.16, d * 0.8]}
              radius={0.05}
              smoothness={4}
              position={[
                -innerW / 2 + cushW * (i + 0.5),
                seatY + seatH + 0.05,
                0.03,
              ]}
              castShadow
            >
              <Fabric color={c} />
            </RoundedBox>
          ))}
          {/* respaldo con cojines */}
          <RoundedBox
            args={[w, backH * 0.85, 0.18]}
            radius={0.06}
            smoothness={4}
            position={[0, seatY + backH * 0.5, -d / 2 + 0.1]}
            castShadow
          >
            <Fabric color={c} />
          </RoundedBox>
          {/* brazos */}
          {[-1, 1].map((s) => (
            <RoundedBox
              key={s}
              args={[armW, h * 0.7, d]}
              radius={0.06}
              smoothness={4}
              position={[s * (w / 2 - armW / 2), seatY + h * 0.35, 0]}
              castShadow
            >
              <Fabric color={c} />
            </RoundedBox>
          ))}
          {/* patas */}
          <Leg x={-w / 2 + 0.12} z={-d / 2 + 0.12} h={legH} />
          <Leg x={w / 2 - 0.12} z={-d / 2 + 0.12} h={legH} />
          <Leg x={-w / 2 + 0.12} z={d / 2 - 0.12} h={legH} />
          <Leg x={w / 2 - 0.12} z={d / 2 - 0.12} h={legH} />
        </group>
      );
    }
    case "cama": {
      const legH = 0.1;
      const baseH = Math.max(0.22, h * 0.22);
      const mattressH = 0.22;
      const mattressY = legH + baseH;
      return (
        <group>
          {/* base */}
          <RoundedBox
            args={[w, baseH, d]}
            radius={0.03}
            smoothness={3}
            position={[0, legH + baseH / 2, 0]}
            castShadow
            receiveShadow
          >
            <Wood color={c} />
          </RoundedBox>
          {/* colchón */}
          <RoundedBox
            args={[w * 0.98, mattressH, d * 0.98]}
            radius={0.06}
            smoothness={4}
            position={[0, mattressY + mattressH / 2, 0]}
            castShadow
          >
            <meshStandardMaterial color="#f3efe7" roughness={0.9} />
          </RoundedBox>
          {/* edredón (parte inferior) */}
          <RoundedBox
            args={[w * 0.99, 0.1, d * 0.62]}
            radius={0.04}
            smoothness={4}
            position={[0, mattressY + mattressH + 0.02, d * 0.17]}
            castShadow
          >
            <Fabric color={c} />
          </RoundedBox>
          {/* almohadas */}
          {[-1, 1].map((s) => (
            <RoundedBox
              key={s}
              args={[w * 0.4, 0.12, d * 0.2]}
              radius={0.05}
              smoothness={4}
              position={[s * w * 0.22, mattressY + mattressH + 0.06, -d * 0.34]}
              castShadow
            >
              <meshStandardMaterial color="#ffffff" roughness={0.95} />
            </RoundedBox>
          ))}
          {/* cabecera */}
          <RoundedBox
            args={[w, h * 0.75, 0.12]}
            radius={0.05}
            smoothness={4}
            position={[0, legH + (h * 0.75) / 2, -d / 2 + 0.06]}
            castShadow
          >
            <Fabric color={c} />
          </RoundedBox>
          {/* patas */}
          <Leg x={-w / 2 + 0.1} z={-d / 2 + 0.1} h={legH} r={0.035} />
          <Leg x={w / 2 - 0.1} z={-d / 2 + 0.1} h={legH} r={0.035} />
          <Leg x={-w / 2 + 0.1} z={d / 2 - 0.1} h={legH} r={0.035} />
          <Leg x={w / 2 - 0.1} z={d / 2 - 0.1} h={legH} r={0.035} />
        </group>
      );
    }
    case "mesa": {
      const topH = 0.05;
      const round = Math.abs(w - d) < 0.15;
      return (
        <group>
          {round ? (
            <mesh position={[0, h - topH / 2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[w / 2, w / 2, topH, 48]} />
              <Wood color={c} />
            </mesh>
          ) : (
            <RoundedBox
              args={[w, topH, d]}
              radius={0.02}
              smoothness={3}
              position={[0, h - topH / 2, 0]}
              castShadow
              receiveShadow
            >
              <Wood color={c} />
            </RoundedBox>
          )}
          {round ? (
            <>
              <Leg x={0} z={0} h={h - topH} r={0.05} color={WOOD_LIGHT} />
              {[
                [0.22, 0.22],
                [-0.22, 0.22],
                [0.22, -0.22],
                [-0.22, -0.22],
              ].map(([px, pz], i) => (
                <mesh
                  key={i}
                  position={[px, 0.03, pz]}
                  rotation={[0, 0, 0]}
                  castShadow
                >
                  <boxGeometry args={[0.06, 0.06, 0.06]} />
                  <Wood color={WOOD_LIGHT} />
                </mesh>
              ))}
            </>
          ) : (
            [
              [-w / 2 + 0.08, -d / 2 + 0.08],
              [w / 2 - 0.08, -d / 2 + 0.08],
              [-w / 2 + 0.08, d / 2 - 0.08],
              [w / 2 - 0.08, d / 2 - 0.08],
            ].map(([px, pz], i) => (
              <Leg key={i} x={px} z={pz} h={h - topH} r={0.04} color={c} />
            ))
          )}
        </group>
      );
    }
    case "silla": {
      const seatH = Math.max(0.42, h * 0.5);
      const seatT = 0.07;
      return (
        <group>
          {/* asiento */}
          <RoundedBox
            args={[w, seatT, d]}
            radius={0.03}
            smoothness={3}
            position={[0, seatH, 0]}
            castShadow
            receiveShadow
          >
            <Fabric color={c} />
          </RoundedBox>
          {/* respaldo */}
          <RoundedBox
            args={[w, h - seatH, 0.06]}
            radius={0.04}
            smoothness={3}
            position={[0, seatH + (h - seatH) / 2, -d / 2 + 0.04]}
            castShadow
          >
            <Fabric color={c} />
          </RoundedBox>
          {/* patas */}
          <Leg x={-w / 2 + 0.05} z={-d / 2 + 0.05} h={seatH} r={0.022} />
          <Leg x={w / 2 - 0.05} z={-d / 2 + 0.05} h={seatH} r={0.022} />
          <Leg x={-w / 2 + 0.05} z={d / 2 - 0.05} h={seatH} r={0.022} />
          <Leg x={w / 2 - 0.05} z={d / 2 - 0.05} h={seatH} r={0.022} />
        </group>
      );
    }
    case "lampara":
      return (
        <group>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[w / 2, w / 2, 0.04, 32]} />
            <meshStandardMaterial color="#2b2b2b" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, h * 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, h, 16]} />
            <meshStandardMaterial color="#2b2b2b" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, h - 0.12, 0]} castShadow>
            <cylinderGeometry args={[w / 2, w / 2.4, 0.24, 32, 1, true]} />
            <meshStandardMaterial
              color={c}
              emissive="#ffe9b0"
              emissiveIntensity={0.6}
              roughness={0.7}
              side={2}
            />
          </mesh>
          <pointLight
            position={[0, h - 0.14, 0]}
            intensity={0.6}
            distance={3}
            color="#ffe9b0"
          />
        </group>
      );
    case "estante": {
      const levels = Math.max(3, Math.round(h / 0.4));
      const books = ["#a23b32", "#2f5d50", "#c2612f", "#3b5168", "#8a6d3b"];
      return (
        <group>
          {/* cuerpo */}
          <RoundedBox
            args={[w, h, d]}
            radius={0.02}
            smoothness={3}
            position={[0, h / 2, 0]}
            castShadow
            receiveShadow
          >
            <Wood color={c} />
          </RoundedBox>
          {/* entrepaños oscuros */}
          {Array.from({ length: levels }).map((_, i) => {
            const y = ((i + 1) / (levels + 1)) * h;
            return (
              <mesh key={`s${i}`} position={[0, y, d / 2 - 0.005]}>
                <boxGeometry args={[w * 0.95, 0.02, 0.02]} />
                <meshStandardMaterial color="#2a2a2a" />
              </mesh>
            );
          })}
          {/* libros */}
          {Array.from({ length: levels }).map((_, i) => {
            const y = ((i + 1) / (levels + 1)) * h;
            const count = 4;
            return Array.from({ length: count }).map((_, j) => {
              const bw = (w * 0.8) / count;
              const bh = 0.18 + ((i + j) % 3) * 0.03;
              return (
                <mesh
                  key={`b${i}-${j}`}
                  position={[
                    -w * 0.4 + bw * (j + 0.5),
                    y + bh / 2 + 0.01,
                    d * 0.1,
                  ]}
                  castShadow
                >
                  <boxGeometry args={[bw * 0.8, bh, d * 0.5]} />
                  <meshStandardMaterial
                    color={books[(i + j) % books.length]}
                    roughness={0.8}
                  />
                </mesh>
              );
            });
          })}
        </group>
      );
    }
    case "decoracion":
    default: {
      const hh = Math.max(h, 0.02);
      return (
        <RoundedBox
          args={[w, hh, d]}
          radius={Math.min(0.05, hh / 2)}
          smoothness={3}
          position={[0, hh / 2, 0]}
          receiveShadow
        >
          <meshStandardMaterial color={c} roughness={0.95} />
        </RoundedBox>
      );
    }
  }
}
