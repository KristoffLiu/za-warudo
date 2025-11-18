/**
 * 记忆聚合器
 * 聚合 MTM 和 LTM，构建记忆块
 */

import type {
  MidTermMemory,
  LongTermMemory,
  MemoryBlock,
  Memory,
} from '@za-warudo/shared';
import { MemoryRetriever } from './MemoryRetriever';
import type { AgentState } from '@za-warudo/shared';
import type { WorldState } from '@za-warudo/shared';

/**
 * 记忆聚合器配置
 */
export interface MemoryAggregatorConfig {
  /** MTM 时间窗口（毫秒） */
  mtmTimeWindow?: number;
  /** LTM 检索数量 */
  ltmLimit?: number;
}

/**
 * 记忆聚合器
 */
export class MemoryAggregator {
  private retriever: MemoryRetriever;
  private mtmBuffer: Map<string, MidTermMemory[]> = new Map();
  private config: Required<MemoryAggregatorConfig>;

  constructor(
    retriever: MemoryRetriever,
    config: MemoryAggregatorConfig = {}
  ) {
    this.retriever = retriever;
    this.config = {
      mtmTimeWindow: config.mtmTimeWindow ?? 60000, // 默认 1 分钟
      ltmLimit: config.ltmLimit ?? 5,
    };
  }

  /**
   * 添加中期记忆
   */
  addMidTermMemory(agentId: string, memory: MidTermMemory): void {
    if (!this.mtmBuffer.has(agentId)) {
      this.mtmBuffer.set(agentId, []);
    }
    this.mtmBuffer.get(agentId)!.push(memory);
  }

  /**
   * 构建记忆块
   * @param agentId 智能体 ID
   * @param agentState 智能体状态
   * @param worldState 世界状态
   * @returns 记忆块
   */
  async buildMemoryBlock(
    agentId: string,
    agentState: AgentState,
    worldState: WorldState
  ): Promise<MemoryBlock> {
    // 获取 MTM（过滤时间窗口内的）
    const mtmMemories = this.getMidTermMemories(agentId);

    // 检索 LTM
    const ltmMemories = await this.retriever.retrieveLongTermMemories(
      agentState,
      worldState,
      this.config.ltmLimit
    );

    return {
      midTermMemories: mtmMemories,
      longTermMemories: ltmMemories,
    };
  }

  /**
   * 获取指定智能体的中期记忆（过滤时间窗口）
   */
  private getMidTermMemories(agentId: string): MidTermMemory[] {
    const memories = this.mtmBuffer.get(agentId) || [];
    const now = Date.now();
    const cutoff = now - this.config.mtmTimeWindow;

    return memories.filter((m) => m.timestamp >= cutoff);
  }

  /**
   * 清理过期的 MTM
   */
  cleanupExpiredMTM(): void {
    const now = Date.now();
    const cutoff = now - this.config.mtmTimeWindow;

    for (const [agentId, memories] of this.mtmBuffer.entries()) {
      const filtered = memories.filter((m) => m.timestamp >= cutoff);
      if (filtered.length === 0) {
        this.mtmBuffer.delete(agentId);
      } else {
        this.mtmBuffer.set(agentId, filtered);
      }
    }
  }

  /**
   * 清空指定智能体的 MTM
   */
  clearMTM(agentId: string): void {
    this.mtmBuffer.delete(agentId);
  }

  /**
   * 清空所有 MTM
   */
  clearAllMTM(): void {
    this.mtmBuffer.clear();
  }
}


