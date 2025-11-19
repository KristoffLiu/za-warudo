/**
 * 记忆解析面板
 */

import React from 'react';
import { MemoryPanel as MemoryPanelComponent } from './MemoryPanel';
import { LTMHighlighter } from './LTMHighlighter';
import { ActionJustification } from './ActionJustification';

export function MemoryPanel() {
  return (
    <div className="memory-panel">
      <MemoryPanelComponent />
      <LTMHighlighter />
      <ActionJustification />
    </div>
  );
}


