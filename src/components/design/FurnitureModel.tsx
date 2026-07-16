"use client";

import type { ProductDTO } from "@/lib/types";

// Modelo 3D esquemático (paramétrico) por categoría, dimensionado en metros.
// width->X, depth->Z, height->Y. Centrado en el origen, apoyado en el piso.
export function FurnitureModel({ product }: { product: ProductDTO }) {
  const w = product.width / 100;
  const d = product.depth / 100;
  const h = product.height / 100;
  const c = product.color || "#b0a08f";

  switch (product.category) {
    case "sofa":
      return (
        <group>
          {/* base */}
          <mesh position={[0, h * 0.3, 0]} castShadow>
            <boxGeometry args={[w, h * 0.6, d]} />
            <meshStandardMaterial color={c} />
          </mesh>
          {/* respaldo */}
          <mesh position={[0, h * 0.65, -d / 2 + 0.1]} castShadow>
            <boxGeometry args={[w, h * 0.7, 0.2]} />
            <meshStandardMaterial color={c} />
          </mesh>
          {/* brazos */}
          <mesh position={[-w / 2 + 0.1, h * 0.5, 0]} castShadow>
            <boxGeometry args={[0.2, h, d]} />
            <meshStandardMaterial color={c} />
          </mesh>
          <mesh position={[w / 2 - 0.1, h * 0.5, 0]} castShadow>
            <boxGeometry args={[0.2, h, d]} />
            <meshStandardMaterial color={c} />
          </mesh>
        </group>
      );
    case "cama":
      return (
        <group>
          {/* colchón */}
          <mesh position={[0, h * 0.35, 0]} castShadow>
            <boxGeometry args={[w, h * 0.4, d]} />
            <meshStandardMaterial color="#f2ede3" />
          </mesh>
          {/* base */}
          <mesh position={[0, h * 0.12, 0]} castShadow>
            <boxGeometry args={[w, h * 0.24, d]} />
            <meshStandardMaterial color={c} />
          </mesh>
          {/* cabecera */}
          <mesh position={[0, h * 0.6, -d / 2 + 0.05]} castShadow>
            <boxGeometry args={[w, h * 0.8, 0.1]} />
            <meshStandardMaterial color={c} />
          </mesh>
        </group>
      );
    case "mesa":
      return (
        <group>
          {/* cubierta */}
          <mesh position={[0, h - 0.04, 0]} castShadow>
            <boxGeometry args={[w, 0.08, d]} />
            <meshStandardMaterial color={c} />
          </mesh>
          {/* patas */}
          {[
            [-w / 2 + 0.06, -d / 2 + 0.06],
            [w / 2 - 0.06, -d / 2 + 0.06],
            [-w / 2 + 0.06, d / 2 - 0.06],
            [w / 2 - 0.06, d / 2 - 0.06],
          ].map(([px, pz], i) => (
            <mesh key={i} position={[px, (h - 0.08) / 2, pz]} castShadow>
              <boxGeometry args={[0.08, h - 0.08, 0.08]} />
              <meshStandardMaterial color={c} />
            </mesh>
          ))}
        </group>
      );
    case "silla":
      return (
        <group>
          {/* asiento */}
          <mesh position={[0, h * 0.5, 0]} castShadow>
            <boxGeometry args={[w, 0.08, d]} />
            <meshStandardMaterial color={c} />
          </mesh>
          {/* respaldo */}
          <mesh position={[0, h * 0.75, -d / 2 + 0.04]} castShadow>
            <boxGeometry args={[w, h * 0.5, 0.06]} />
            <meshStandardMaterial color={c} />
          </mesh>
          {/* patas */}
          {[
            [-w / 2 + 0.04, -d / 2 + 0.04],
            [w / 2 - 0.04, -d / 2 + 0.04],
            [-w / 2 + 0.04, d / 2 - 0.04],
            [w / 2 - 0.04, d / 2 - 0.04],
          ].map(([px, pz], i) => (
            <mesh key={i} position={[px, h * 0.25, pz]} castShadow>
              <boxGeometry args={[0.05, h * 0.5, 0.05]} />
              <meshStandardMaterial color={c} />
            </mesh>
          ))}
        </group>
      );
    case "lampara":
      return (
        <group>
          {/* base */}
          <mesh position={[0, 0.03, 0]} castShadow>
            <cylinderGeometry args={[w / 2, w / 2, 0.06, 24]} />
            <meshStandardMaterial color="#333" />
          </mesh>
          {/* poste */}
          <mesh position={[0, h * 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, h, 16]} />
            <meshStandardMaterial color="#333" />
          </mesh>
          {/* pantalla */}
          <mesh position={[0, h - 0.1, 0]} castShadow>
            <cylinderGeometry args={[w / 2, w / 2.6, 0.2, 24]} />
            <meshStandardMaterial color={c} emissive="#fff2cc" emissiveIntensity={0.4} />
          </mesh>
        </group>
      );
    case "estante":
      return (
        <group>
          <mesh position={[0, h / 2, 0]} castShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={c} />
          </mesh>
          {/* niveles */}
          {[0.25, 0.5, 0.75].map((f, i) => (
            <mesh key={i} position={[0, h * f, d / 2 - 0.01]}>
              <boxGeometry args={[w * 0.94, 0.03, 0.02]} />
              <meshStandardMaterial color="#2a2a2a" />
            </mesh>
          ))}
        </group>
      );
    case "decoracion":
    default:
      return (
        <mesh position={[0, Math.max(h, 0.02) / 2, 0]} castShadow>
          <boxGeometry args={[w, Math.max(h, 0.02), d]} />
          <meshStandardMaterial color={c} />
        </mesh>
      );
  }
}
