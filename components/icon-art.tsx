/* Dibujo del icono de la app (sol sobre el mar y la arena) para ImageResponse */
export function IconArt({ size }: { size: number }) {
  const s = size;
  const band = (top: number, color: string) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: s * top, bottom: 0, display: "flex" }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: (i - 0.5) * (s / 4) + (top > 0.6 ? s / 8 : 0),
            top: 0,
            width: s / 4,
            height: s * 0.1,
            borderRadius: "50%",
            background: color,
          }}
        />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: s * 0.05, bottom: 0, background: color }} />
    </div>
  );
  return (
    <div style={{ width: s, height: s, display: "flex", position: "relative", background: "#0a2a4f", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: s * 0.3, top: s * 0.16, width: s * 0.4, height: s * 0.4, borderRadius: "50%", background: "#fbbf24" }} />
      {band(0.56, "#7dd3fc")}
      {band(0.67, "#38bdf8")}
      {band(0.78, "#0ea5e9")}
      <div style={{ position: "absolute", left: 0, right: 0, top: s * 0.92, bottom: 0, background: "#f5deb3" }} />
    </div>
  );
}
