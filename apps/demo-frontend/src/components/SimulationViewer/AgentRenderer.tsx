/**
 * 智能体渲染器
 */

import React, { useEffect, useRef } from 'react';
import type { AgentState } from '@za-warudo/shared';

interface AgentRendererProps {
  agents?: Record<string, AgentState>;
  worldState?: import('@za-warudo/shared').WorldState;
}

export function AgentRenderer({ agents, worldState }: AgentRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!agents || !worldState || !containerRef.current) return;

    // 清除旧的渲染
    containerRef.current.innerHTML = '';

    const container = containerRef.current;
    const containerRect = container.getBoundingClientRect();
    const scaleX = containerRect.width / worldState.worldSize.width;
    const scaleY = containerRect.height / worldState.worldSize.height;

    // 渲染每个智能体
    for (const agent of Object.values(agents)) {
      const agentEl = document.createElement('div');
      agentEl.className = 'agent-marker';
      agentEl.style.position = 'absolute';
      agentEl.style.left = `${agent.position.x * scaleX}px`;
      agentEl.style.top = `${agent.position.y * scaleY}px`;
      agentEl.style.width = '12px';
      agentEl.style.height = '12px';
      agentEl.style.borderRadius = '50%';
      agentEl.style.backgroundColor = '#3b82f6';
      agentEl.style.border = '2px solid #fff';
      agentEl.style.transform = 'translate(-50%, -50%)';
      agentEl.title = agent.id;

      container.appendChild(agentEl);
    }
  }, [agents, worldState]);

  return <div ref={containerRef} className="agent-renderer" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />;
}


