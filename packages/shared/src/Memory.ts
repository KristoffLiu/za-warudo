/**
 * 记忆相关类型定义
 */

/**
 * 记忆唯一标识符
 */
export type MemoryId = string;

/**
 * 记忆类型
 */
export type MemoryType = 'MTM' | 'LTM';

/**
 * 中期记忆（Mid-Term Memory）
 * 过去短期窗口内发生的关键事件
 */
export interface MidTermMemory {
  type: 'MTM';
  id: MemoryId;
  /** 事件时间戳 */
  timestamp: number;
  /** 事件描述 */
  content: string;
  /** 相关智能体 ID */
  relatedAgents?: string[];
  /** 事件元数据 */
  metadata?: Record<string, unknown>;
}

/**
 * 长期记忆（Long-Term Memory）
 * 由 memecho API 检索的历史事件或知识
 */
export interface LongTermMemory {
  type: 'LTM';
  id: MemoryId;
  /** memecho 中的记忆 ID */
  memechoId: string;
  /** 记忆内容 */
  content: string;
  /** 检索时的相关性分数 */
  relevanceScore?: number;
  /** 原始时间戳（如果可用） */
  originalTimestamp?: number;
  /** 记忆元数据 */
  metadata?: Record<string, unknown>;
}

/**
 * 记忆联合类型
 */
export type Memory = MidTermMemory | LongTermMemory;

/**
 * 记忆块（用于构建 Prompt）
 */
export interface MemoryBlock {
  /** 中期记忆列表 */
  midTermMemories: MidTermMemory[];
  /** 长期记忆列表（3-5 条） */
  longTermMemories: LongTermMemory[];
}

/**
 * 记忆引用
 * 记录智能体在决策中引用的记忆
 */
export interface MemoryReference {
  /** 被引用的记忆 ID */
  memoryId: MemoryId;
  /** 记忆类型 */
  memoryType: MemoryType;
  /** 引用上下文（在行动理由中的引用位置） */
  context: string;
  /** 引用时间戳 */
  timestamp: number;
}


