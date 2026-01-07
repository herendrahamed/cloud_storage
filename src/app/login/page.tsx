"use client";

import { useState, useCallback, FormEvent, ChangeEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";

interface LoginResponse {
  success?: boolean;
  error?: string;
  username?: string;
}

interface LoginForm {
  username: string;
  password: string;
}

// Komponen Input Field yang dapat digunakan kembali
const InputField = ({
  id,
  label,
  type,
  value,
  onChange,
  placeholder,
  disabled,
  required = true,
  rightElement,
}: {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  disabled: boolean;
  required?: boolean;
  rightElement?: React.ReactNode;
}) => (
  <div className="space-y-3">
    <label htmlFor={id} className="text-xs tracking-wide text-[#8b949e]">
      {label}
    </label>
    <div className="relative">
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className="w-full h-10 rounded-md bg-[#010409] border border-[#30363d]
                 px-3 text-sm text-white placeholder-[#6e7681]
                 focus:outline-none focus:border-[#58a6ff] focus:ring-1 focus:ring-[#58a6ff]
                 disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label={label}
        aria-required={required}
      />
      {rightElement}
    </div>
  </div>
);

// Komponen Error Message
const ErrorMessage = ({ message }: { message: string }) =>
  message ? (
    <div className="py-2" role="alert" aria-live="assertive">
      <p className="text-sm text-[#f85149] bg-[#f8514910] p-2 rounded border border-[#f8514930]">
        {message}
      </p>
    </div>
  ) : null;

// Komponen Loading Spinner
const LoadingSpinner = () => (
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
);

export default function LoginPage() {
  const router = useRouter();

  // State yang dikelompokkan
  const [form, setForm] = useState<LoginForm>({ username: "", password: "" });
  const [uiState, setUiState] = useState({
    showPassword: false,
    error: "",
    loading: false,
  });

  // Handler dengan useCallback untuk optimisasi
  const handleInputChange = useCallback(
    (field: keyof LoginForm) => (e: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    },
    []
  );

  const togglePasswordVisibility = useCallback(() => {
    setUiState((prev) => ({ ...prev, showPassword: !prev.showPassword }));
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUiState((prev) => ({ ...prev, error: "", loading: true }));

    if (!form.username.trim() || !form.password.trim()) {
      setUiState((prev) => ({
        ...prev,
        error: "Username and password are required.",
        loading: false,
      }));
      return;
    }

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data: LoginResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      if (data.success) {
        router.push("/");
        router.refresh();
      } else {
        throw new Error("Login failed");
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : typeof err === "string"
          ? err
          : "An unexpected error occurred";
      setUiState((prev) => ({ ...prev, error: errorMessage }));
    } finally {
      setUiState((prev) => ({ ...prev, loading: false }));
    }
  };

  // Right element untuk password field
  const passwordRightElement = (
    <button
      type="button"
      className="absolute right-3 top-1/2 transform -translate-y-1/2 
               text-[#6e7681] hover:text-white focus:outline-none 
               focus:ring-2 focus:ring-[#58a6ff] rounded p-1"
      onClick={togglePasswordVisibility}
      disabled={uiState.loading}
      aria-label={uiState.showPassword ? "Hide password" : "Show password"}
      aria-pressed={uiState.showPassword}
    >
      {uiState.showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );

  return (
    <main className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div
          className="rounded-xl border border-[#30363d] bg-[#0d1117] p-8 md:p-10
                     shadow-[0_0_0_1px_rgba(48,54,61,0.4),0_8px_24px_rgba(0,0,0,0.6)]"
        >
          {/* Header */}
          <div className="text-center space-y-2 mb-8">
            <h1 className="text-2xl font-semibold text-white">CLOUD STORAGE</h1>
            <p className="text-sm text-[#8b949e]">Sry just me can use</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <InputField
              id="username"
              label="Username"
              type="text"
              value={form.username}
              onChange={handleInputChange("username")}
              placeholder="Enter your username"
              disabled={uiState.loading}
            />

            <InputField
              id="password"
              label="Password"
              type={uiState.showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleInputChange("password")}
              placeholder="Enter your password"
              disabled={uiState.loading}
              rightElement={passwordRightElement}
            />

            <ErrorMessage message={uiState.error} />

            <button
              type="submit"
              disabled={uiState.loading}
              className="w-full h-10 rounded-md bg-[#238636] text-sm font-medium text-white
                       hover:bg-[#2ea043] disabled:opacity-50 disabled:cursor-not-allowed 
                       transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#58a6ff]
                       flex items-center justify-center"
              aria-busy={uiState.loading}
            >
              {uiState.loading ? <LoadingSpinner /> : "Sign in"}
            </button>
          </form>

          {/* Footer */}
          <footer className="mt-8 pt-6 border-t border-[#30363d]">
            <p className="text-center text-xs text-[#6e7681]">
              Cloud storage created by @herendrahamed
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
