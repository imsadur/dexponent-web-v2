// Static backdrop for the DTF Strategies section: the green radial glow and faint vertical
// stripes from v1's TokenBackground, without the animated 3D coins (no canvas, no JS).
export default function StripeBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 60% 70% at 72% 40%, #0c3a2a, transparent 70%), linear-gradient(170deg, #06231a 0%, #020a07 70%)",
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "repeating-linear-gradient(90deg, transparent 0, transparent 8px, rgba(110,230,170,.035) 11px, rgba(110,230,170,.035) 15px, transparent 18px, transparent 28px)",
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,.35) 25%, #000 60%, #000 100%)",
          maskImage: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,.35) 25%, #000 60%, #000 100%)",
        }}
      >
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, #020a07 0%, rgba(2,10,7,.6) 20%, transparent 50%)" }} />
      </div>
    </div>
  );
}
