// Di file route.ts kedua untuk /api/me
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { Session } from "@/types/session";

export async function GET(req: Request) {
  try {
    const cookie = req.headers.get("cookie") || "";
    const sessionCookie = cookie
      .split(";")
      .find((c: string) => c.trim().startsWith("session="));

    if (!sessionCookie) {
      return NextResponse.json({ loggedIn: false });
    }

    const token = sessionCookie.split("=")[1];
    const sessionsPath = path.join(process.cwd(), "data", "sessions.json");

    if (!fs.existsSync(sessionsPath)) {
      return NextResponse.json({ loggedIn: false });
    }

    const sessionsData = fs.readFileSync(sessionsPath, "utf-8");
    const sessions: Session[] = JSON.parse(sessionsData);
    const now = new Date();

    // Cari session yang valid
    const validSession = sessions.find((session: Session) => {
      return session.token === token && new Date(session.expires) > now;
    });

    if (validSession) {
      return NextResponse.json({
        loggedIn: true,
        username: validSession.username,
      });
    }

    return NextResponse.json({ loggedIn: false });
  } catch (error: unknown) {
    console.error("Session check error:", error);
    return NextResponse.json({ loggedIn: false });
  }
}
