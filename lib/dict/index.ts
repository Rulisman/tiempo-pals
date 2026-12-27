import type { Lang } from "../i18n";
import es, { type Dict } from "./es";
import ca from "./ca";
import en from "./en";
import fr from "./fr";
import de from "./de";
import nl from "./nl";

export type { Dict };
export const DICTS: Record<Lang, Dict> = { es, ca, en, fr, de, nl };
