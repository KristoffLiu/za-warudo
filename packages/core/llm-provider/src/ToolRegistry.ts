/**
 * 工具注册表
 * 管理工具定义和参数验证
 */

import type { Tool, ToolCall } from '@za-warudo/shared';

/**
 * 工具注册表
 */
export class ToolRegistry {
  private tools: Map<string, Tool> = new Map();

  /**
   * 注册工具
   */
  register(tool: Tool): void {
    this.tools.set(tool.name, tool);
  }

  /**
   * 批量注册工具
   */
  registerAll(tools: Tool[]): void {
    for (const tool of tools) {
      this.register(tool);
    }
  }

  /**
   * 获取所有工具
   */
  getAllTools(): Tool[] {
    return Array.from(this.tools.values());
  }

  /**
   * 根据名称获取工具
   */
  getTool(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  /**
   * 验证工具调用
   */
  validateToolCall(call: ToolCall): boolean {
    const tool = this.getTool(call.name);
    if (!tool) {
      return false;
    }

    // 检查必需参数
    const requiredParams = tool.parameters.required || [];
    for (const param of requiredParams) {
      if (!(param in call.arguments)) {
        return false;
      }
    }

    // 检查参数类型（简化验证）
    for (const [key, value] of Object.entries(call.arguments)) {
      const paramDef = tool.parameters.properties[key];
      if (!paramDef) {
        // 允许额外参数
        continue;
      }

      // 基本类型检查
      if (paramDef.type === 'string' && typeof value !== 'string') {
        return false;
      }
      if (paramDef.type === 'number' && typeof value !== 'number') {
        return false;
      }
      if (paramDef.type === 'boolean' && typeof value !== 'boolean') {
        return false;
      }
      if (paramDef.type === 'object' && typeof value !== 'object') {
        return false;
      }

      // 枚举值检查
      if (paramDef.enum && !paramDef.enum.includes(value)) {
        return false;
      }
    }

    return true;
  }

  /**
   * 验证多个工具调用
   */
  validateToolCalls(calls: ToolCall[]): ToolCall[] {
    return calls.filter((call) => this.validateToolCall(call));
  }

  /**
   * 清空所有工具
   */
  clear(): void {
    this.tools.clear();
  }

  /**
   * 移除工具
   */
  remove(name: string): boolean {
    return this.tools.delete(name);
  }
}


