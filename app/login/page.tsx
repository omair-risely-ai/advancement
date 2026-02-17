"use client";

import { useAuth } from "@/components/auth-provider";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeProvider, useTheme } from "@/components/theme-provider";
import { Sun, Moon, ArrowLeft, Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";

/**
 * Risely Logo SVG component
 */
function RiselyLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 49 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="0.25"
        width="48"
        height="48"
        rx="12"
        fill="url(#paint0_linear_login)"
      />
      <path
        d="M18.1746 18.3541H22.1289C25.5999 12.5952 31.0042 12.3754 34.2556 12.9909C34.7828 13.0788 35.1782 13.4744 35.2661 14.002C35.8812 17.2551 35.6615 22.6623 29.9058 26.1352V30.0917C29.9058 31.1907 29.2907 32.2457 28.324 32.8172L24.4576 35.1032C24.1061 35.2791 23.7106 35.323 23.4031 35.1032C23.0516 34.9274 22.8758 34.5757 22.8758 34.18V29.1685C22.8758 28.1574 22.4804 27.1902 21.7774 26.4869C21.0744 25.7835 20.1078 25.3878 19.0973 25.3878H14.0884C13.693 25.3878 13.3415 25.212 13.1657 24.8603C12.9461 24.5526 12.9461 24.1569 13.1657 23.8052L15.4505 19.9367C16.0217 18.9695 17.0761 18.3541 18.1746 18.3541ZM29.9058 16.5957C28.8952 16.5957 28.1483 17.387 28.1483 18.3541C28.1483 19.3652 28.8952 20.1125 29.9058 20.1125C30.8724 20.1125 31.6633 19.3652 31.6633 18.3541C31.6633 17.387 30.8724 16.5957 29.9058 16.5957Z"
        fill="white"
      />
      <path
        d="M20.328 33.3886C18.1751 35.5866 13.0345 35.2349 13.0345 35.2349C13.0345 35.2349 12.683 30.0915 14.8359 27.9374C16.3737 26.4427 18.8342 26.4427 20.328 27.9374C21.8219 29.4321 21.8219 31.8939 20.328 33.3886ZM18.263 30.0036C17.7797 29.476 16.9449 29.476 16.4616 30.0036C15.7146 30.7069 15.8465 32.4214 15.8465 32.4214C15.8465 32.4214 17.56 32.5533 18.263 31.806C18.7902 31.3224 18.7902 30.4871 18.263 30.0036Z"
        fill="url(#paint1_linear_login)"
      />
      <defs>
        <linearGradient
          id="paint0_linear_login"
          x1="46.823"
          y1="0"
          x2="2.19791"
          y2="46.3463"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#5533E2" stopOpacity="0.909804" />
          <stop offset="0.782165" stopColor="#2F1E7F" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_login"
          x1="20.1517"
          y1="28.024"
          x2="13.0309"
          y2="34.6684"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.112544" stopColor="#FF707E" />
          <stop offset="0.949303" stopColor="#FFA3AC" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Theme toggle button component
 */
function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg text-gray-600 dark:text-[#e5e5e5]/70 hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors"
      title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    >
      {theme === "light" ? (
        <Moon className="w-5 h-5" />
      ) : (
        <Sun className="w-5 h-5" />
      )}
    </button>
  );
}

/**
 * Navbar for login page
 */
function LoginNavbar({ onBack }: { onBack: () => void }) {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-[#202123]/80 backdrop-blur-md border-b border-gray-200 dark:border-[#3a3a3a]">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          {/* Back button and Logo */}
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 rounded-lg text-gray-600 dark:text-[#e5e5e5]/70 hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors"
              title="Back to home"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex-shrink-0 overflow-hidden">
                <RiselyLogo size={32} />
              </div>
              <span className="font-semibold text-gray-900 dark:text-[#e5e5e5] text-lg">
                risely
              </span>
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </nav>
  );
}

/**
 * Login content component (needs ThemeProvider context)
 */
function LoginContent() {
  const { setAdvisorId, isAuthenticated } = useAuth();
  const router = useRouter();

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        setAdvisorId(data.advisorId);
        router.push("/");
      } else {
        setError(data.error || "Login failed. Please try again.");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    router.push("/");
  };

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#1e1e1e]">
      {/* Navbar */}
      <LoginNavbar onBack={handleBack} />

      {/* Main Content */}
      <div className="container mx-auto px-4 max-w-md py-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl border border-gray-200 dark:border-[#e5e5e5]/15 bg-white dark:bg-[#2a2a2a] mb-4 shadow-sm">
            <RiselyLogo size={40} />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-[#e5e5e5]">
            Sign in to Risely
          </h1>
          <p className="text-gray-600 dark:text-[#e5e5e5]/60 mt-2">
            Enter your credentials to access your account
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Email Field */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 dark:text-[#e5e5e5]/80 mb-1.5"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="advisor@university.edu"
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-[#3a3a3a]
                         bg-white dark:bg-[#2a2a2a]
                         text-gray-900 dark:text-[#e5e5e5]
                         placeholder:text-gray-400 dark:placeholder:text-[#e5e5e5]/40
                         focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent
                         transition-colors"
            />
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 dark:text-[#e5e5e5]/80 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full px-4 py-3 pr-12 rounded-lg border border-gray-300 dark:border-[#3a3a3a]
                           bg-white dark:bg-[#2a2a2a]
                           text-gray-900 dark:text-[#e5e5e5]
                           placeholder:text-gray-400 dark:placeholder:text-[#e5e5e5]/40
                           focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent
                           transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 dark:text-[#e5e5e5]/50 hover:text-gray-600 dark:hover:text-[#e5e5e5]/70 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-4 py-3 rounded-lg bg-violet-600 hover:bg-violet-700
                       text-white font-medium
                       focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-[#1e1e1e]
                       disabled:opacity-50 disabled:cursor-not-allowed
                       transition-colors flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-gray-400 dark:text-[#e5e5e5]/30 text-xs mt-8">
          AI-powered academic advising platform
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <ThemeProvider>
      <LoginContent />
    </ThemeProvider>
  );
}
