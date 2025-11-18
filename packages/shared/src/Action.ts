/**
 * 行动相关类型定义
 */

/**
 * 工具/函数调用参数
 */
export type ToolParameter = string | number | boolean | object | null | undefined;

/**
 * 工具定义
 */
export interface Tool {
  /** 工具名称 */
  name: string;
  /** 工具描述 */
  description: string;
  /** 参数定义（JSON Schema） */
  parameters: {
    type: 'object';
    properties: Record<string, {
      type: string;
      description: string;
      enum?: unknown[];
    }>;
    required?: string[];
  };
}

/**
 * 工具调用
 */
export interface ToolCall {
  /** 工具名称 */
  name: string;
  /** 调用参数 */
  arguments: Record<string, ToolParameter>;
  /** 调用 ID（用于追踪） */
  id?: string;
}

/**
 * 行动指令
 * 由 LLM 返回的结构化行动
 */
export interface Action {
  /** 行动 ID */
  id: string;
  /** 智能体 ID */
  agentId: string;
  /** 时间戳 */
  timestamp: number;
  /** 工具调用列表（1-3 个） */
  toolCalls: ToolCall[];
  /** 行动理由（非结构化文本，必须引用至少一条 LTM 或 MTM） */
  actionJustification: string;
  /** 引用的记忆 ID 列表 */
  referencedMemories: string[];
}

/**
 * 行动执行结果
 */
export interface ActionResult {
  /** 是否成功 */
  success: boolean;
  /** 结果描述 */
  description: string;
  /** 更新的状态 */
  stateChanges?: Record<string, unknown>;
  /** 错误信息（如果失败） */
  error?: string;
}

/**
 * 可用工具注册表
 */
export interface ToolRegistry {
  /** 注册工具 */
  register(tool: Tool): void;
  /** 获取所有工具 */
  getAllTools(): Tool[];
  /** 根据名称获取工具 */
  getTool(name: string): Tool | undefined;
  /** 验证工具调用 */
  validateToolCall(call: ToolCall): boolean;
}


