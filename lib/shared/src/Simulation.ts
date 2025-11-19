/**
 * 仿真环境相关类型定义
 */

/**
 * 世界状态
 */
export interface WorldState {
  /** 当前时间步 */
  step: number;
  /** 时间戳 */
  timestamp: number;
  /** 世界尺寸 */
  worldSize: {
    width: number;
    height: number;
    depth?: number;
  };
  /** 所有智能体状态 */
  agents: Record<string, import('./Agent').AgentState>;
  /** 环境对象（资源、障碍物等） */
  entities: Entity[];
  /** 全局状态 */
  globalState: Record<string, unknown>;
}

/**
 * 环境实体
 */
export interface Entity {
  /** 实体 ID */
  id: string;
  /** 实体类型 */
  type: 'resource' | 'obstacle' | 'landmark' | 'other';
  /** 位置 */
  position: import('./Agent').Position;
  /** 实体属性 */
  properties: Record<string, unknown>;
  /** 是否已被消耗/移除 */
  consumed?: boolean;
}

/**
 * 场景配置
 */
export interface SceneConfig {
  /** 场景名称 */
  name: string;
  /** 世界尺寸 */
  worldSize: {
    width: number;
    height: number;
    depth?: number;
  };
  /** 初始实体配置 */
  entities: EntityConfig[];
  /** 生成规则 */
  generationRules?: GenerationRules;
}

/**
 * 实体配置（用于场景生成）
 */
export interface EntityConfig {
  type: 'resource' | 'obstacle' | 'landmark';
  /** 生成数量或范围 */
  count: number | { min: number; max: number };
  /** 位置范围 */
  positionRange?: {
    x: [number, number];
    y: [number, number];
    z?: [number, number];
  };
  /** 属性模板 */
  properties: Record<string, unknown>;
}

/**
 * 生成规则
 */
export interface GenerationRules {
  /** 是否随机生成 */
  randomize: boolean;
  /** 随机种子 */
  seed?: number;
  /** 分布规则 */
  distribution?: 'uniform' | 'clustered' | 'scattered';
}

/**
 * 环境感知报告
 * 用于构建感知块（P_block）
 */
export interface EnvironmentReport {
  /** 智能体自身状态 */
  selfState: import('./Agent').AgentState;
  /** 局部环境描述（文本） */
  localEnvironmentDescription: string;
  /** 可见实体列表 */
  visibleEntities: Entity[];
  /** 团队状态 */
  teamStatus: TeamStatus[];
}

/**
 * 团队状态
 */
export interface TeamStatus {
  /** 智能体 ID */
  agentId: string;
  /** 位置 */
  position: import('./Agent').Position;
  /** 状态标签 */
  status: string;
  /** 当前执行的动作 */
  currentAction?: import('./Action').Action;
}


