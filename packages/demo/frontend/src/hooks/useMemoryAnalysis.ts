/**
 * 记忆分析逻辑 Hook
 */

import { useMemo } from 'react';
import type { Trajectory, AgentId } from '@za-warudo/shared';

export function useMemoryAnalysis(trajectory: Trajectory | undefined, agentId: AgentId | null) {
  return useMemo(() => {
    if (!trajectory || !agentId) {
      return {
        ltmCount: 0,
        mtmCount: 0,
        totalCount: 0,
      };
    }

    let ltmCount = 0;
    let mtmCount = 0;

    for (const step of trajectory.steps) {
      const references = step.memoryReferences[agentId] || [];
      for (const ref of references) {
        if (ref.memoryType === 'LTM') {
          ltmCount++;
        } else {
          mtmCount++;
        }
      }
    }

    return {
      ltmCount,
      mtmCount,
      totalCount: ltmCount + mtmCount,
    };
  }, [trajectory, agentId]);
}


