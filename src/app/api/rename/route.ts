// app/api/rename/route.ts
import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const BASE_DIR = path.join(process.cwd(), "storage"); // Ganti dari "uploads" ke "storage"

type RenameBody = {
  oldName: string;
  newName: string;
};

export async function POST(req: Request) {
  try {
    const body: RenameBody = await req.json();
    const { oldName, newName } = body;

    if (!oldName || !newName) {
      return NextResponse.json(
        { error: "oldName and newName are required" },
        { status: 400 }
      );
    }

    // Membersihkan path seperti di API download
    const safeOldPath = path
      .normalize(oldName)
      .replace(/^(\.\.(\/|\\|$))+/, "");
    const safeNewPath = path
      .normalize(newName)
      .replace(/^(\.\.(\/|\\|$))+/, "");

    const oldPath = path.join(BASE_DIR, safeOldPath);
    const newPath = path.join(BASE_DIR, safeNewPath);

    // Debug logging
    console.log("RENAME DEBUG:");
    console.log("Base dir:", BASE_DIR);
    console.log("Old name from request:", oldName);
    console.log("New name from request:", newName);
    console.log("Old path:", oldPath);
    console.log("New path:", newPath);
    console.log(
      "Old path exists:",
      await fs
        .access(oldPath)
        .then(() => true)
        .catch(() => false)
    );

    // prevent path traversal
    if (!oldPath.startsWith(BASE_DIR) || !newPath.startsWith(BASE_DIR)) {
      return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    }

    // Cek apakah file/folder lama ada
    try {
      await fs.access(oldPath);
    } catch {
      return NextResponse.json(
        { error: "Source file/folder not found" },
        { status: 404 }
      );
    }

    // Cek apakah file/folder baru sudah ada
    try {
      await fs.access(newPath);
      return NextResponse.json(
        { error: "Target file/folder already exists" },
        { status: 400 }
      );
    } catch {
      // Target tidak ada, lanjutkan
    }

    await fs.rename(oldPath, newPath);

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rename failed";
    console.error("Rename error:", error);

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
