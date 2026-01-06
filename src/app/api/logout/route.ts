// app/api/logout/route.ts
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { Session } from "@/types/session";

export async function POST(req: Request) {
  try {
    // Dapatkan token dari cookie
    const cookie = req.headers.get("cookie") || "";
    const sessionCookie = cookie
      .split(";")
      .find((c: string) => c.trim().startsWith("session="));

    if (!sessionCookie) {
      return NextResponse.json({ success: true });
    }

    const token = sessionCookie.split("=")[1];

    // Hapus session dari file
    const sessionsPath = path.join(process.cwd(), "data", "sessions.json");

    if (fs.existsSync(sessionsPath)) {
      const sessions: Session[] = JSON.parse(
        fs.readFileSync(sessionsPath, "utf-8")
      );
      const updatedSessions = sessions.filter(
        (session: Session) => session.token !== token
      );
      fs.writeFileSync(sessionsPath, JSON.stringify(updatedSessions, null, 2));
    }

    // Hapus cookie dan redirect
    const response = NextResponse.json({ success: true });
    response.cookies.delete("session");

    return response;
  } catch (error: unknown) {
    console.error("Logout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
