import { NextRequest } from "next/server";
import { jsonOk, jsonErr } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/auth";
import { supabaseAdmin } from "@/lib/supabase";

const BUCKET_MAP: Record<string, string> = {
  product: "products",
  banner: "banners",
  blog: "blog",
  category: "categories",
  branding: "branding",
};

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ folder: string }> }
) {
  try {
    await requireAdmin();
    const { folder: key } = await params;
    const bucketName = BUCKET_MAP[key];
    if (!bucketName) return jsonErr("Invalid folder", 400);

    const formData = await req.formData();
    const file = formData.get("image");
    if (!file || !(file instanceof Blob)) return jsonErr("No image file", 400);

    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.length > 5 * 1024 * 1024) return jsonErr("File too large", 400);

    const ext = (file as File).name?.split(".").pop()?.toLowerCase() || "jpg";
    const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { data, error } = await supabaseAdmin.storage
      .from(bucketName)
      .upload(name, buf, {
        contentType: (file as File).type || `image/${ext}`,
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      console.error("Supabase Storage Error:", error);
      return jsonErr(`Upload failed: ${error.message}`, 500);
    }

    const { data: { publicUrl } } = supabaseAdmin.storage
      .from(bucketName)
      .getPublicUrl(name);

    return jsonOk({ url: publicUrl });
  } catch (e) {
    if (e instanceof Error && e.message === "FORBIDDEN") return jsonErr("Forbidden", 403);
    console.error(e);
    return jsonErr("Upload failed", 500);
  }
}
