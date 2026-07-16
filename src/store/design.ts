import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProductDTO } from "@/lib/types";

// Punto en el plano de piso, en centímetros (mundo real)
export interface FloorPoint {
  x: number;
  z: number;
}

export interface PlacedItem {
  uid: string;
  product: ProductDTO;
  x: number; // cm
  z: number; // cm
  rot: number; // radianes, giro sobre eje Y
}

interface DesignState {
  planImage: string | null;
  roomPoints: FloorPoint[]; // polígono del cuarto en cm
  wallHeight: number; // cm
  budget: number; // presupuesto en MXN
  placed: PlacedItem[];
  selectedUid: string | null;

  setPlanImage: (img: string | null) => void;
  setRoom: (points: FloorPoint[]) => void;
  setWallHeight: (h: number) => void;
  setBudget: (b: number) => void;
  addItem: (product: ProductDTO) => void;
  moveItem: (uid: string, x: number, z: number) => void;
  rotateItem: (uid: string, rot: number) => void;
  removeItem: (uid: string) => void;
  select: (uid: string | null) => void;
  clearDesign: () => void;
  placedTotal: () => number;
}

function centroid(points: FloorPoint[]): FloorPoint {
  if (points.length === 0) return { x: 0, z: 0 };
  const s = points.reduce(
    (acc, p) => ({ x: acc.x + p.x, z: acc.z + p.z }),
    { x: 0, z: 0 }
  );
  return { x: s.x / points.length, z: s.z / points.length };
}

export const useDesign = create<DesignState>()(
  persist(
    (set, get) => ({
      planImage: null,
      roomPoints: [],
      wallHeight: 260,
      budget: 50000,
      placed: [],
      selectedUid: null,

      setPlanImage: (img) => set({ planImage: img }),
      setRoom: (points) => set({ roomPoints: points, placed: [] }),
      setWallHeight: (h) => set({ wallHeight: h }),
      setBudget: (b) => set({ budget: b }),
      addItem: (product) =>
        set((state) => {
          const c = centroid(state.roomPoints);
          const uid =
            typeof crypto !== "undefined" && "randomUUID" in crypto
              ? crypto.randomUUID()
              : Math.random().toString(36).slice(2);
          return {
            placed: [
              ...state.placed,
              { uid, product, x: c.x, z: c.z, rot: 0 },
            ],
            selectedUid: uid,
          };
        }),
      moveItem: (uid, x, z) =>
        set((state) => ({
          placed: state.placed.map((p) =>
            p.uid === uid ? { ...p, x, z } : p
          ),
        })),
      rotateItem: (uid, rot) =>
        set((state) => ({
          placed: state.placed.map((p) =>
            p.uid === uid ? { ...p, rot } : p
          ),
        })),
      removeItem: (uid) =>
        set((state) => ({
          placed: state.placed.filter((p) => p.uid !== uid),
          selectedUid: state.selectedUid === uid ? null : state.selectedUid,
        })),
      select: (uid) => set({ selectedUid: uid }),
      clearDesign: () =>
        set({ roomPoints: [], placed: [], planImage: null, selectedUid: null }),
      placedTotal: () =>
        get().placed.reduce((s, p) => s + p.product.price, 0),
    }),
    { name: "planto-design" }
  )
);
