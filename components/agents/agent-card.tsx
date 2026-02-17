'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AgentConfig, colorSchemeClasses } from '@/lib/config/agents';

interface AgentCardProps {
  agent: AgentConfig;
}

export function AgentCard({ agent }: AgentCardProps) {
  const router = useRouter();
  const colors = colorSchemeClasses[agent.colorScheme];

  const handleClick = () => {
    router.push(agent.route);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`
        group relative flex flex-col items-center p-6 rounded-2xl
        border ${colors.border} ${colors.borderHover}
        ${colors.bg} ${colors.bgHover}
        bg-white dark:bg-transparent
        cursor-pointer transition-all duration-300 ease-out
        hover:scale-[1.02] hover:shadow-xl ${colors.glow}
        focus:outline-none focus:ring-2 focus:ring-offset-2
        focus:ring-offset-white dark:focus:ring-offset-[#1e1e1e] focus:ring-violet-500
      `}
      aria-label={`Open ${agent.title}`}
    >
      {/* Avatar */}
      <div className="relative mb-4">
        <div
          className={`
            absolute inset-0 rounded-full blur-xl opacity-0
            group-hover:opacity-50 transition-opacity duration-300
            ${colors.bg}
          `}
        />
        <div
          className={`
            relative w-24 h-24 rounded-full overflow-hidden
            border-2 ${colors.border} ${colors.borderHover}
            transition-all duration-300
          `}
        >
          <Image
            src={agent.avatar}
            alt={`${agent.title} avatar`}
            fill
            className="object-cover"
            sizes="96px"
          />
        </div>
      </div>

      {/* Title */}
      <h3 className={`text-xl font-semibold mb-2 ${colors.textDark}`}>
        {agent.title}
      </h3>

      {/* Description */}
      <p className="text-gray-500 dark:text-[#a1a1aa] text-sm text-center mb-4 line-clamp-2">
        {agent.description}
      </p>

      {/* Capabilities */}
      <ul className="text-xs text-gray-400 dark:text-[#71717a] space-y-1 mb-4">
        {agent.capabilities.slice(0, 3).map((capability) => (
          <li key={capability} className="flex items-center gap-2">
            <span className={`w-1 h-1 rounded-full ${colors.dot}`} />
            {capability}
          </li>
        ))}
      </ul>

      {/* CTA */}
      <div
        className={`
          mt-auto px-4 py-2 rounded-lg
          ${colors.bg} ${colors.text}
          text-sm font-medium
          ${colors.bgHover}
          transition-all duration-300
        `}
      >
        Start Chat →
      </div>
    </div>
  );
}
