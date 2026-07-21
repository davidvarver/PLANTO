"use client";

import { useRef, useState } from "react";
import { useDesign, type FloorPoint } from "@/store/design";

type Pt = { x: number; y: number };
type Mode = "draw" | "calibrate";

export function PlanEditor({ onDone }: { onDone: () => void }) {
  const { planImage, setPlanImage, setRoom, wallHeight, setWallHeight } =
    useDesign();
  const svgRef = useRef<SVGSVGElement>(null);

  const [mode, setMode] = useState<Mode>("draw");
  const [poly, setPoly] = useState<Pt[]>([]);
  const [cal, setCal] = useState<Pt[]>([]);
  const [realMeters, setRealMeters] = useState("3");
  const [scale, setScale] = useState<number | null>(null); // cm por pixel
  const [error, setError] = useState("");

  // rectángulo rápido
  const [rectW, setRectW] = useState("4");
  const [rectL, setRectL] = useState("5");

  function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPlanImage(reader.result as string);
    reader.readAsDataURL(file);
    setPoly([]);
    setCal([]);
    setScale(null);
  }

  const [detecting, setDetecting] = useState(false);

  // Detección asistida (beta): estima el contorno del cuarto a partir de los
  // trazos oscuros del plano. No es reconocimiento CAD; siempre es ajustable.
  function detectWalls() {
    setError("");
    if (!planImage) {
      setError("Sube un plano primero.");
      return;
    }
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cw = Math.round(rect.width);
    const ch = Math.round(rect.height);
    setDetecting(true);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(cw / img.width, ch / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const ox = (cw - dw) / 2;
      const oy = (ch - dh) / 2;
      const canvas = document.createElement("canvas");
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setDetecting(false);
        return;
      }
      ctx.drawImage(img, ox, oy, dw, dh);
      const data = ctx.getImageData(0, 0, cw, ch).data;
      let minX = cw;
      let minY = ch;
      let maxX = 0;
      let maxY = 0;
      let found = false;
      for (let y = 0; y < ch; y += 2) {
        for (let x = 0; x < cw; x += 2) {
          const i = (y * cw + x) * 4;
          const alpha = data[i + 3];
          const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
          if (alpha > 40 && lum < 115) {
            found = true;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      setDetecting(false);
      if (!found || maxX - minX < 20 || maxY - minY < 20) {
        setError(
          "No pude detectar muros con claridad. Traza el contorno manualmente."
        );
        return;
      }
      setPoly([
        { x: minX, y: minY },
        { x: maxX, y: minY },
        { x: maxX, y: maxY },
        { x: minX, y: maxY },
      ]);
      setMode("calibrate");
    };
    img.onerror = () => {
      setDetecting(false);
      setError("No se pudo leer la imagen del plano.");
    };
    img.src = planImage;
  }

  function svgClick(e: React.MouseEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const p = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (mode === "draw") {
      setPoly((prev) => [...prev, p]);
    } else {
      setCal((prev) => (prev.length >= 2 ? [p] : [...prev, p]));
    }
  }

  function applyCalibration() {
    if (cal.length < 2) {
      setError("Marca dos puntos sobre una medida conocida del plano.");
      return;
    }
    const d = Math.hypot(cal[1].x - cal[0].x, cal[1].y - cal[0].y);
    const meters = Number(realMeters);
    if (!meters || d < 2) {
      setError("Distancia inválida.");
      return;
    }
    setScale((meters * 100) / d);
    setError("");
  }

  function generate() {
    setError("");
    if (poly.length < 3) {
      setError("Traza al menos 3 esquinas del cuarto (modo Muros).");
      return;
    }
    if (!scale) {
      setError("Primero calibra la escala con una medida conocida.");
      return;
    }
    const cx = poly.reduce((s, p) => s + p.x, 0) / poly.length;
    const cy = poly.reduce((s, p) => s + p.y, 0) / poly.length;
    const points: FloorPoint[] = poly.map((p) => ({
      x: (p.x - cx) * scale,
      z: (p.y - cy) * scale,
    }));
    setRoom(points);
    onDone();
  }

  function generateRect() {
    const w = Number(rectW) * 100;
    const l = Number(rectL) * 100;
    if (!w || !l) {
      setError("Ingresa ancho y largo válidos.");
      return;
    }
    setRoom([
      { x: -w / 2, z: -l / 2 },
      { x: w / 2, z: -l / 2 },
      { x: w / 2, z: l / 2 },
      { x: -w / 2, z: l / 2 },
    ]);
    onDone();
  }

  const polyStr = poly.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="card overflow-hidden">
        <div
          className="relative bg-stone-100"
          style={{ height: 460 }}
        >
          {planImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={planImage}
              alt="plano"
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-center text-stone-400">
              <div>
                <p className="text-sm">Sube el plano para trazar los muros</p>
                <p className="text-xs">
                  (o usa el cuarto rectangular rápido de la derecha)
                </p>
              </div>
            </div>
          )}
          <svg
            ref={svgRef}
            onClick={svgClick}
            className="absolute inset-0 h-full w-full cursor-crosshair"
          >
            {poly.length > 1 && (
              <polygon
                points={polyStr}
                fill="rgba(217,119,6,0.15)"
                stroke="#d97706"
                strokeWidth={2}
              />
            )}
            {poly.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={5} fill="#d97706" />
            ))}
            {cal.length === 2 && (
              <line
                x1={cal[0].x}
                y1={cal[0].y}
                x2={cal[1].x}
                y2={cal[1].y}
                stroke="#2563eb"
                strokeWidth={3}
                strokeDasharray="6 4"
              />
            )}
            {cal.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={5} fill="#2563eb" />
            ))}
          </svg>
        </div>
      </div>

      <aside className="space-y-5">
        <div className="card space-y-3 p-5">
          <h2 className="text-sm font-semibold">1. Plano</h2>
          <input
            type="file"
            accept="image/*"
            onChange={onUpload}
            className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-stone-900 file:px-3 file:py-2 file:text-white"
          />
          <p className="text-xs text-stone-500">
            También puedes exportar tu PDF a imagen y subirla.
          </p>
        </div>

        <div className="card space-y-3 p-5">
          <h2 className="text-sm font-semibold">2. Trazar y calibrar</h2>
          <button
            className="btn-accent w-full"
            onClick={detectWalls}
            disabled={detecting || !planImage}
          >
            {detecting ? "Detectando…" : "Detectar muros del plano (beta)"}
          </button>
          <p className="text-xs text-stone-500">
            Estima el contorno a partir de los trazos del plano. Es una ayuda:
            revísalo y ajusta las esquinas si hace falta.
          </p>
          <div className="flex gap-2">
            <button
              className={mode === "draw" ? "btn-primary flex-1" : "btn-secondary flex-1"}
              onClick={() => setMode("draw")}
            >
              Muros
            </button>
            <button
              className={
                mode === "calibrate" ? "btn-primary flex-1" : "btn-secondary flex-1"
              }
              onClick={() => setMode("calibrate")}
            >
              Calibrar
            </button>
          </div>
          <p className="text-xs text-stone-500">
            {mode === "draw"
              ? "Haz clic en cada esquina del cuarto para trazar el contorno."
              : "Marca dos puntos sobre una medida conocida (ej. una pared) e indica su longitud real."}
          </p>

          {mode === "calibrate" && (
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="label">Longitud real (m)</label>
                <input
                  className="input"
                  type="number"
                  value={realMeters}
                  onChange={(e) => setRealMeters(e.target.value)}
                />
              </div>
              <button className="btn-secondary" onClick={applyCalibration}>
                Aplicar
              </button>
            </div>
          )}

          <div className="flex gap-2">
            <button
              className="btn-secondary flex-1"
              onClick={() => {
                setPoly([]);
                setCal([]);
              }}
            >
              Borrar trazo
            </button>
          </div>

          <div className="rounded-lg bg-stone-50 p-2 text-xs text-stone-600">
            Esquinas: {poly.length} · Escala:{" "}
            {scale ? `${scale.toFixed(1)} cm/px ✓` : "sin calibrar"}
          </div>
        </div>

        <div className="card space-y-3 p-5">
          <h2 className="text-sm font-semibold">3. Altura de muro</h2>
          <div className="flex items-center gap-2">
            <input
              className="input"
              type="number"
              value={wallHeight / 100}
              step={0.1}
              onChange={(e) =>
                setWallHeight(Math.max(1, Number(e.target.value)) * 100)
              }
            />
            <span className="text-sm text-stone-500">m</span>
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button className="btn-accent w-full py-3" onClick={generate}>
          Generar 3D desde el plano
        </button>

        <div className="card space-y-3 p-5">
          <h2 className="text-sm font-semibold">Atajo: cuarto rectangular</h2>
          <div className="flex items-end gap-2">
            <div>
              <label className="label">Ancho (m)</label>
              <input
                className="input"
                type="number"
                value={rectW}
                onChange={(e) => setRectW(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Largo (m)</label>
              <input
                className="input"
                type="number"
                value={rectL}
                onChange={(e) => setRectL(e.target.value)}
              />
            </div>
          </div>
          <button className="btn-secondary w-full" onClick={generateRect}>
            Generar cuarto rectangular
          </button>
        </div>
      </aside>
    </div>
  );
}
