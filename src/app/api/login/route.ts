// Di file route.ts pertama untuk login
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { User } from "@/types/user";
import { Session } from "@/types/session";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { username, password }: { username: string; password: string } =
      await req.json();

    // Validasi input
    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password required" },
        { status: 400 }
      );
    }

    const usersPath = path.join(process.cwd(), "data", "users.json");

    if (!fs.existsSync(usersPath)) {
      return NextResponse.json(
        { error: "Authentication service unavailable" },
        { status: 500 }
      );
    }

    const users: User[] = JSON.parse(fs.readFileSync(usersPath, "utf-8"));
    const user = users.find((u: User) => u.username === username);

    if (!user) {
      // Delay untuk prevent timing attacks
      await bcrypt.compare("dummy", "$2a$10$dummydummyhash");
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Generate secure session token
    const sessionToken = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 jam

    const res = NextResponse.json({
      success: true,
      username: user.username,
    });

    // Set secure cookie
    res.cookies.set("session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      expires: expires,
    });

    // Simpan session
    const sessionsPath = path.join(process.cwd(), "data", "sessions.json");
    let sessions: Session[] = [];

    if (fs.existsSync(sessionsPath)) {
      sessions = JSON.parse(fs.readFileSync(sessionsPath, "utf-8"));
    }

    const newSession: Session = {
      token: sessionToken,
      username: user.username,
      expires: expires.toISOString(),
      createdAt: new Date().toISOString(),
    };

    sessions.push(newSession);
    fs.writeFileSync(sessionsPath, JSON.stringify(sessions, null, 2));

    return res;
  } catch (error: unknown) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
