'use client';

import { useState } from 'react';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { advancementPrompts } from '@/lib/advancement/prompts/advancement-prompts';
import { advancementAgents, agentColorStyles as colorStyles, type AdvancementAgent } from '@/lib/advancement/agents';

interface InlineAdvancementDashboardProps {
  onStartChat: (prompt: string) => void;
  onSetPrompt?: (prompt: string) => void;
  onOpenPromptLibrary?: () => void;
}

// Default color styles fallback
const defaultColorStyles = {
  bg: 'bg-gray-50 dark:bg-gray-500/10',
  text: 'text-gray-600 dark:text-gray-400',
  hover: 'hover:bg-gray-100 dark:hover:bg-gray-500/20',
  border: 'border-gray-200 dark:border-gray-500/30',
  iconBg: 'bg-gray-100 dark:bg-gray-500/20',
};

// Get prompts for a specific agent
function getAgentPrompts(agent: AdvancementAgent): Array<{ id: string; title: string; description: string; prompt: string }> {
  // If agent has suggested prompts (like Planned Giving), use those
  if (agent.suggestedPrompts && agent.suggestedPrompts.length > 0) {
    return agent.suggestedPrompts;
  }

  // Safety check for promptIds
  const promptIds = agent.promptIds || [];
  if (!Array.isArray(promptIds) || promptIds.length === 0) {
    return [];
  }

  // Safety check for advancementPrompts
  if (!advancementPrompts || !Array.isArray(advancementPrompts)) {
    return [];
  }

  return advancementPrompts
    .filter(p => promptIds.includes(p.id))
    .map(p => ({
      id: p.id,
      title: p.title,
      description: p.description,
      prompt: p.prompt,
    }));
}

export function InlineAdvancementDashboard({
  onStartChat,
  onSetPrompt,
  onOpenPromptLibrary,
}: InlineAdvancementDashboardProps) {
  const [selectedAgent, setSelectedAgent] = useState<AdvancementAgent | null>(null);

  // If an agent is selected, show their prompts
  if (selectedAgent) {
    const colors = colorStyles[selectedAgent.color] || defaultColorStyles;
    const Icon = selectedAgent.icon;
    const agentPrompts = getAgentPrompts(selectedAgent);

    return (
      <div className="w-full max-w-4xl mx-auto space-y-6">
        {/* Back button + Centered agent header */}
        <div className="relative">
          <button
            onClick={() => setSelectedAgent(null)}
            className="absolute left-0 top-0 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors"
            aria-label="Back to agents"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>

          <div className="flex flex-col items-center text-center pt-1">
            <div className={`p-3 rounded-xl ${colors.iconBg} mb-3`}>
              <Icon className={`w-6 h-6 ${colors.text}`} />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-[#e5e5e5] mb-1">
              {selectedAgent.title}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {selectedAgent.description}
            </p>
          </div>
        </div>

        {/* Prompts grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {(agentPrompts || []).map((prompt) => (
            <button
              key={prompt.id}
              onClick={() => onSetPrompt ? onSetPrompt(prompt.prompt) : onStartChat(prompt.prompt)}
              className={`flex flex-col items-start p-4 rounded-xl border ${colors.border} bg-white dark:bg-[#2a2a2a] ${colors.hover} transition-all hover:shadow-md text-left group h-full`}
            >
              <h3 className="font-medium text-gray-900 dark:text-[#e5e5e5] mb-1">
                {prompt.title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                {prompt.description}
              </p>
            </button>
          ))}
        </div>

        {/* Browse all prompts link */}
        <div className="flex justify-center pt-4">
          <button
            onClick={onOpenPromptLibrary}
            className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-[#e5e5e5] transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Browse all prompts
          </button>
        </div>
      </div>
    );
  }

  // Default view: Agent selection
  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      {/* Greeting */}
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-[#e5e5e5] mb-2">
          Hello, what can I help you with today?
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Select an agent to see available prompts
        </p>
      </div>

      {/* Agent Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(advancementAgents || []).map((agent) => {
          const colors = colorStyles[agent.color] || defaultColorStyles;
          const Icon = agent.icon;

          return (
            <button
              key={agent.id}
              onClick={() => setSelectedAgent(agent)}
              className={`flex flex-col items-start p-5 rounded-xl border ${colors.border} ${colors.bg} ${colors.hover} transition-all hover:shadow-md text-left group`}
            >
              <div className={`p-2.5 rounded-lg ${colors.iconBg} mb-3`}>
                <Icon className={`w-5 h-5 ${colors.text}`} />
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-[#e5e5e5] mb-1">
                {agent.title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {agent.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Browse all prompts link */}
      <div className="flex justify-center pt-2">
        <button
          onClick={onOpenPromptLibrary}
          className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-[#e5e5e5] transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          Browse all prompts
        </button>
      </div>
    </div>
  );
}

export default InlineAdvancementDashboard;
