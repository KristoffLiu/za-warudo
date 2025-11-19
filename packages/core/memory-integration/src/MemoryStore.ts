/**
 * 记忆存储
 * 存储智能体决策中引用的记忆
 */

import type {
  MemoryReference,
  MemoryId,
  MemoryType,
  AgentId,
} from '@za-warudo/shared';

/**
 * 记忆引用存储
 */
export class MemoryStore {
  private references: Map<string, MemoryReference[]> = new Map();

  /**
   * 记录记忆引用
   * @param agentId 智能体 ID
   * @param step 时间步
   * @param reference 记忆引用
   */
  recordReference(
    agentId: AgentId,
    step: number,
    reference: MemoryReference
  ): void {
    const key = this.getKey(agentId, step);
    if (!this.references.has(key)) {
      this.references.set(key, []);
    }
    this.references.get(key)!.push(reference);
  }

  /**
   * 批量记录记忆引用
   */
  recordReferences(
    agentId: AgentId,
    step: number,
    references: MemoryReference[]
  ): void {
    const key = this.getKey(agentId, step);
    if (!this.references.has(key)) {
      this.references.set(key, []);
    }
    this.references.get(key)!.push(...references);
  }

  /**
   * 获取指定时间步的记忆引用
   */
  getReferences(agentId: AgentId, step: number): MemoryReference[] {
    const key = this.getKey(agentId, step);
    return this.references.get(key) || [];
  }

  /**
   * 获取智能体的所有记忆引用
   */
  getAllReferences(agentId: AgentId): MemoryReference[] {
    const all: MemoryReference[] = [];
    for (const [key, refs] of this.references.entries()) {
      if (key.startsWith(`${agentId}:`)) {
        all.push(...refs);
      }
    }
    return all;
  }

  /**
   * 获取指定记忆类型的所有引用
   */
  getReferencesByType(
    agentId: AgentId,
    memoryType: MemoryType
  ): MemoryReference[] {
    return this.getAllReferences(agentId).filter(
      (ref) => ref.memoryType === memoryType
    );
  }

  /**
   * 统计记忆引用次数
   */
  getReferenceStats(agentId: AgentId): {
    ltmCount: number;
    mtmCount: number;
    totalCount: number;
  } {
    const allRefs = this.getAllReferences(agentId);
    const ltmCount = allRefs.filter((ref) => ref.memoryType === 'LTM').length;
    const mtmCount = allRefs.filter((ref) => ref.memoryType === 'MTM').length;

    return {
      ltmCount,
      mtmCount,
      totalCount: allRefs.length,
    };
  }

  /**
   * 清空指定智能体的引用记录
   */
  clearReferences(agentId: AgentId): void {
    const keysToDelete: string[] = [];
    for (const key of this.references.keys()) {
      if (key.startsWith(`${agentId}:`)) {
        keysToDelete.push(key);
      }
    }
    for (const key of keysToDelete) {
      this.references.delete(key);
    }
  }

  /**
   * 清空所有引用记录
   */
  clearAll(): void {
    this.references.clear();
  }

  /**
   * 生成存储键
   */
  private getKey(agentId: AgentId, step: number): string {
    return `${agentId}:${step}`;
  }
}


