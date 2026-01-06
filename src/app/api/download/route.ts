// app/api/download/route.ts
import fs from "fs";
import path from "path";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const name = searchParams.get("name");

  if (!name) return new Response("Missing filename", { status: 400 });

  // Membersihkan path
  const safePath = path.normalize(name).replace(/^(\.\.(\/|\\|$))+/, "");

  // JIKA SEJAJAR DENGAN SRC:
  // process.cwd() sudah berada di root, jadi langsung ke "storage"
  const filePath = path.join(process.cwd(), "storage", safePath);

  // DEBUG: Cek di terminal VS Code
  console.log("Path absolut:", filePath);
  console.log("File ditemukan:", fs.existsSync(filePath));

  if (!fs.existsSync(filePath)) {
    return new Response("File tidak ditemukan", { status: 404 });
  }

  // Cek jika ini adalah file, bukan folder
  const stats = fs.statSync(filePath);
  if (stats.isDirectory()) {
    return new Response("Tidak bisa mendownload folder langsung", {
      status: 400,
    });
  }

  const fileStream = fs.createReadStream(filePath);

  // Bungkus stream untuk Response
  const stream = new ReadableStream({
    start(controller) {
      fileStream.on("data", (chunk) => controller.enqueue(chunk));
      fileStream.on("end", () => controller.close());
      fileStream.on("error", (err) => controller.error(err));
    },
  });

  const fileName = path.basename(safePath);

  return new Response(stream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(
        fileName
      )}`,
      "Content-Length": stats.size.toString(), // Bagus untuk menampilkan progres di browser
    },
  });
}
