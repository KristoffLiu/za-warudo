/**
 * 行动执行器
 * 执行智能体行动，更新世界状态
 */

import type {
  Action,
  ActionResult,
  ToolCall,
  AgentState,
  Entity,
} from '@za-warudo/shared';
import { WorldStateManager } from './WorldState';

/**
 * 行动执行器配置
 */
export interface ActionExecutorConfig {
  /** 移动速度（每步移动的最大距离） */
  moveSpeed?: number;
  /** 交互范围（可以交互的最大距离） */
  interactionRange?: number;
}

/**
 * 行动执行器
 */
export class ActionExecutor {
  private worldState: WorldStateManager;
  private config: Required<ActionExecutorConfig>;

  constructor(
    worldState: WorldStateManager,
    config: ActionExecutorConfig = {}
  ) {
    this.worldState = worldState;
    this.config = {
      moveSpeed: config.moveSpeed ?? 5,
      interactionRange: config.interactionRange ?? 10,
    };
  }

  /**
   * 执行行动
   */
  async executeAction(action: Action): Promise<ActionResult> {
    const agent = this.worldState.getAgent(action.agentId);
    if (!agent) {
      return {
        success: false,
        description: `Agent ${action.agentId} not found`,
        error: 'Agent not found',
      };
    }

    const results: ActionResult[] = [];

    // 执行每个工具调用
    for (const toolCall of action.toolCalls) {
      const result = await this.executeToolCall(action.agentId, toolCall);
      results.push(result);
    }

    // 合并结果
    const success = results.every((r) => r.success);
    const descriptions = results.map((r) => r.description).join('; ');

    return {
      success,
      description: descriptions,
      stateChanges: results.reduce(
        (acc, r) => ({ ...acc, ...r.stateChanges }),
        {}
      ),
    };
  }

  /**
   * 执行工具调用
   */
  private async executeToolCall(
    agentId: string,
    toolCall: ToolCall
  ): Promise<ActionResult> {
    switch (toolCall.name) {
      case 'move':
        return this.executeMove(agentId, toolCall.arguments);
      case 'interact':
        return this.executeInteract(agentId, toolCall.arguments);
      case 'collect':
        return this.executeCollect(agentId, toolCall.arguments);
      case 'wait':
        return this.executeWait(agentId, toolCall.arguments);
      default:
        return {
          success: false,
          description: `Unknown tool: ${toolCall.name}`,
          error: 'Unknown tool',
        };
    }
  }

  /**
   * 执行移动
   */
  private executeMove(
    agentId: string,
    args: Record<string, unknown>
  ): ActionResult {
    const agent = this.worldState.getAgent(agentId);
    if (!agent) {
      return {
        success: false,
        description: 'Agent not found',
        error: 'Agent not found',
      };
    }

    const targetX = args.x as number;
    const targetY = args.y as number;

    if (typeof targetX !== 'number' || typeof targetY !== 'number') {
      return {
        success: false,
        description: 'Invalid move coordinates',
        error: 'Invalid arguments',
      };
    }

    // 计算移动距离
    const dx = targetX - agent.position.x;
    const dy = targetY - agent.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // 限制移动速度
    const moveDistance = Math.min(distance, this.config.moveSpeed);
    const ratio = moveDistance / distance;

    const newX = agent.position.x + dx * ratio;
    const newY = agent.position.y + dy * ratio;

    // 边界检查
    const worldState = this.worldState.getState();
    const clampedX = Math.max(
      0,
      Math.min(newX, worldState.worldSize.width)
    );
    const clampedY = Math.max(
      0,
      Math.min(newY, worldState.worldSize.height)
    );

    this.worldState.updateAgent(agentId, {
      position: { x: clampedX, y: clampedY },
    });

    return {
      success: true,
      description: `Moved to (${clampedX.toFixed(1)}, ${clampedY.toFixed(1)})`,
      stateChanges: {
        position: { x: clampedX, y: clampedY },
      },
    };
  }

  /**
   * 执行交互
   */
  private executeInteract(
    agentId: string,
    args: Record<string, unknown>
  ): ActionResult {
    const agent = this.worldState.getAgent(agentId);
    if (!agent) {
      return {
        success: false,
        description: 'Agent not found',
        error: 'Agent not found',
      };
    }

    const entityId = args.entityId as string;
    if (!entityId) {
      return {
        success: false,
        description: 'Entity ID required',
        error: 'Invalid arguments',
      };
    }

    const entity = this.worldState.getEntity(entityId);
    if (!entity) {
      return {
        success: false,
        description: `Entity ${entityId} not found`,
        error: 'Entity not found',
      };
    }

    // 检查距离
    const dx = entity.position.x - agent.position.x;
    const dy = entity.position.y - agent.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > this.config.interactionRange) {
      return {
        success: false,
        description: `Entity too far away (${distance.toFixed(1)} units)`,
        error: 'Out of range',
      };
    }

    // 执行交互逻辑（根据实体类型）
    return {
      success: true,
      description: `Interacted with ${entity.type} ${entityId}`,
      stateChanges: {
        interactedEntity: entityId,
      },
    };
  }

  /**
   * 执行收集
   */
  private executeCollect(
    agentId: string,
    args: Record<string, unknown>
  ): ActionResult {
    const agent = this.worldState.getAgent(agentId);
    if (!agent) {
      return {
        success: false,
        description: 'Agent not found',
        error: 'Agent not found',
      };
    }

    const entityId = args.entityId as string;
    if (!entityId) {
      return {
        success: false,
        description: 'Entity ID required',
        error: 'Invalid arguments',
      };
    }

    const entity = this.worldState.getEntity(entityId);
    if (!entity || entity.type !== 'resource') {
      return {
        success: false,
        description: `Resource ${entityId} not found`,
        error: 'Invalid resource',
      };
    }

    // 检查距离
    const dx = entity.position.x - agent.position.x;
    const dy = entity.position.y - agent.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > this.config.interactionRange) {
      return {
        success: false,
        description: `Resource too far away (${distance.toFixed(1)} units)`,
        error: 'Out of range',
      };
    }

    // 收集资源
    const resourceType = (entity.properties.resourceType as string) || 'unknown';
    const amount = (entity.properties.amount as number) || 1;

    const currentAmount = agent.inventory[resourceType] || 0;
    this.worldState.updateAgent(agentId, {
      inventory: {
        ...agent.inventory,
        [resourceType]: currentAmount + amount,
      },
    });

    // 标记实体为已消耗
    this.worldState.updateEntity(entityId, { consumed: true });

    return {
      success: true,
      description: `Collected ${amount} ${resourceType}`,
      stateChanges: {
        inventory: { [resourceType]: currentAmount + amount },
      },
    };
  }

  /**
   * 执行等待
   */
  private executeWait(
    agentId: string,
    args: Record<string, unknown>
  ): ActionResult {
    const duration = (args.duration as number) || 1;

    return {
      success: true,
      description: `Waited for ${duration} step(s)`,
      stateChanges: {},
    };
  }
}


