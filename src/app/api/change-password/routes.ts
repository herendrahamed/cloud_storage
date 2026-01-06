// app/api/change-password/route.ts
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { User } from "@/types/user";
import { Session } from "@/types/session";

export async function POST(req: Request) {
  try {
    // 1. Cek session dari cookie
    const cookie = req.headers.get("cookie") || "";
    const sessionCookie = cookie
      .split(";")
      .find((c: string) => c.trim().startsWith("session="));

    if (!sessionCookie) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const token = sessionCookie.split("=")[1];

    // 2. Validasi session
    const sessionsPath = path.join(process.cwd(), "data", "sessions.json");
    let sessions: Session[] = [];

    if (fs.existsSync(sessionsPath)) {
      sessions = JSON.parse(fs.readFileSync(sessionsPath, "utf-8"));
    }

    const now = new Date();
    const validSession = sessions.find(
      (session: Session) =>
        session.token === token && new Date(session.expires) > now
    );

    if (!validSession) {
      return NextResponse.json(
        { error: "Invalid or expired session" },
        { status: 401 }
      );
    }

    const username = validSession.username;

    // 3. Ambil data dari request
    const { oldPassword, newPassword } = await req.json();

    if (!oldPassword || !newPassword) {
      return NextResponse.json(
        { error: "Old password and new password are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters" },
        { status: 400 }
      );
    }

    // 4. Baca dan update users.json
    const usersPath = path.join(process.cwd(), "data", "users.json");
    const users: User[] = JSON.parse(fs.readFileSync(usersPath, "utf-8"));

    const userIndex = users.findIndex((u: User) => u.username === username);

    if (userIndex === -1) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const user = users[userIndex];

    // 5. Verifikasi password lama
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Old password is incorrect" },
        { status: 400 }
      );
    }

    // 6. Hash password baru dan update
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    users[userIndex].password = hashedNewPassword;

    // 7. Simpan ke file
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));

    // 8. Hapus semua session user (logout dari semua perangkat)
    const updatedSessions = sessions.filter(
      (session: Session) => session.username !== username
    );
    fs.writeFileSync(sessionsPath, JSON.stringify(updatedSessions, null, 2));

    return NextResponse.json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error: unknown) {
    console.error("Change password error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
