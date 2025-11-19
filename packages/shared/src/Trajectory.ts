/**
 * 轨迹相关类型定义
 */

import type { AgentState } from './Agent';
import type { Action } from './Action';
import type { MemoryReference } from './Memory';
import type { WorldState } from './Simulation';

/**
 * 轨迹唯一标识符
 */
export type TrajectoryId = string;

/**
 * 时间步快照
 * 记录每个时间步的完整状态
 */
export interface StepSnapshot {
  /** 时间步编号 */
  step: number;
  /** 时间戳 */
  timestamp: number;
  /** 世界状态快照 */
  worldState: WorldState;
  /** 所有智能体的行动 */
  actions: Record<string, Action>;
  /** 记忆引用记录 */
  memoryReferences: Record<string, MemoryReference[]>;
  /** 环境变化描述 */
  environmentChanges?: string[];
}

/**
 * 轨迹数据
 * 完整的演示轨迹记录
 */
export interface Trajectory {
  /** 轨迹 ID */
  id: TrajectoryId;
  /** 场景配置 ID */
  sceneConfigId: string;
  /** 创建时间 */
  createdAt: number;
  /** 总时间步数 */
  totalSteps: number;
  /** 所有时间步快照 */
  steps: StepSnapshot[];
  /** 元数据 */
  metadata: {
    /** 参与智能体列表 */
    agentIds: string[];
    /** 场景名称 */
    sceneName: string;
    /** 其他元数据 */
    [key: string]: unknown;
  };
}

/**
 * 轨迹生成配置
 */
export interface TrajectoryGenerationConfig {
  /** 场景配置 */
  sceneConfig: import('./Simulation').SceneConfig;
  /** 智能体配置列表 */
  agentConfigs: import('./Agent').AgentConfig[];
  /** 最大时间步数 */
  maxSteps: number;
  /** LLM 配置 */
  llmConfig: {
    provider: 'openai' | 'anthropic';
    model: string;
    apiKey: string;
  };
  /** memecho 配置 */
  memechoConfig: {
    apiKey: string;
    baseUrl?: string;
  };
}

/**
 * 轨迹分析数据
 * 用于回溯系统展示
 */
export interface TrajectoryAnalysis {
  /** 轨迹 ID */
  trajectoryId: TrajectoryId;
  /** 记忆引用统计 */
  memoryReferenceStats: {
    /** 每个智能体的 LTM 引用次数 */
    ltmReferencesByAgent: Record<string, number>;
    /** 每个智能体的 MTM 引用次数 */
    mtmReferencesByAgent: Record<string, number>;
    /** 总引用次数 */
    totalReferences: number;
  };
  /** 关系变化轨迹 */
  relationshipTrajectories: Record<string, Record<string, number[]>>;
  /** 关键决策点 */
  keyDecisionPoints: KeyDecisionPoint[];
}

/**
 * 关键决策点
 */
export interface KeyDecisionPoint {
  /** 时间步 */
  step: number;
  /** 智能体 ID */
  agentId: string;
  /** 决策描述 */
  description: string;
  /** 引用的记忆 ID */
  referencedMemories: string[];
  /** 重要性分数 */
  importanceScore: number;
}


