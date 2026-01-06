export interface Session {
  token: string;
  username: string;
  expires: string; // ISO string
  createdAt: string;
  userAgent?: string;
  ip?: string;
}
