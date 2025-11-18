/**
 * 仿真环境引擎
 * 主引擎类
 */

import type {
  SceneConfig,
  WorldState,
  AgentState,
  Action,
  EnvironmentReport,
  TeamStatus,
} from '@za-warudo/shared';
import { WorldStateManager } from './WorldState';
import { SceneGenerator } from './SceneGenerator';
import { ActionExecutor } from './ActionExecutor';
import { RuleEngine } from './RuleEngine';

/**
 * 仿真引擎配置
 */
export interface SimulationEngineConfig {
  /** 移动速度 */
  moveSpeed?: number;
  /** 交互范围 */
  interactionRange?: number;
}

/**
 * 仿真环境引擎
 */
export class SimulationEngine {
  private worldState!: WorldStateManager;
  private sceneGenerator!: SceneGenerator;
  private actionExecutor!: ActionExecutor;
  private ruleEngine: RuleEngine;
  private config: SimulationEngineConfig;

  constructor(config: SimulationEngineConfig = {}) {
    this.config = config;
    this.ruleEngine = new RuleEngine();
  }

  /**
   * 初始化场景
   */
  initializeScene(config: SceneConfig, agents: Record<string, AgentState>): void {
    this.sceneGenerator = new SceneGenerator(config.generationRules?.seed);
    const initialWorldState = this.sceneGenerator.generateScene(config);
    
    // 添加智能体
    initialWorldState.agents = agents;

    this.worldState = new WorldStateManager(initialWorldState);
    this.actionExecutor = new ActionExecutor(this.worldState, {
      moveSpeed: this.config.moveSpeed,
      interactionRange: this.config.interactionRange,
    });
  }

  /**
   * 获取当前世界状态
   */
  getWorldState(): WorldState {
    return this.worldState.getState();
  }

  /**
   * 更新智能体状态
   */
  updateAgent(agentId: string, updates: Partial<AgentState>): void {
    this.worldState.updateAgent(agentId, updates);
  }

  /**
   * 执行一步仿真
   */
  async step(actions: Action[]): Promise<void> {
    // 验证所有行动
    const worldState = this.worldState.getState();
    for (const action of actions) {
      const agent = this.worldState.getAgent(action.agentId);
      if (!agent) {
        continue;
      }

      const validation = this.ruleEngine.validateAction(action, agent, worldState);
      if (!validation.valid) {
        console.warn(`Action validation failed: ${validation.reason}`);
        continue;
      }

      // 执行行动
      await this.actionExecutor.executeAction(action);
    }

    // 增加时间步
    this.worldState.incrementStep();
  }

  /**
   * 生成环境感知报告
   */
  generateEnvironmentReport(agentId: string, perceptionRadius: number = 20): EnvironmentReport {
    const agent = this.worldState.getAgent(agentId);
    if (!agent) {
      throw new Error(`Agent ${agentId} not found`);
    }

    const worldState = this.worldState.getState();

    // 获取附近的实体
    const visibleEntities = this.worldState.getEntitiesNearPosition(
      agent.position,
      perceptionRadius
    );

    // 获取附近的智能体
    const nearbyAgents = this.worldState.getAgentsNearPosition(
      agent.position,
      perceptionRadius
    );

    // 构建局部环境描述
    const localEnvironmentDescription = this.buildEnvironmentDescription(
      agent,
      visibleEntities,
      nearbyAgents
    );

    // 构建团队状态
    const teamStatus: TeamStatus[] = Object.values(worldState.agents).map((a) => ({
      agentId: a.id,
      position: a.position,
      status: a.status,
      currentAction: a.currentAction,
    }));

    return {
      selfState: agent,
      localEnvironmentDescription,
      visibleEntities,
      teamStatus,
    };
  }

  /**
   * 构建环境描述文本
   */
  private buildEnvironmentDescription(
    agent: AgentState,
    entities: import('@za-warudo/shared').Entity[],
    nearbyAgents: AgentState[]
  ): string {
    const parts: string[] = [];

    parts.push(`当前位置: (${agent.position.x.toFixed(1)}, ${agent.position.y.toFixed(1)})`);

    if (entities.length > 0) {
      const resources = entities.filter((e) => e.type === 'resource' && !e.consumed);
      const obstacles = entities.filter((e) => e.type === 'obstacle');
      const landmarks = entities.filter((e) => e.type === 'landmark');

      if (resources.length > 0) {
        parts.push(`附近有 ${resources.length} 个资源点`);
      }
      if (obstacles.length > 0) {
        parts.push(`附近有 ${obstacles.length} 个障碍物`);
      }
      if (landmarks.length > 0) {
        parts.push(`附近有 ${landmarks.length} 个地标`);
      }
    }

    if (nearbyAgents.length > 1) {
      parts.push(`附近有 ${nearbyAgents.length - 1} 个其他智能体`);
    }

    return parts.join('. ');
  }

  /**
   * 查询环境（用于感知块构建）
   */
  queryEnvironment(agentId: string, query: string): unknown {
    // 可以根据查询类型返回不同的信息
    const agent = this.worldState.getAgent(agentId);
    if (!agent) {
      return null;
    }

    const worldState = this.worldState.getState();

    // 简单的查询实现
    if (query === 'all_entities') {
      return worldState.entities;
    }
    if (query === 'all_agents') {
      return worldState.agents;
    }
    if (query.startsWith('entity:')) {
      const entityId = query.split(':')[1];
      return this.worldState.getEntity(entityId);
    }

    return null;
  }
}

