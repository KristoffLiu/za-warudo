/**
 * 轨迹记录器
 * 记录每个时间步的完整状态
 */

import type {
  Trajectory,
  StepSnapshot,
  WorldState,
  Action,
  MemoryReference,
  TrajectoryId,
} from '@za-warudo/shared';

/**
 * 轨迹记录器
 */
export class TrajectoryRecorder {
  private trajectory: Trajectory;
  private currentStep: number = 0;

  constructor(
    trajectoryId: TrajectoryId,
    sceneConfigId: string,
    agentIds: string[],
    sceneName: string
  ) {
    this.trajectory = {
      id: trajectoryId,
      sceneConfigId,
      createdAt: Date.now(),
      totalSteps: 0,
      steps: [],
      metadata: {
        agentIds,
        sceneName,
      },
    };
  }

  /**
   * 记录一个时间步的快照
   */
  recordStep(
    worldState: WorldState,
    actions: Record<string, Action>,
    memoryReferences: Record<string, MemoryReference[]>
  ): void {
    const snapshot: StepSnapshot = {
      step: this.currentStep,
      timestamp: worldState.timestamp,
      worldState: { ...worldState },
      actions: { ...actions },
      memoryReferences: { ...memoryReferences },
    };

    this.trajectory.steps.push(snapshot);
    this.currentStep += 1;
    this.trajectory.totalSteps = this.currentStep;
  }

  /**
   * 获取轨迹数据
   */
  getTrajectory(): Trajectory {
    return { ...this.trajectory };
  }

  /**
   * 获取当前时间步
   */
  getCurrentStep(): number {
    return this.currentStep;
  }
}


