/**
 * 智能体相关类型定义
 */

import type { Action } from './Action';

/**
 * 智能体唯一标识符
 */
export type AgentId = string;

/**
 * 智能体角色配置
 */
export interface RoleProfile {
  /** 角色名称 */
  name: string;
  /** 角色背景描述 */
  background: string;
  /** 性格特征 */
  personality: string[];
  /** 初始能力值 */
  abilities: Record<string, number>;
  /** 当前人际关系状态 */
  relationships: Record<AgentId, Relationship>;
}

/**
 * 智能体间关系
 */
export interface Relationship {
  /** 关系值（-100 到 100） */
  value: number;
  /** 关系类型（如：盟友、敌人、中立） */
  type: 'ally' | 'enemy' | 'neutral' | 'unknown';
  /** 关系历史记录 */
  history: string[];
}

/**
 * 智能体状态
 */
export interface AgentState {
  /** 智能体 ID */
  id: AgentId;
  /** 位置坐标 */
  position: Position;
  /** 数值属性（如：生命值、能量、资源等） */
  attributes: Record<string, number>;
  /** 资源清单 */
  inventory: Record<string, number>;
  /** 当前执行的动作 */
  currentAction?: Action;
  /** 状态标签（如：探索中、战斗中、休息中等） */
  status: string;
}

/**
 * 位置坐标
 */
export interface Position {
  x: number;
  y: number;
  z?: number;
}

/**
 * 智能体配置（用于初始化）
 */
export interface AgentConfig {
  id: AgentId;
  roleProfile: RoleProfile;
  initialState: Omit<AgentState, 'id'>;
  /** 当前阶段目标 */
  phaseGoal: string;
  /** 行为约束 */
  behaviorConstraints: string[];
}

