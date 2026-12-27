/* Logo de MeteoPals: el sol detrás de las Illes Medes (Meda Gran, Meda Petita y el Carall Bernat), el mar y la arena.
   rounded=false para los iconos de la app: iOS y Android ya redondean las esquinas. */
export function logoSvg(rounded = true) {
  const rx = rounded ? 16 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><clipPath id="k"><rect width="64" height="64" rx="${rx}"/></clipPath></defs><g clip-path="url(#k)"><rect width="64" height="64" fill="#1d5fa8"/><circle cx="38" cy="24" r="11" fill="#fbbf24"/><path d="M12 40 C15 33 19 29 23 29 C26 29 28 32 30 35 C31 33 33 32 35 33 C37 34 39 37 40 40 Z" fill="#0a2a4f"/><path d="M42 40 L44.5 33 L46 36 L48 40 Z" fill="#0a2a4f"/><path d="M49 40 Q51.5 37 54 40 Z" fill="#0a2a4f"/><rect y="40" width="64" height="16" fill="#38bdf8"/><path d="M0 46 q8 -4 16 0 t16 0 t16 0 t16 0 V58 H0 Z" fill="#0ea5e9"/><path d="M0 55 Q32 50 64 55 V64 H0 Z" fill="#f5deb3"/></g></svg>`;
}
export const logoDataUri = (rounded = true) => `data:image/svg+xml;base64,${Buffer.from(logoSvg(rounded)).toString("base64")}`;
