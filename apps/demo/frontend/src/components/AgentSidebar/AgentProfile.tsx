/**
 * 智能体状态展示组件
 */

import React from 'react';
import type { AgentState } from '@za-warudo/shared';

interface AgentProfileProps {
  agent?: AgentState;
}

export function AgentProfile({ agent }: AgentProfileProps) {
  if (!agent) {
    return (
      <div className="agent-profile">
        <div className="no-agent">请选择一个智能体</div>
      </div>
    );
  }

  return (
    <div className="agent-profile">
      <h2>{agent.id}</h2>
      <div className="agent-info">
        <div className="info-item">
          <span className="info-label">位置:</span>
          <span className="info-value">
            ({agent.position.x.toFixed(1)}, {agent.position.y.toFixed(1)})
          </span>
        </div>
        <div className="info-item">
          <span className="info-label">状态:</span>
          <span className="info-value">{agent.status}</span>
        </div>
        {Object.keys(agent.attributes).length > 0 && (
          <div className="info-item">
            <span className="info-label">属性:</span>
            <div className="info-value">
              {Object.entries(agent.attributes).map(([key, value]) => (
                <div key={key}>
                  {key}: {value}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


