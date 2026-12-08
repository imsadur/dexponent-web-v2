import { readFile } from "fs/promises";
import path from "path";
import { BRAND } from "../../lib/brand";

// Browsers and crawlers ask for /favicon.ico directly; serve the active logo version's icon.
export const dynamic = "force-static";

export async function GET() {
  const ico = await readFile(path.join(process.cwd(), "public", BRAND.favicon));
  return new Response(new Uint8Array(ico), { headers: { "Content-Type": "image/x-icon", "Cache-Control": "public, max-age=86400" } });
}
