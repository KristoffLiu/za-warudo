/**
 * 智能体档案侧边栏
 */

import React from 'react';
import { AgentProfile } from './AgentProfile';
import { MemoryReferenceCounter } from './MemoryReferenceCounter';
import { RelationshipGraph } from './RelationshipGraph';

export function AgentSidebar() {
  return (
    <div className="agent-sidebar">
      <AgentProfile />
      <MemoryReferenceCounter />
      <RelationshipGraph />
    </div>
  );
}


