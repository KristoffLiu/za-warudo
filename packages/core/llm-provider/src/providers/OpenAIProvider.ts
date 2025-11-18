/**
 * OpenAI 提供商实现
 */

import OpenAI from 'openai';
import type { LLMProvider, LLMProviderConfig, LLMMessage } from '../LLMProvider';
import type { Tool, ToolCall } from '@za-warudo/shared';

/**
 * OpenAI 提供商
 */
export class OpenAIProvider implements LLMProvider {
  private client: OpenAI;
  private config: {
    apiKey: string;
    model: string;
    baseURL?: string;
    temperature: number;
    maxTokens: number;
  };

  constructor(config: LLMProviderConfig) {
    if (!config.apiKey) {
      throw new Error('OpenAI API key is required');
    }
    this.config = {
      apiKey: config.apiKey,
      model: config.model,
      baseURL: config.baseURL,
      temperature: config.temperature ?? 0.7,
      maxTokens: config.maxTokens ?? 2000,
    };

    this.client = new OpenAI({
      apiKey: this.config.apiKey,
      ...(this.config.baseURL && { baseURL: this.config.baseURL }),
    });
  }

  async chat(messages: LLMMessage[], tools: Tool[]): Promise<ToolCall[]> {
    try {
      // 转换消息格式
      const openAIMessages = messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      // 转换工具格式为 OpenAI 格式
      const openAITools = tools.map((tool) => ({
        type: 'function' as const,
        function: {
          name: tool.name,
          description: tool.description,
          parameters: tool.parameters,
        },
      }));

      const response = await this.client.chat.completions.create({
        model: this.config.model,
        messages: openAIMessages as any,
        tools: openAITools.length > 0 ? openAITools : undefined,
        tool_choice: openAITools.length > 0 ? 'auto' : undefined,
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens,
      });

      const toolCalls: ToolCall[] = [];

      const message = response.choices[0]?.message;
      if (message?.tool_calls) {
        for (const toolCall of message.tool_calls) {
          try {
            const args = JSON.parse(toolCall.function.arguments || '{}');
            toolCalls.push({
              id: toolCall.id,
              name: toolCall.function.name,
              arguments: args,
            });
          } catch (error) {
            console.error('Failed to parse tool call arguments:', error);
          }
        }
      }

      return toolCalls;
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw error;
    }
  }

  getName(): string {
    return 'openai';
  }
}

