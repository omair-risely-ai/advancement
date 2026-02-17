"use client";

import { useAuth } from "@/components/auth-provider";
import { useRouter } from "next/navigation";
import { AgentGrid } from "@/components/agents";
import { ThemeProvider, useTheme } from "@/components/theme-provider";
import { Sun, Moon, LogOut, ArrowRight, GraduationCap, Users, TrendingUp, Briefcase, FileText, Zap, Shield, Clock } from "lucide-react";
import { agents, colorSchemeClasses } from "@/lib/config/agents";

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
        fill="url(#paint0_linear_logo)"
      />
      <path
        d="M18.1746 18.3541H22.1289C25.5999 12.5952 31.0042 12.3754 34.2556 12.9909C34.7828 13.0788 35.1782 13.4744 35.2661 14.002C35.8812 17.2551 35.6615 22.6623 29.9058 26.1352V30.0917C29.9058 31.1907 29.2907 32.2457 28.324 32.8172L24.4576 35.1032C24.1061 35.2791 23.7106 35.323 23.4031 35.1032C23.0516 34.9274 22.8758 34.5757 22.8758 34.18V29.1685C22.8758 28.1574 22.4804 27.1902 21.7774 26.4869C21.0744 25.7835 20.1078 25.3878 19.0973 25.3878H14.0884C13.693 25.3878 13.3415 25.212 13.1657 24.8603C12.9461 24.5526 12.9461 24.1569 13.1657 23.8052L15.4505 19.9367C16.0217 18.9695 17.0761 18.3541 18.1746 18.3541ZM29.9058 16.5957C28.8952 16.5957 28.1483 17.387 28.1483 18.3541C28.1483 19.3652 28.8952 20.1125 29.9058 20.1125C30.8724 20.1125 31.6633 19.3652 31.6633 18.3541C31.6633 17.387 30.8724 16.5957 29.9058 16.5957Z"
        fill="white"
      />
      <path
        d="M20.328 33.3886C18.1751 35.5866 13.0345 35.2349 13.0345 35.2349C13.0345 35.2349 12.683 30.0915 14.8359 27.9374C16.3737 26.4427 18.8342 26.4427 20.328 27.9374C21.8219 29.4321 21.8219 31.8939 20.328 33.3886ZM18.263 30.0036C17.7797 29.476 16.9449 29.476 16.4616 30.0036C15.7146 30.7069 15.8465 32.4214 15.8465 32.4214C15.8465 32.4214 17.56 32.5533 18.263 31.806C18.7902 31.3224 18.7902 30.4871 18.263 30.0036Z"
        fill="url(#paint1_linear_logo)"
      />
      <defs>
        <linearGradient
          id="paint0_linear_logo"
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
          id="paint1_linear_logo"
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
 * Navbar for authenticated users
 */
function AuthenticatedNavbar({ onLogout }: { onLogout: () => void }) {
  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-[#202123] border-b border-gray-200 dark:border-[#3a3a3a]">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex-shrink-0 overflow-hidden">
              <RiselyLogo size={32} />
            </div>
            <span className="font-semibold text-gray-900 dark:text-[#e5e5e5] text-lg">
              risely
            </span>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={onLogout}
              className="p-2 rounded-lg text-gray-600 dark:text-[#e5e5e5]/70 hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors"
              title="Switch Advisor"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

/**
 * Navbar for landing page (unauthenticated)
 */
function LandingNavbar({ onLogin }: { onLogin: () => void }) {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-[#202123]/80 backdrop-blur-md border-b border-gray-200 dark:border-[#3a3a3a]">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex-shrink-0 overflow-hidden">
              <RiselyLogo size={32} />
            </div>
            <span className="font-semibold text-gray-900 dark:text-[#e5e5e5] text-lg">
              risely
            </span>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={onLogin}
              className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors flex items-center gap-2"
            >
              Sign In
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

/**
 * Agent icon mapping
 */
const agentIcons: Record<string, React.ReactNode> = {
  advisor: <GraduationCap className="w-6 h-6" />,
  admissions: <Users className="w-6 h-6" />,
  advancement: <TrendingUp className="w-6 h-6" />,
  career: <Briefcase className="w-6 h-6" />,
  registrar: <FileText className="w-6 h-6" />,
};

/**
 * Hero Section with headline and metrics
 */
function HeroSection({ onLogin }: { onLogin: () => void }) {
  const metrics = [
    { value: "7%", label: "Retention Lift" },
    { value: "50+", label: "Institutions" },
    { value: "4 weeks", label: "Deployment" },
  ];

  return (
    <div className="container mx-auto px-4 max-w-7xl">
      <div className="flex flex-col items-center justify-center py-20 md:py-28 text-center">
        {/* Logo */}
        <div className="mb-6">
          <RiselyLogo size={64} />
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-gray-900 dark:text-white max-w-4xl leading-tight">
          AI Agents That Automate{" "}
          <span className="text-violet-600 dark:text-violet-400">
            Administrative Tasks
          </span>{" "}
          Across Campus
        </h1>

        {/* Subheadline */}
        <p className="text-xl md:text-2xl text-gray-600 dark:text-[#a1a1aa] mb-10 max-w-3xl">
          Empower your staff with AI digital workers that handle advising, admissions, career services, and more—so your team can focus on what matters most.
        </p>

        {/* CTA Button */}
        <button
          onClick={onLogin}
          className="px-8 py-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-lg transition-all hover:scale-105 hover:shadow-xl hover:shadow-violet-500/20 flex items-center gap-3 mb-12"
        >
          Get Started
          <ArrowRight className="w-5 h-5" />
        </button>

        {/* Metrics */}
        <div className="flex flex-wrap justify-center gap-8 md:gap-16">
          {metrics.map((metric) => (
            <div key={metric.label} className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-violet-600 dark:text-violet-400">
                {metric.value}
              </div>
              <div className="text-sm text-gray-500 dark:text-[#71717a] mt-1">
                {metric.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Digital Workers/Agents Showcase Section
 */
function AgentShowcaseSection() {
  const enabledAgents = agents.filter((agent) => agent.isEnabled);

  return (
    <div className="bg-white dark:bg-[#1a1a1a] py-20">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Meet Your Digital Workers
          </h2>
          <p className="text-lg text-gray-600 dark:text-[#a1a1aa] max-w-2xl mx-auto">
            A team of specialized AI agents ready to support your institution&apos;s unique needs
          </p>
        </div>

        {/* Agent Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enabledAgents.map((agent) => {
            const colors = colorSchemeClasses[agent.colorScheme];
            return (
              <div
                key={agent.id}
                className={`p-6 rounded-2xl border ${colors.bg} ${colors.border} transition-all duration-200`}
              >
                {/* Agent Header */}
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors.bg} ${colors.text}`}
                  >
                    {agentIcons[agent.id] || <Zap className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className={`font-semibold text-lg ${colors.textDark}`}>
                      {agent.title}
                    </h3>
                  </div>
                </div>

                {/* Description */}
                <p className="text-gray-600 dark:text-[#a1a1aa] mb-4">
                  {agent.description}
                </p>

                {/* Capabilities */}
                <ul className="space-y-2">
                  {agent.capabilities.slice(0, 3).map((capability) => (
                    <li
                      key={capability}
                      className="flex items-center gap-2 text-sm text-gray-500 dark:text-[#71717a]"
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
                      {capability}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Value Proposition Section
 */
function ValuePropSection() {
  const benefits = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Automate Repetitive Tasks",
      description:
        "Free your staff from manual data entry, scheduling, and routine inquiries",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Scale Personalized Support",
      description:
        "Deliver individualized attention to every student without expanding headcount",
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Reduce Human Error",
      description:
        "AI-powered accuracy for degree audits, scheduling, and compliance",
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "24/7 Availability",
      description:
        "Students get answers anytime, even outside office hours",
    },
  ];

  return (
    <div className="py-20 bg-gray-50 dark:bg-[#151515]">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            We don&apos;t replace your team.{" "}
            <span className="text-violet-600 dark:text-violet-400">
              We give them superpowers.
            </span>
          </h2>
          <p className="text-lg text-gray-600 dark:text-[#a1a1aa] max-w-2xl mx-auto">
            Your staff focuses on high-impact work while AI handles the rest
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit) => (
            <div
              key={benefit.title}
              className="p-6 rounded-2xl bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#3a3a3a]"
            >
              <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-4">
                {benefit.icon}
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                {benefit.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-[#a1a1aa]">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Final CTA Section
 */
function CTASection({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="py-20 bg-violet-600 dark:bg-violet-700">
      <div className="container mx-auto px-4 max-w-7xl text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
          Ready to Transform Your Campus?
        </h2>
        <p className="text-lg text-violet-100 mb-8 max-w-2xl mx-auto">
          Join leading institutions already using Risely to streamline operations and improve student outcomes
        </p>
        <button
          onClick={onLogin}
          className="px-8 py-4 rounded-xl bg-white hover:bg-gray-100 text-violet-600 font-semibold text-lg transition-all hover:scale-105 hover:shadow-xl flex items-center gap-3 mx-auto"
        >
          Schedule Your Demo
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

/**
 * Landing page for unauthenticated users
 */
function LandingPage({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-[#1e1e1e] dark:to-[#151515] text-gray-900 dark:text-[#e5e5e5]">
      {/* Navbar */}
      <LandingNavbar onLogin={onLogin} />

      {/* Hero Section */}
      <HeroSection onLogin={onLogin} />

      {/* Digital Workers Showcase */}
      <AgentShowcaseSection />

      {/* Value Proposition */}
      <ValuePropSection />

      {/* Final CTA */}
      <CTASection onLogin={onLogin} />

      {/* Footer */}
      <div className="container mx-auto px-4 max-w-7xl py-8 border-t border-gray-200 dark:border-[#3a3a3a]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-gray-500 dark:text-[#71717a] text-sm">
          <div className="flex items-center gap-2">
            <RiselyLogo size={20} />
            <span>Risely AI</span>
          </div>
          <p>Empowering higher education with AI</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Authenticated agents selection page
 */
function AgentsPage({ onLogout, userName }: { onLogout: () => void; userName?: string }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#1e1e1e] text-gray-900 dark:text-[#e5e5e5]">
      {/* Navbar */}
      <AuthenticatedNavbar onLogout={onLogout} />

      {/* Main content */}
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-semibold mb-3 text-gray-900 dark:text-[#fafafa]">
            Welcome{userName ? `, ${userName}` : ""}
          </h1>
          <p className="text-gray-600 dark:text-[#a1a1aa] text-lg">
            Select an AI agent to get started
          </p>
        </div>

        {/* Agent Grid */}
        <AgentGrid />

        {/* Footer hint */}
        <div className="text-center mt-12 text-gray-500 dark:text-[#71717a] text-sm">
          Press <kbd className="px-2 py-1 rounded bg-gray-100 dark:bg-[#2a2a2a] border border-gray-200 dark:border-[#3a3a3a]">Tab</kbd> to navigate, <kbd className="px-2 py-1 rounded bg-gray-100 dark:bg-[#2a2a2a] border border-gray-200 dark:border-[#3a3a3a]">Enter</kbd> to select
        </div>
      </div>
    </div>
  );
}

/**
 * Main content component (needs ThemeProvider context)
 */
function HomeContent() {
  const { isAuthenticated, currentAdvisor, logout } = useAuth();
  const router = useRouter();

  const handleLogin = () => {
    router.push("/login");
  };

  const handleLogout = () => {
    logout();
  };

  // Show landing page for unauthenticated users
  if (!isAuthenticated) {
    return <LandingPage onLogin={handleLogin} />;
  }

  // Show agents selection for authenticated users
  return (
    <AgentsPage
      onLogout={handleLogout}
      userName={currentAdvisor?.name_first}
    />
  );
}

export default function HomePage() {
  return (
    <ThemeProvider>
      <HomeContent />
    </ThemeProvider>
  );
}
