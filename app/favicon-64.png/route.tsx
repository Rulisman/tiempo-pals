import { ImageResponse } from "next/og";
import { IconArt } from "@/components/icon-art";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(<IconArt size={64} rounded />, { width: 64, height: 64 });
}
