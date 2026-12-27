import { ImageResponse } from "next/og";
import { IconArt } from "@/components/icon-art";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(<IconArt size={180} />, { width: 180, height: 180 });
}
