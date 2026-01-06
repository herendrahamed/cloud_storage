"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";

// Tipe untuk response dari API
interface LoginResponse {
  success?: boolean;
  error?: string;
  username?: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleUsernameChange = (e: ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value);
  };

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!username.trim() || !password.trim()) {
      setError("Username and password are required.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data: LoginResponse = await response.json();

      if (!response.ok) {
        const errorMessage = data.error || "Login failed";
        throw new Error(errorMessage);
      }

      if (data.success) {
        // Redirect setelah login berhasil
        router.push("/");
        router.refresh(); // Refresh untuk update session
      } else {
        throw new Error("Login failed");
      }
    } catch (err: unknown) {
      // Type-safe error handling
      if (err instanceof Error) {
        setError(err.message);
      } else if (typeof err === "string") {
        setError(err);
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0d1117] flex items-center justify-center">
      <div className="w-[400px] max-w-full">
        <div
          className="rounded-xl border border-[#30363d]
                     bg-[#0d1117] p-20
                     space-y-0
                     shadow-[0_0_0_1px_rgba(48,54,61,0.4),0_8px_24px_rgba(0,0,0,0.6)]"
        >
          {/* Header */}
          <div className="text-center space-y-0">
            <h1 className="text-2xl font-semibold text-white">CLOUD STORAGE</h1>
            <p className="text-sm text-[#8b949e]">Sry just me can use</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="py-8">
            {/* Username */}
            <div className="space-y-3">
              <label
                htmlFor="username"
                className="text-xs tracking-wide text-[#8b949e]"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={handleUsernameChange}
                placeholder="Enter your username"
                className="w-full h-10 rounded-md
                           bg-[#010409] border border-[#30363d]
                           px-3 text-sm text-white
                           placeholder-[#6e7681]
                           focus:outline-none
                           focus:border-[#58a6ff]
                           focus:ring-1 focus:ring-[#58a6ff]"
                disabled={loading}
                aria-label="Username"
                aria-required="true"
              />
            </div>

            {/* Password */}
            <div className="py-3">
              <label
                htmlFor="password"
                className="text-xs tracking-wide text-[#8b949e]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder="Enter your password"
                  className="w-full h-10 rounded-md
                             bg-[#010409] border border-[#30363d]
                             px-3 pr-10 text-sm text-white
                             placeholder-[#6e7681]
                             focus:outline-none
                             focus:border-[#58a6ff]
                             focus:ring-1 focus:ring-[#58a6ff]"
                  disabled={loading}
                  aria-label="Password"
                  aria-required="true"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 
                           text-[#6e7681] hover:text-white
                           focus:outline-none focus:ring-2 focus:ring-[#58a6ff] rounded"
                  onClick={togglePasswordVisibility}
                  disabled={loading}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="py-2">
                <p
                  className="text-sm text-[#f85149] bg-[#f8514910] 
                           p-2 rounded border border-[#f8514930]"
                  role="alert"
                  aria-live="assertive"
                >
                  {error}
                </p>
              </div>
            )}

            <div className="h-4"></div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-md 
                         bg-[#238636] text-sm font-medium text-white
                         hover:bg-[#2ea043] disabled:opacity-50 
                         disabled:cursor-not-allowed disabled:hover:bg-[#238636]
                         transition-colors duration-200
                         focus:outline-none focus:ring-2 focus:ring-[#58a6ff]"
              aria-busy={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin h-4 w-4 mr-2 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Signing in...
                </span>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {/* Footer */}
          <footer>
            <p className="text-center text-xs text-[#6e7681]">
              Cloud storage created by @herendrahamed
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
