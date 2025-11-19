/**
 * 轨迹数据获取和管理 Hook
 */

import { useQuery } from '@tanstack/react-query';
import type { Trajectory } from '@za-warudo/shared';

export function useTrajectory(trajectoryId: string | null) {
  return useQuery<Trajectory>({
    queryKey: ['trajectory', trajectoryId],
    queryFn: async () => {
      if (!trajectoryId) {
        throw new Error('Trajectory ID is required');
      }
      const response = await fetch(`/api/trajectory/${trajectoryId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch trajectory');
      }
      const data = await response.json();
      return data.trajectory;
    },
    enabled: !!trajectoryId,
  });
}


