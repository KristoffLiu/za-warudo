/**
 * 感知转换器
 * 将环境状态转换为感知块
 * （实际上这个功能已经在 SimulationEngine 中实现，这里作为适配器）
 */

import type { EnvironmentReport } from '@za-warudo/shared';
import type { SimulationEngine } from '@za-warudo/core-simulation-engine';

/**
 * 感知转换器
 */
export class PerceptionTransformer {
  /**
   * 从仿真引擎生成环境报告
   */
  generateReport(
    engine: SimulationEngine,
    agentId: string,
    perceptionRadius?: number
  ): EnvironmentReport {
    return engine.generateEnvironmentReport(agentId, perceptionRadius);
  }
}


