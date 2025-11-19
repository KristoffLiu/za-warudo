/**
 * 行动解析器
 * 解析 LLM 返回的工具调用
 */

import type {
  Action,
  ToolCall,
  MemoryReference,
  AgentId,
} from '@za-warudo/shared';
import type { LLMProvider } from '@za-warudo/core-llm-provider';
import { ToolRegistry } from '@za-warudo/core-llm-provider';

/**
 * 行动解析器配置
 */
export interface ActionParserConfig {
  /** 是否严格验证工具调用 */
  strictValidation?: boolean;
}

/**
 * 行动解析结果
 */
export interface ActionParseResult {
  action: Action;
  memoryReferences: MemoryReference[];
}

/**
 * 行动解析器
 */
export class ActionParser {
  private toolRegistry: ToolRegistry;
  private config: Required<ActionParserConfig>;

  constructor(
    toolRegistry: ToolRegistry,
    config: ActionParserConfig = {}
  ) {
    this.toolRegistry = toolRegistry;
    this.config = {
      strictValidation: config.strictValidation ?? true,
    };
  }

  /**
   * 解析 LLM 响应并提取行动
   * 
   * 注意：这里假设 LLM 的响应包含工具调用和行动理由
   * 实际实现需要根据 LLM 的具体响应格式调整
   */
  parseAction(
    agentId: AgentId,
    toolCalls: ToolCall[],
    actionJustification: string,
    availableMemories: Array<{ id: string; type: 'MTM' | 'LTM'; content: string }>
  ): ActionParseResult {
    // 验证工具调用
    const validToolCalls = this.config.strictValidation
      ? this.toolRegistry.validateToolCalls(toolCalls)
      : toolCalls;

    if (validToolCalls.length === 0) {
      throw new Error('No valid tool calls found');
    }

    // 从行动理由中提取记忆引用
    const memoryReferences = this.extractMemoryReferences(
      actionJustification,
      availableMemories
    );

    const action: Action = {
      id: `action-${agentId}-${Date.now()}`,
      agentId,
      timestamp: Date.now(),
      toolCalls: validToolCalls,
      actionJustification,
      referencedMemories: memoryReferences.map((ref) => ref.memoryId),
    };

    return {
      action,
      memoryReferences,
    };
  }

  /**
   * 从行动理由中提取记忆引用
   */
  private extractMemoryReferences(
    justification: string,
    availableMemories: Array<{ id: string; type: 'MTM' | 'LTM'; content: string }>
  ): MemoryReference[] {
    const references: MemoryReference[] = [];

    // 简单的引用提取逻辑
    // 查找记忆 ID 或内容片段
    for (const memory of availableMemories) {
      // 检查是否包含记忆 ID
      if (justification.includes(`#${memory.id}`) || justification.includes(memory.id)) {
        references.push({
          memoryId: memory.id,
          memoryType: memory.type,
          context: justification,
          timestamp: Date.now(),
        });
        continue;
      }

      // 检查是否包含记忆内容的关键片段（前 20 个字符）
      const contentSnippet = memory.content.substring(0, 20);
      if (justification.includes(contentSnippet)) {
        references.push({
          memoryId: memory.id,
          memoryType: memory.type,
          context: justification,
          timestamp: Date.now(),
        });
      }
    }

    return references;
  }
}


