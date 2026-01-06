const fs = require("fs");
const path = require("path");

const uploadsDir = path.join(process.cwd(), "uploads");

function checkFiles() {
  console.log("=== CHECKING UPLOADS DIRECTORY ===");
  console.log("Uploads directory:", uploadsDir);

  if (!fs.existsSync(uploadsDir)) {
    console.log("❌ Uploads directory does not exist!");
    console.log("Creating uploads directory...");
    fs.mkdirSync(uploadsDir, { recursive: true });
    return;
  }

  const files = [];
  const folders = [];

  function walkDir(dir, prefix = "") {
    const items = fs.readdirSync(dir);

    items.forEach((item) => {
      const itemPath = path.join(dir, item);
      const stat = fs.statSync(itemPath);
      const relativePath = path.relative(uploadsDir, itemPath);

      if (stat.isDirectory()) {
        folders.push(relativePath);
        console.log(`${prefix}📁 ${item}/`);
        walkDir(itemPath, prefix + "  ");
      } else {
        files.push(relativePath);
        console.log(`${prefix}📄 ${item} (${stat.size} bytes)`);
      }
    });
  }

  walkDir(uploadsDir);

  console.log("\n=== SUMMARY ===");
  console.log(`Total files: ${files.length}`);
  console.log(`Total folders: ${folders.length}`);

  if (files.length > 0) {
    console.log("\nFile list:");
    files.forEach((file) => console.log(`  - ${file}`));
  }
}

checkFiles();
