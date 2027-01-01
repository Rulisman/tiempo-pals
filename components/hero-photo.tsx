/* Foto de la playa de Pals y las Illes Medes detrás de la cabecera.
   Es una <img> con texto alternativo (no un fondo CSS) para que Google Imágenes la pueda indexar. */
export default function HeroPhoto({ alt }: { alt: string }) {
  const src = (w: number) => `/img/platja-de-pals-illes-medes-${w}.webp`;
  return (
    /* El recorte va aquí y no en la cabecera, para que los menús desplegables no queden cortados */
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute inset-x-0 top-0 h-[clamp(320px,62vw,560px)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src(1200)}
        srcSet={`${src(800)} 800w, ${src(1200)} 1200w, ${src(2000)} 2000w`}
        sizes="100vw"
        width={2000}
        height={545}
        alt={alt}
        fetchPriority="high"
        decoding="async"
        className="h-full w-full object-cover object-[52%_50%] [mask-image:linear-gradient(#000_55%,transparent)]"
      />
      {/* Oscurece un poco para que el texto blanco se lea bien */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a2a4f]/45 via-[#0a2a4f]/20 to-transparent" />
    </div>
    </div>
  );
}
