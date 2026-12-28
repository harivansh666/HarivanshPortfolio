import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isCloudinaryConfigured, uploadImage, uploadRaw } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
/** Without Cloudinary, store avatar/cover URLs inline (cap size so DB stays small). */
const MAX_INLINE_IMAGE_BYTES = 800 * 1024;
const MAX_RAW_BYTES = 40 * 1024 * 1024;

function approxBytesFromDataUri(data: string): number {
  const base64 = data.includes(",") ? data.split(",")[1] ?? "" : data;
  return Math.floor((base64.length * 3) / 4);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { data, folder, kind } = body as {
      data?: string;
      folder?: string;
      kind?: "image" | "raw";
    };

    if (!data) {
      return NextResponse.json({ error: "No file data provided" }, { status: 400 });
    }

    const uploadKind = kind === "raw" ? "raw" : "image";
    const maxBytes = uploadKind === "raw" ? MAX_RAW_BYTES : MAX_IMAGE_BYTES;
    if (approxBytesFromDataUri(data) > maxBytes) {
      return NextResponse.json(
        { error: `File too large (max ${uploadKind === "raw" ? "40MB" : "5MB"})` },
        { status: 400 }
      );
    }

    if (!isCloudinaryConfigured()) {
      if (uploadKind === "raw") {
        return NextResponse.json(
          {
            error:
              "File uploads need Cloudinary. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to your environment, or paste a hosted download URL instead.",
          },
          { status: 503 }
        );
      }
      if (approxBytesFromDataUri(data) > MAX_INLINE_IMAGE_BYTES) {
        return NextResponse.json(
          {
            error:
              "Without Cloudinary, compress the image (~800KB max) or add Cloudinary env vars for larger files.",
          },
          { status: 400 }
        );
      }
      if (!data.startsWith("data:image/")) {
        return NextResponse.json({ error: "Invalid image payload" }, { status: 400 });
      }
      return NextResponse.json({ url: data });
    }

    const url =
      uploadKind === "raw"
        ? await uploadRaw(data, folder || "portfolio/store")
        : await uploadImage(data, folder || "portfolio");

    return NextResponse.json({ url });
  } catch (error) {
    console.error("[POST /api/upload]", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
