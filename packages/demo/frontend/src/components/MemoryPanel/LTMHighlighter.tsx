/**
 * LTM 高亮显示组件
 */

import React from 'react';
import type { LongTermMemory } from '@za-warudo/shared';

interface LTMHighlighterProps {
  highlightedLTM?: LongTermMemory;
}

export function LTMHighlighter({ highlightedLTM }: LTMHighlighterProps) {
  if (!highlightedLTM) return null;

  return (
    <div className="ltm-highlighter">
      <div className="ltm-highlighter-header">当前引用的长期记忆</div>
      <div className="ltm-highlighter-content">{highlightedLTM.content}</div>
    </div>
  );
}


