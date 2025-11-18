/**
 * 世界状态管理
 */

import type {
  WorldState,
  AgentState,
  Entity,
  Position,
} from '@za-warudo/shared';

/**
 * 世界状态管理器
 */
export class WorldStateManager {
  private state: WorldState;

  constructor(initialState: WorldState) {
    this.state = { ...initialState };
  }

  /**
   * 获取当前世界状态
   */
  getState(): WorldState {
    return { ...this.state };
  }

  /**
   * 更新世界状态
   */
  updateState(updates: Partial<WorldState>): void {
    this.state = {
      ...this.state,
      ...updates,
    };
  }

  /**
   * 更新智能体状态
   */
  updateAgent(agentId: string, updates: Partial<AgentState>): void {
    if (!this.state.agents[agentId]) {
      throw new Error(`Agent ${agentId} not found`);
    }

    this.state.agents[agentId] = {
      ...this.state.agents[agentId],
      ...updates,
    };
  }

  /**
   * 获取智能体状态
   */
  getAgent(agentId: string): AgentState | undefined {
    return this.state.agents[agentId];
  }

  /**
   * 获取所有智能体
   */
  getAllAgents(): Record<string, AgentState> {
    return { ...this.state.agents };
  }

  /**
   * 添加实体
   */
  addEntity(entity: Entity): void {
    this.state.entities.push(entity);
  }

  /**
   * 移除实体
   */
  removeEntity(entityId: string): void {
    this.state.entities = this.state.entities.filter(
      (e) => e.id !== entityId
    );
  }

  /**
   * 更新实体
   */
  updateEntity(entityId: string, updates: Partial<Entity>): void {
    const index = this.state.entities.findIndex((e) => e.id === entityId);
    if (index === -1) {
      throw new Error(`Entity ${entityId} not found`);
    }

    this.state.entities[index] = {
      ...this.state.entities[index],
      ...updates,
    };
  }

  /**
   * 获取实体
   */
  getEntity(entityId: string): Entity | undefined {
    return this.state.entities.find((e) => e.id === entityId);
  }

  /**
   * 获取指定位置附近的实体
   */
  getEntitiesNearPosition(
    position: Position,
    radius: number
  ): Entity[] {
    return this.state.entities.filter((entity) => {
      const dx = entity.position.x - position.x;
      const dy = entity.position.y - position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      return distance <= radius;
    });
  }

  /**
   * 获取指定位置附近的智能体
   */
  getAgentsNearPosition(
    position: Position,
    radius: number
  ): AgentState[] {
    return Object.values(this.state.agents).filter((agent) => {
      const dx = agent.position.x - position.x;
      const dy = agent.position.y - position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      return distance <= radius;
    });
  }

  /**
   * 增加时间步
   */
  incrementStep(): void {
    this.state.step += 1;
    this.state.timestamp = Date.now();
  }

  /**
   * 设置全局状态
   */
  setGlobalState(key: string, value: unknown): void {
    this.state.globalState[key] = value;
  }

  /**
   * 获取全局状态
   */
  getGlobalState(key: string): unknown {
    return this.state.globalState[key];
  }
}


