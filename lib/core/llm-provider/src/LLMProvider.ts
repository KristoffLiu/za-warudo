/**
 * LLM 提供商抽象接口
 */

import type { Tool, ToolCall } from '@za-warudo/shared';

/**
 * LLM 消息
 */
export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * LLM 提供商配置
 */
export interface LLMProviderConfig {
  apiKey: string;
  model: string;
  baseURL?: string;
  temperature?: number;
  maxTokens?: number;
}

/**
 * LLM 提供商接口
 */
export interface LLMProvider {
  /**
   * 发送聊天请求并获取工具调用
   * @param messages 消息列表
   * @param tools 可用工具列表
   * @returns 工具调用列表
   */
  chat(messages: LLMMessage[], tools: Tool[]): Promise<ToolCall[]>;

  /**
   * 流式聊天（可选）
   */
  streamChat?(
    messages: LLMMessage[],
    tools: Tool[]
  ): AsyncIterable<ToolCall>;

  /**
   * 获取提供商名称
   */
  getName(): string;
}


