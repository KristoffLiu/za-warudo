/**
 * 规则引擎
 * 基础规则验证（可扩展）
 */

import type { Action, AgentState, WorldState } from '@za-warudo/shared';

/**
 * 规则验证结果
 */
export interface RuleValidationResult {
  valid: boolean;
  reason?: string;
}

/**
 * 规则引擎
 */
export class RuleEngine {
  /**
   * 验证行动是否符合规则
   */
  validateAction(
    action: Action,
    agentState: AgentState,
    worldState: WorldState
  ): RuleValidationResult {
    // 检查智能体是否存在
    if (!worldState.agents[action.agentId]) {
      return {
        valid: false,
        reason: `Agent ${action.agentId} does not exist`,
      };
    }

    // 检查工具调用数量
    if (action.toolCalls.length === 0) {
      return {
        valid: false,
        reason: 'Action must contain at least one tool call',
      };
    }

    if (action.toolCalls.length > 3) {
      return {
        valid: false,
        reason: 'Action cannot contain more than 3 tool calls',
      };
    }

    // 检查行动理由是否引用了记忆
    if (!action.actionJustification || action.actionJustification.trim().length === 0) {
      return {
        valid: false,
        reason: 'Action justification is required',
      };
    }

    // 基本验证通过
    return { valid: true };
  }

  /**
   * 验证位置是否在世界范围内
   */
  validatePosition(
    position: { x: number; y: number },
    worldState: WorldState
  ): RuleValidationResult {
    const { worldSize } = worldState;

    if (
      position.x < 0 ||
      position.x > worldSize.width ||
      position.y < 0 ||
      position.y > worldSize.height
    ) {
      return {
        valid: false,
        reason: `Position (${position.x}, ${position.y}) is out of bounds`,
      };
    }

    return { valid: true };
  }

  /**
   * 验证资源是否足够
   */
  validateResources(
    agentState: AgentState,
    requiredResources: Record<string, number>
  ): RuleValidationResult {
    for (const [resource, amount] of Object.entries(requiredResources)) {
      const available = agentState.inventory[resource] || 0;
      if (available < amount) {
        return {
          valid: false,
          reason: `Insufficient ${resource}: need ${amount}, have ${available}`,
        };
      }
    }

    return { valid: true };
  }
}


