import { NextResponse, type NextRequest } from "next/server";
import { isR2Configured, readLocalUpload } from "@/lib/storage";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  if (isR2Configured() || process.env.VERCEL === "1") {
    return new NextResponse(null, { status: 404 });
  }

  const { path: segments } = await context.params;
  const key = segments.join("/");
  const buffer = await readLocalUpload(key);

  if (!buffer) {
    return new NextResponse(null, { status: 404 });
  }

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
