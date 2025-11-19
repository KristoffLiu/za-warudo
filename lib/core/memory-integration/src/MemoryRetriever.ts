/**
 * 记忆检索器
 * 根据当前情境检索相关 LTM（3-5 条）
 */

import type {
  AgentState,
  AgentId,
  LongTermMemory,
  MemoryId,
} from '@za-warudo/shared';
import type { WorldState } from '@za-warudo/shared';
import { MemEchoClient } from './MemEchoClient';

/**
 * 记忆检索器配置
 */
export interface MemoryRetrieverConfig {
  /** 默认检索数量 */
  defaultLimit?: number;
  /** 最小检索数量 */
  minLimit?: number;
  /** 最大检索数量 */
  maxLimit?: number;
}

/**
 * 记忆检索器
 */
export class MemoryRetriever {
  private client: MemEchoClient;
  private config: Required<MemoryRetrieverConfig>;

  constructor(
    client: MemEchoClient,
    config: MemoryRetrieverConfig = {}
  ) {
    this.client = client;
    this.config = {
      defaultLimit: config.defaultLimit ?? 5,
      minLimit: config.minLimit ?? 3,
      maxLimit: config.maxLimit ?? 5,
    };
  }

  /**
   * 检索相关长期记忆
   * @param agentState 智能体状态
   * @param worldState 世界状态
   * @param limit 检索数量（默认 3-5 条）
   * @returns 长期记忆列表
   */
  async retrieveLongTermMemories(
    agentState: AgentState,
    worldState: WorldState,
    limit?: number
  ): Promise<LongTermMemory[]> {
    const retrieveLimit = Math.min(
      Math.max(limit ?? this.config.defaultLimit, this.config.minLimit),
      this.config.maxLimit
    );

    try {
      // 调用 memecho 客户端检索记忆
      const results = await this.client.retrieveMemoriesByContext(
        agentState,
        worldState,
        retrieveLimit
      );

      // 转换为 LongTermMemory 格式
      // QueryResult 返回的是 readyMessages 数组，每个元素是 OutboundMessage
      return results.readyMessages.map((message: any, index: number) => {
        // OutboundMessage 的 content 是 Content[] 数组，需要提取文本内容
        const textContent = message.content
          ?.map((c: any) => (typeof c === 'string' ? c : c.text || c.content || ''))
          .join(' ') || '';
        
        return {
          type: 'LTM' as const,
          id: `ltm-${message.id}-${Date.now()}-${index}`,
          memechoId: message.id,
          content: textContent,
          relevanceScore: 0, // QueryResult 不包含相关性分数
          originalTimestamp: Date.now(), // 使用当前时间戳
          metadata: {
            role: message.role,
            messageId: results.messageId,
          },
        };
      });
    } catch (error) {
      console.error('Failed to retrieve long-term memories:', error);
      // 返回空数组，不中断流程
      return [];
    }
  }

  /**
   * 根据查询字符串检索记忆
   */
  async retrieveByQuery(query: string, limit?: number): Promise<LongTermMemory[]> {
    const retrieveLimit = Math.min(
      Math.max(limit ?? this.config.defaultLimit, this.config.minLimit),
      this.config.maxLimit
    );

    try {
      const results = await this.client.searchMemories(query, retrieveLimit);

      // QueryResult 返回的是 readyMessages 数组，每个元素是 OutboundMessage
      return results.readyMessages.map((message: any, index: number) => {
        // OutboundMessage 的 content 是 Content[] 数组，需要提取文本内容
        const textContent = message.content
          ?.map((c: any) => (typeof c === 'string' ? c : c.text || c.content || ''))
          .join(' ') || '';
        
        return {
          type: 'LTM' as const,
          id: `ltm-${message.id}-${Date.now()}-${index}`,
          memechoId: message.id,
          content: textContent,
          relevanceScore: 0, // QueryResult 不包含相关性分数
          originalTimestamp: Date.now(), // 使用当前时间戳
          metadata: {
            role: message.role,
            messageId: results.messageId,
          },
        };
      });
    } catch (error) {
      console.error('Failed to retrieve memories by query:', error);
      return [];
    }
  }
}


