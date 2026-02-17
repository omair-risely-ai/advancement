'use client';

import { AgentConfig, getEnabledAgents } from '@/lib/config/agents';
import { AgentCard } from './agent-card';

interface AgentGridProps {
  agents?: AgentConfig[];
}

export function AgentGrid({ agents }: AgentGridProps) {
  const displayAgents = agents ?? getEnabledAgents();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
      {displayAgents.map((agent) => (
        <AgentCard key={agent.id} agent={agent} />
      ))}
    </div>
  );
}
