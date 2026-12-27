import { logoDataUri } from "@/lib/logo";

/* Icono de la app (para ImageResponse): el logo a sangre, sin esquinas redondeadas */
export function IconArt({ size, rounded = false }: { size: number; rounded?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={logoDataUri(rounded)} width={size} height={size} alt="" />;
}
