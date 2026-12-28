"use client";

import { useEffect, useState } from "react";
import NauticLive from "./nautic-live";
import { OfficialAlerts, useWarnings } from "./official";

/* Cabecera de la página de kite: el aviso oficial y el viento en directo aparecen a la vez,
   para que el aviso no empuje el panel cuando ya está en pantalla. Como mucho se esperan 2,5 s al aviso. */
export default function KiteTop() {
  const warnings = useWarnings();
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setWaited(true), 2500);
    return () => clearTimeout(id);
  }, []);
  if (warnings === null && !waited) return <div className="mt-5 h-[1100px] animate-pulse rounded-3xl bg-white/10 sm:h-[960px]" aria-hidden />;
  return (
    <>
      <OfficialAlerts warnings={warnings} context="kite" />
      <div className="mt-5">
        <NauticLive />
      </div>
    </>
  );
}
