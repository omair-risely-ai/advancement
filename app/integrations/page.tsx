"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { IntegrationsPanel } from "@/components/integrations";

export default function IntegrationsPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#171717]">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white dark:bg-[#202123] border-b border-gray-200 dark:border-[#3a3a3a]">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 -ml-2 rounded-lg text-gray-500 dark:text-[#e5e5e5]/60 hover:bg-gray-100 dark:hover:bg-[#2a2a2a] transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden">
              <svg
                width="32"
                height="32"
                viewBox="0 0 49 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="0.25"
                  width="48"
                  height="48"
                  rx="12"
                  fill="url(#paint0_linear_integrations)"
                />
                <path
                  d="M18.1746 18.3541H22.1289C25.5999 12.5952 31.0042 12.3754 34.2556 12.9909C34.7828 13.0788 35.1782 13.4744 35.2661 14.002C35.8812 17.2551 35.6615 22.6623 29.9058 26.1352V30.0917C29.9058 31.1907 29.2907 32.2457 28.324 32.8172L24.4576 35.1032C24.1061 35.2791 23.7106 35.323 23.4031 35.1032C23.0516 34.9274 22.8758 34.5757 22.8758 34.18V29.1685C22.8758 28.1574 22.4804 27.1902 21.7774 26.4869C21.0744 25.7835 20.1078 25.3878 19.0973 25.3878H14.0884C13.693 25.3878 13.3415 25.212 13.1657 24.8603C12.9461 24.5526 12.9461 24.1569 13.1657 23.8052L15.4505 19.9367C16.0217 18.9695 17.0761 18.3541 18.1746 18.3541ZM29.9058 16.5957C28.8952 16.5957 28.1483 17.387 28.1483 18.3541C28.1483 19.3652 28.8952 20.1125 29.9058 20.1125C30.8724 20.1125 31.6633 19.3652 31.6633 18.3541C31.6633 17.387 30.8724 16.5957 29.9058 16.5957Z"
                  fill="white"
                />
                <path
                  d="M20.328 33.3886C18.1751 35.5866 13.0345 35.2349 13.0345 35.2349C13.0345 35.2349 12.683 30.0915 14.8359 27.9374C16.3737 26.4427 18.8342 26.4427 20.328 27.9374C21.8219 29.4321 21.8219 31.8939 20.328 33.3886ZM18.263 30.0036C17.7797 29.476 16.9449 29.476 16.4616 30.0036C15.7146 30.7069 15.8465 32.4214 15.8465 32.4214C15.8465 32.4214 17.56 32.5533 18.263 31.806C18.7902 31.3224 18.7902 30.4871 18.263 30.0036Z"
                  fill="url(#paint1_linear_integrations)"
                />
                <defs>
                  <linearGradient
                    id="paint0_linear_integrations"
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
                    id="paint1_linear_integrations"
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
            </div>
            <span className="font-semibold text-gray-900 dark:text-[#e5e5e5] text-lg">
              risely
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto">
        <IntegrationsPanel userId="default-user" />
      </main>
    </div>
  );
}
