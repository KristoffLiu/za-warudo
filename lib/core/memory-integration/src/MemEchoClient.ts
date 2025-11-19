/**
 * MemEcho SDK 客户端封装
 * 
 * 注意：此模块依赖 git submodule packages/memecho-sdk
 * 在使用前需要：
 * 1. 初始化 submodule: git submodule update --init --recursive
 * 2. 安装依赖: pnpm install
 * 
 * SDK 路径: packages/memecho-sdk/packages/typescript
 */

// 从 git submodule 导入 memecho SDK
// 类型错误在 submodule 初始化并安装依赖后会自动解决
// @ts-ignore - 类型定义在 submodule 初始化后可用
import type { MemEchoClient as SDKClient } from 'memecho-sdk';
// @ts-ignore - 类型定义在 submodule 初始化后可用
import { MemEchoClient as SDKClientImpl } from 'memecho-sdk';
import type { AgentState, AgentId } from '@za-warudo/shared';
import type { WorldState } from '@za-warudo/shared';

/**
 * MemEcho 客户端配置
 */
export interface MemEchoClientConfig {
  apiKey: string;
  baseUrl?: string;
}

/**
 * MemEcho 客户端封装类
 */
export class MemEchoClient {
  private client: SDKClient;
  private agentId: AgentId;

  constructor(config: MemEchoClientConfig, agentId: AgentId) {
    this.agentId = agentId;
    // 创建 memecho SDK 客户端实例
    // 根据 memecho-sdk 的实际 API 调整
    this.client = new SDKClientImpl({
      apiKey: config.apiKey,
      baseUrl: config.baseUrl || 'https://api.memecho.com',
    });
  }

  /**
   * 创建记忆（通过追加到内存库）
   */
  async createMemory(content: string, metadata?: Record<string, unknown>) {
    // 注意：memecho-sdk 使用内存库模式，需要先有内存库
    // 这里暂时返回一个占位实现
    throw new Error('createMemory: 请使用 appendToMemoryLibrary 方法');
  }

  /**
   * 搜索记忆
   * 根据查询字符串检索相关记忆
   */
  async searchMemories(query: string, limit: number = 5) {
    // 使用 queryMemory API
    return await this.client.queryMemory({
      query,
      library_id: '', // 需要提供内存库 ID
      limit,
    });
  }

  /**
   * 根据情境检索记忆
   * 结合智能体状态和环境状态构建查询
   */
  async retrieveMemoriesByContext(
    agentState: AgentState,
    worldState: WorldState,
    limit: number = 5
  ) {
    // 构建查询字符串
    const queryParts: string[] = [];

    // 添加智能体状态信息
    queryParts.push(`Agent ${agentState.id} status: ${agentState.status}`);
    if (agentState.currentAction) {
      queryParts.push(`Current action: ${agentState.currentAction.actionJustification}`);
    }

    // 添加位置信息
    queryParts.push(`Position: (${agentState.position.x}, ${agentState.position.y})`);

    // 添加属性信息
    const attributes = Object.entries(agentState.attributes)
      .map(([key, value]) => `${key}: ${value}`)
      .join(', ');
    if (attributes) {
      queryParts.push(`Attributes: ${attributes}`);
    }

    const query = queryParts.join('. ');

    return await this.searchMemories(query, limit);
  }

  /**
   * 获取记忆详情（通过获取内存库信息）
   */
  async getMemory(id: string) {
    // memecho-sdk 使用内存库模式，这里返回内存库信息
    return await this.client.getMemoryLibrary({
      library_id: id,
    });
  }

  /**
   * 更新记忆（通过追加新消息）
   */
  async updateMemory(id: string, content: string, metadata?: Record<string, unknown>) {
    // 使用 appendToMemoryLibrary 追加新内容
    return await this.client.appendToMemoryLibrary({
      library_id: id,
      content,
      metadata: {
        ...metadata,
        agentId: this.agentId,
      },
    });
  }

  /**
   * 删除记忆（memecho-sdk 不支持删除，返回空操作）
   */
  async deleteMemory(id: string) {
    // memecho-sdk 目前不支持删除记忆
    console.warn('deleteMemory: memecho-sdk 不支持删除操作');
    return { success: false, message: 'Delete not supported' };
  }
}




