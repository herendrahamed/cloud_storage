import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

const STORAGE = path.join(process.cwd(), "storage");

export async function POST(req: Request) {
  try {
    const { name } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }

    const folderPath = path.join(STORAGE, ...name.split("/").filter(Boolean));

    // Security check
    const normalizedPath = path.normalize(folderPath);
    const normalizedStorage = path.normalize(STORAGE);

    if (!normalizedPath.startsWith(normalizedStorage)) {
      return NextResponse.json({ error: "Invalid path" }, { status: 403 });
    }

    // Cek jika sudah ada
    if (fs.existsSync(folderPath)) {
      return NextResponse.json(
        { error: "Folder already exists" },
        { status: 409 }
      );
    }

    fs.mkdirSync(folderPath, { recursive: true });

    return NextResponse.json({
      success: true,
      message: `Folder created: ${name}`,
    });
  } catch (error: unknown) {
    console.error("Create folder error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";

    return NextResponse.json(
      { error: `Create folder failed: ${errorMessage}` },
      { status: 500 }
    );
  }
}
