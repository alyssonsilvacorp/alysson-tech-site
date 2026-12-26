import { getSmartBusiness } from "../../../../lib/smart-business";

export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== "debora-nascimento") return new Response(null, { status: 404 });
  const business = await getSmartBusiness(slug);
  const photo = business?.logoUrl;
  if (!photo || photo.length > 100000 || !/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo)) {
    return new Response(null, { status: 404 });
  }
  const bytes = Uint8Array.from(Buffer.from(photo.slice("data:image/webp;base64,".length), "base64"));
  return new Response(bytes, { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" } });
}
