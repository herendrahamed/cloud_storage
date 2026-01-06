import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const STORAGE = path.join(process.cwd(), "storage");

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const folder = url.searchParams.get("folder") || "";

    const targetDir = path.join(STORAGE, ...folder.split("/").filter(Boolean));

    console.log("📁 Files API:", { folder, targetDir });

    // Security check
    if (!path.normalize(targetDir).startsWith(path.normalize(STORAGE))) {
      return NextResponse.json({ error: "Invalid path" }, { status: 403 });
    }

    if (!fs.existsSync(targetDir)) {
      return NextResponse.json([], { status: 200 });
    }

    const files = fs.readdirSync(targetDir);
    const items = [];

    for (const file of files) {
      const filePath = path.join(targetDir, file);
      const stat = fs.statSync(filePath);

      items.push({
        name: file,
        type: stat.isDirectory() ? "folder" : "file",
        size: stat.isFile() ? stat.size : 0,
        uploaded: stat.birthtime.toISOString(), // Gunakan birthtime bukan ctime
      });
    }

    // Sort: folders first, then files
    items.sort((a, b) => {
      if (a.type === b.type) {
        return a.name.localeCompare(b.name);
      }
      return a.type === "folder" ? -1 : 1;
    });

    return NextResponse.json(items);
  } catch (error: unknown) {
    console.error("Files API error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";

    return NextResponse.json(
      { error: `Failed to list files: ${errorMessage}` },
      { status: 500 }
    );
  }
}
