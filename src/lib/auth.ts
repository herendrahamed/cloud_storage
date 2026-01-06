import fs from "fs";
import path from "path";
import { Session } from "@/types/session";

export async function verifySession(token: string): Promise<boolean> {
  try {
    const sessionsPath = path.join(process.cwd(), "data", "sessions.json");

    if (!fs.existsSync(sessionsPath)) {
      return false;
    }

    const sessionsData = fs.readFileSync(sessionsPath, "utf-8");
    const sessions: Session[] = JSON.parse(sessionsData);

    const now = new Date();

    // Cari session yang valid
    const validSession = sessions.find((session: Session) => {
      return session.token === token && new Date(session.expires) > now;
    });

    return !!validSession;

    // Bersihkan session yang expired
    cleanupExpiredSessions(sessions);
  } catch (error: unknown) {
    console.error("Session verification error:", error);
    return false;
  }
}

// Fungsi untuk membersihkan session yang expired
async function cleanupExpiredSessions(sessions: Session[]): Promise<void> {
  try {
    const now = new Date();
    const validSessions = sessions.filter((session: Session) => {
      return new Date(session.expires) > now;
    });

    // Simpan kembali hanya session yang valid
    const sessionsPath = path.join(process.cwd(), "data", "sessions.json");
    fs.writeFileSync(sessionsPath, JSON.stringify(validSessions, null, 2));
  } catch (error: unknown) {
    console.error("Session cleanup error:", error);
  }
}
