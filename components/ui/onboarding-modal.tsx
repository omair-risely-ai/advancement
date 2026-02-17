"use client";

import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  Sparkles,
  MessageSquare,
  FileText,
  Layers,
  Keyboard,
  ChevronRight,
  ChevronLeft,
  X,
  Check,
} from "lucide-react";

const ONBOARDING_KEY = "risely-onboarding-completed";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  highlight?: string;
}

const steps: OnboardingStep[] = [
  {
    id: "welcome",
    title: "Welcome to Risely AI Advisor",
    description:
      "Your intelligent assistant for academic advising. Let me show you around and help you get started.",
    icon: <Sparkles className="w-8 h-8" />,
  },
  {
    id: "chat",
    title: "Chat with AI",
    description:
      "Ask questions, get advice, and have natural conversations. Use @mentions to reference specific students in your caseload.",
    icon: <MessageSquare className="w-8 h-8" />,
    highlight: "Type @ to mention students",
  },
  {
    id: "documents",
    title: "Generate Documents",
    description:
      "Create advising briefs, meeting notes, and other documents automatically. The AI will generate structured content based on your requests.",
    icon: <FileText className="w-8 h-8" />,
    highlight: "Documents appear in the side panel",
  },
  {
    id: "canvas",
    title: "Interactive Canvases",
    description:
      "Work with visual tools like degree planners, comparison charts, GPA recovery plans, and progress audits. Edit and export your work.",
    icon: <Layers className="w-8 h-8" />,
    highlight: "Click canvas cards to expand",
  },
  {
    id: "shortcuts",
    title: "Keyboard Shortcuts",
    description:
      "Work faster with keyboard shortcuts. Press Cmd+K to focus the chat, Cmd+/ to open prompts library, and Escape to close panels.",
    icon: <Keyboard className="w-8 h-8" />,
    highlight: "Cmd+K, Cmd+/, Escape",
  },
];

interface OnboardingModalProps {
  /** Force show the modal even if already completed */
  forceShow?: boolean;
  /** Callback when onboarding is completed or skipped */
  onComplete?: () => void;
}

export function OnboardingModal({ forceShow = false, onComplete }: OnboardingModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // Check if onboarding should be shown
  useEffect(() => {
    if (forceShow) {
      setIsOpen(true);
      return;
    }

    const hasCompleted = localStorage.getItem(ONBOARDING_KEY);
    if (!hasCompleted) {
      // Small delay to let the app load first
      const timeout = setTimeout(() => setIsOpen(true), 500);
      return () => clearTimeout(timeout);
    }
  }, [forceShow]);

  const handleComplete = useCallback(() => {
    localStorage.setItem(ONBOARDING_KEY, "true");
    setIsOpen(false);
    setCurrentStep(0);
    onComplete?.();
  }, [onComplete]);

  const handleSkip = useCallback(() => {
    handleComplete();
  }, [handleComplete]);

  const handleNext = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleComplete();
    }
  }, [currentStep, handleComplete]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep]);

  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleSkip();
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-lg bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="absolute top-4 right-4 z-10">
            <button
              onClick={handleSkip}
              className="p-2 text-gray-400 dark:text-[#e5e5e5]/50 hover:text-gray-600 dark:hover:text-[#e5e5e5] transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-[#3a3a3a]"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-8 pt-6">
            {/* Progress dots */}
            <div className="flex items-center justify-center gap-1.5 mb-6">
              {steps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentStep(index)}
                  className={cn(
                    "w-2 h-2 rounded-full transition-all",
                    index === currentStep
                      ? "w-6 bg-violet-500"
                      : index < currentStep
                      ? "bg-violet-400"
                      : "bg-gray-200 dark:bg-[#3a3a3a]"
                  )}
                  aria-label={`Go to step ${index + 1}`}
                />
              ))}
            </div>

            {/* Icon */}
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex justify-center mb-6"
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
                {step.icon}
              </div>
            </motion.div>

            {/* Text */}
            <motion.div
              key={`${step.id}-text`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, delay: 0.1 }}
              className="text-center mb-8"
            >
              <h2 className="text-xl font-semibold text-gray-900 dark:text-[#e5e5e5] mb-3">
                {step.title}
              </h2>
              <p className="text-gray-500 dark:text-[#e5e5e5]/60 leading-relaxed">
                {step.description}
              </p>
              {step.highlight && (
                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-sm font-medium">
                  <Sparkles className="w-4 h-4" />
                  {step.highlight}
                </div>
              )}
            </motion.div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={handlePrev}
                disabled={isFirstStep}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                  isFirstStep
                    ? "text-gray-300 dark:text-[#e5e5e5]/30 cursor-not-allowed"
                    : "text-gray-600 dark:text-[#e5e5e5]/70 hover:bg-gray-100 dark:hover:bg-[#3a3a3a]"
                )}
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>

              <button
                onClick={handleNext}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors shadow-sm"
              >
                {isLastStep ? (
                  <>
                    Get Started
                    <Check className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="px-8 py-4 bg-gray-50 dark:bg-[#252525] border-t border-gray-100 dark:border-[#3a3a3a]">
            <p className="text-center text-xs text-gray-400 dark:text-[#e5e5e5]/40">
              Step {currentStep + 1} of {steps.length}
              {!isLastStep && (
                <span className="ml-2">
                  <button
                    onClick={handleSkip}
                    className="text-gray-500 dark:text-[#e5e5e5]/50 hover:text-gray-700 dark:hover:text-[#e5e5e5] hover:underline"
                  >
                    Skip tour
                  </button>
                </span>
              )}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Hook to check if onboarding has been completed
 */
export function useOnboardingStatus() {
  const [hasCompleted, setHasCompleted] = useState(true); // Default to true to prevent flash

  useEffect(() => {
    const completed = localStorage.getItem(ONBOARDING_KEY) === "true";
    setHasCompleted(completed);
  }, []);

  const resetOnboarding = useCallback(() => {
    localStorage.removeItem(ONBOARDING_KEY);
    setHasCompleted(false);
  }, []);

  return { hasCompleted, resetOnboarding };
}
