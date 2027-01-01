import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { HISTORY_PATH, SECTIONS } from "@/lib/sections";
import SimplePage from "@/components/simple-page";
import Weather from "@/components/weather";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const S = SECTIONS[lang].history;
  return pageMeta(lang, HISTORY_PATH, S.title, S.description);
}

export default async function History({ params }: Props) {
  const lang = (await params).lang as Lang;
  const S = SECTIONS[lang].history;
  return (
    <SimplePage lang={lang} path={HISTORY_PATH} {...S}>
      <Weather view="history" />
    </SimplePage>
  );
}
