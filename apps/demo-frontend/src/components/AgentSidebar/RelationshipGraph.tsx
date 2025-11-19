/**
 * 关系图谱可视化组件
 */

import React from 'react';
import type { Relationship } from '@za-warudo/shared';

interface RelationshipGraphProps {
  relationships?: Record<string, Relationship>;
}

export function RelationshipGraph({ relationships }: RelationshipGraphProps) {
  if (!relationships || Object.keys(relationships).length === 0) {
    return (
      <div className="relationship-graph">
        <h3>关系图谱</h3>
        <div className="no-relationships">暂无关系数据</div>
      </div>
    );
  }

  return (
    <div className="relationship-graph">
      <h3>关系图谱</h3>
      <div className="relationships-list">
        {Object.entries(relationships).map(([agentId, relationship]) => (
          <div key={agentId} className="relationship-item">
            <span className="relationship-agent">{agentId}</span>
            <span className="relationship-type">{relationship.type}</span>
            <span className="relationship-value">{relationship.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}


