/**
 * 记忆面板主组件
 */

import React from 'react';
import type { MemoryReference, LongTermMemory } from '@za-warudo/shared';
import './MemoryPanel.css';

interface MemoryPanelProps {
  memoryReferences?: MemoryReference[];
  longTermMemories?: LongTermMemory[];
}

export function MemoryPanel({ memoryReferences, longTermMemories }: MemoryPanelProps) {
  return (
    <div className="memory-panel-container">
      <h2>记忆解析</h2>
      <div className="memory-content">
        {memoryReferences && memoryReferences.length > 0 ? (
          <div className="memory-references">
            <h3>记忆引用</h3>
            {memoryReferences.map((ref, index) => (
              <div key={index} className="memory-reference">
                <span className="memory-type">{ref.memoryType}</span>
                <span className="memory-id">{ref.memoryId}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-memories">暂无记忆引用</div>
        )}
      </div>
    </div>
  );
}


