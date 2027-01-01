import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { BEACH_PATH, SECTIONS } from "@/lib/sections";
import SimplePage from "@/components/simple-page";
import Guide from "@/components/guide";
import { BeachInfo } from "@/components/official";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const S = SECTIONS[lang].beach;
  return pageMeta(lang, BEACH_PATH, S.title, S.description);
}

export default async function Beach({ params }: Props) {
  const lang = (await params).lang as Lang;
  const S = SECTIONS[lang].beach;
  return (
    <SimplePage lang={lang} path={BEACH_PATH} {...S}>
      <Guide lang={lang} parts={["beach"]} top="pt-2" />
      <BeachInfo />
      <Guide lang={lang} parts={["flags", "uv"]} top="pt-8" />
    </SimplePage>
  );
}
