// app/api/upload/route.ts
import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

const STORAGE = path.join(process.cwd(), "storage");

export async function POST(req: Request) {
  const formData = await req.formData();
  const file = formData.get("file") as File;
  const relativePath = formData.get("relativePath") as string;
  const folder = (formData.get("folder") as string) || "";

  if (!file) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }

  // Sanitize filename and path
  const sanitizePath = (inputPath: string): string => {
    return inputPath
      .split("/")
      .map((part) => part.replace(/[<>:"/\\|?*]/g, "_"))
      .join("/");
  };

  const safeRelativePath = sanitizePath(relativePath);

  // Build target path
  let targetPath: string;
  if (folder) {
    targetPath = path.join(STORAGE, folder, safeRelativePath);
  } else {
    targetPath = path.join(STORAGE, safeRelativePath);
  }

  // Security check
  const normalizedTarget = path.normalize(targetPath);
  const normalizedStorage = path.normalize(STORAGE);

  if (!normalizedTarget.startsWith(normalizedStorage)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 403 });
  }

  // Create directory if it doesn't exist
  const targetDir = path.dirname(targetPath);
  fs.mkdirSync(targetDir, { recursive: true });

  // Write file
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(targetPath, buffer);

  return NextResponse.json({ success: true });
}
