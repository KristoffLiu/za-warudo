/**
 * 行动理由展示组件
 */

import React from 'react';
import type { Action } from '@za-warudo/shared';

interface ActionJustificationProps {
  action?: Action;
}

export function ActionJustification({ action }: ActionJustificationProps) {
  if (!action) {
    return (
      <div className="action-justification">
        <div className="no-action">暂无行动</div>
      </div>
    );
  }

  return (
    <div className="action-justification">
      <h3>行动理由</h3>
      <div className="justification-text">{action.actionJustification}</div>
      <div className="tool-calls">
        <h4>工具调用:</h4>
        {action.toolCalls.map((toolCall, index) => (
          <div key={index} className="tool-call">
            <span className="tool-name">{toolCall.name}</span>
            <span className="tool-args">
              {JSON.stringify(toolCall.arguments)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}


