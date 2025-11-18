/**
 * 记忆引用计数组件
 */

import React from 'react';

interface MemoryReferenceCounterProps {
  ltmCount?: number;
  mtmCount?: number;
  totalCount?: number;
}

export function MemoryReferenceCounter({
  ltmCount = 0,
  mtmCount = 0,
  totalCount = 0,
}: MemoryReferenceCounterProps) {
  return (
    <div className="memory-reference-counter">
      <h3>记忆引用统计</h3>
      <div className="counter-stats">
        <div className="stat-item">
          <span className="stat-label">LTM 引用:</span>
          <span className="stat-value">{ltmCount}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">MTM 引用:</span>
          <span className="stat-value">{mtmCount}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">总计:</span>
          <span className="stat-value">{totalCount}</span>
        </div>
      </div>
    </div>
  );
}


