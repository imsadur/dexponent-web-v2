// Liveness/readiness probe for the Kubernetes deployment and the image smoke test.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ status: "ok", service: "main-website" });
}
