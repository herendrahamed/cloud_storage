import { hash as _hash } from "bcrypt";

async function generateHash() {
  const password = "adminadmin1234"; // Ganti dengan password yang diinginkan
  const saltRounds = 10;

  try {
    const hash = await _hash(password, saltRounds);
    console.log("Password:", password);
    console.log("Hash:", hash);
    console.log("\nCopy hash ini ke file users.json:");
    console.log(`"password": "${hash}"`);
  } catch (error) {
    console.error("Error:", error);
  }
}

generateHash();
