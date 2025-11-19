/**
 * Anthropic 提供商实现
 */

import Anthropic from '@anthropic-ai/sdk';
import type { LLMProvider, LLMProviderConfig, LLMMessage } from '../LLMProvider';
import type { Tool, ToolCall, ToolParameter } from '@za-warudo/shared';

/**
 * Anthropic 提供商
 */
export class AnthropicProvider implements LLMProvider {
  private client: Anthropic;
  private config: {
    apiKey: string;
    model: string;
    baseURL?: string;
    temperature: number;
    maxTokens: number;
  };

  constructor(config: LLMProviderConfig) {
    if (!config.apiKey) {
      throw new Error('Anthropic API key is required');
    }
    this.config = {
      apiKey: config.apiKey,
      model: config.model,
      baseURL: config.baseURL,
      temperature: config.temperature ?? 0.7,
      maxTokens: config.maxTokens ?? 2000,
    };

    this.client = new Anthropic({
      apiKey: this.config.apiKey,
      ...(this.config.baseURL && { baseURL: this.config.baseURL }),
    });
  }

  async chat(messages: LLMMessage[], tools: Tool[]): Promise<ToolCall[]> {
    try {
      // Anthropic API 需要 system 消息单独处理
      const systemMessages: string[] = [];
      const conversationMessages: Array<{
        role: 'user' | 'assistant';
        content: string;
      }> = [];

      for (const msg of messages) {
        if (msg.role === 'system') {
          systemMessages.push(msg.content);
        } else {
          conversationMessages.push({
            role: msg.role === 'user' ? 'user' : 'assistant',
            content: msg.content,
          });
        }
      }

      const systemMessage = systemMessages.join('\n\n');

      // 转换工具格式为 Anthropic 格式
      const anthropicTools = tools.map((tool) => ({
        name: tool.name,
        description: tool.description,
        input_schema: tool.parameters,
      }));

      const response = await (this.client as any).messages.create({
        model: this.config.model,
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
        system: systemMessage || undefined,
        messages: conversationMessages,
        tools: anthropicTools.length > 0 ? anthropicTools : undefined,
      });

      const toolCalls: ToolCall[] = [];

      // 处理响应中的工具使用
      for (const content of response.content) {
        if (content.type === 'tool_use') {
          toolCalls.push({
            id: content.id,
            name: content.name,
            arguments: content.input as Record<string, ToolParameter>,
          });
        }
      }

      return toolCalls;
    } catch (error) {
      console.error('Anthropic API error:', error);
      throw error;
    }
  }

  getName(): string {
    return 'anthropic';
  }
}

