import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

const STORAGE = path.join(process.cwd(), "storage");

export async function POST(req: Request) {
  try {
    const { name } = await req.json();

    console.log("🗑️ Delete request:", { name });

    if (!name || typeof name !== "string") {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }

    // Normalize path dan gabungkan dengan STORAGE
    const targetPath = path.join(STORAGE, ...name.split("/").filter(Boolean));

    console.log("🗑️ Delete target:", {
      requested: name,
      targetPath,
      exists: fs.existsSync(targetPath),
    });

    // Security check: cegah directory traversal
    const normalizedTarget = path.normalize(targetPath);
    const normalizedStorage = path.normalize(STORAGE);

    if (!normalizedTarget.startsWith(normalizedStorage)) {
      console.error("Security violation:", {
        normalizedTarget,
        normalizedStorage,
      });
      return NextResponse.json({ error: "Invalid path" }, { status: 403 });
    }

    // Cek jika file/folder ada
    if (!fs.existsSync(targetPath)) {
      return NextResponse.json(
        {
          error: "File or folder not found",
          debug: { name, targetPath },
        },
        { status: 404 }
      );
    }

    const stat = fs.statSync(targetPath);

    try {
      if (stat.isDirectory()) {
        // 🔥 HAPUS FOLDER + ISI
        console.log(`Deleting folder: ${targetPath}`);
        fs.rmSync(targetPath, { recursive: true, force: true });
        console.log(`✅ Folder deleted: ${name}`);
      } else {
        // 🧾 HAPUS FILE
        console.log(`Deleting file: ${targetPath}`);
        fs.unlinkSync(targetPath);
        console.log(`✅ File deleted: ${name}`);
      }

      return NextResponse.json({
        success: true,
        message: `Deleted ${stat.isDirectory() ? "folder" : "file"}: ${name}`,
      });
    } catch (error: unknown) {
      console.error("Delete operation failed:", error);

      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      return NextResponse.json(
        {
          error: "Failed to delete",
          details: errorMessage,
        },
        { status: 500 }
      );
    }
  } catch (error: unknown) {
    console.error("Delete API error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";

    return NextResponse.json(
      { error: `Delete failed: ${errorMessage}` },
      { status: 500 }
    );
  }
}
