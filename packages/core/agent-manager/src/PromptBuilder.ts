/**
 * Prompt 构建器
 * 构建四块 Prompt（指令块、感知块、记忆块、决策块）
 */

import type {
  AgentConfig,
  MemoryBlock,
  EnvironmentReport,
  Tool,
} from '@za-warudo/shared';
import type { LLMMessage } from '@za-warudo/core-llm-provider';

/**
 * Prompt 构建器
 */
export class PromptBuilder {
  /**
   * 构建完整的 Prompt 消息列表
   */
  buildPrompt(
    agentConfig: AgentConfig,
    environmentReport: EnvironmentReport,
    memoryBlock: MemoryBlock,
    tools: Tool[]
  ): LLMMessage[] {
    const messages: LLMMessage[] = [];

    // 系统消息：包含指令块和工具定义
    const systemMessage = this.buildSystemMessage(agentConfig, tools);
    messages.push({
      role: 'system',
      content: systemMessage,
    });

    // 用户消息：包含感知块和记忆块
    const userMessage = this.buildUserMessage(environmentReport, memoryBlock);
    messages.push({
      role: 'user',
      content: userMessage,
    });

    return messages;
  }

  /**
   * 构建系统消息（指令块 + 决策块）
   */
  private buildSystemMessage(agentConfig: AgentConfig, tools: Tool[]): string {
    const parts: string[] = [];

    // 指令块（I_block）
    parts.push('# 身份与目标');
    parts.push(`**智能体标识符**: ${agentConfig.id}`);
    parts.push('');
    parts.push('## 角色档案');
    parts.push(`**名称**: ${agentConfig.roleProfile.name}`);
    parts.push(`**背景**: ${agentConfig.roleProfile.background}`);
    parts.push(`**性格特征**: ${agentConfig.roleProfile.personality.join(', ')}`);
    parts.push(`**初始能力**: ${this.formatAbilities(agentConfig.roleProfile.abilities)}`);
    parts.push('');
    parts.push('## 当前阶段目标');
    parts.push(agentConfig.phaseGoal);
    parts.push('');
    parts.push('## 行为约束');
    for (const constraint of agentConfig.behaviorConstraints) {
      parts.push(`- ${constraint}`);
    }
    parts.push('');

    // 决策块（D_block）
    parts.push('# 决策与执行');
    parts.push('请结合你的角色档案、团队状态、长期记忆和当前阶段目标，思考并解释你采取行动的理由。');
    parts.push('**重要**: 你的行动理由必须引用至少一条长期记忆（LTM）或中期记忆（MTM）。');
    parts.push('');
    parts.push('然后，调用 1-3 个可用工具来执行你的行动。');
    parts.push('');
    parts.push('## 可用工具');
    for (const tool of tools) {
      parts.push(`### ${tool.name}`);
      parts.push(tool.description);
      parts.push('');
      parts.push('参数:');
      for (const [paramName, paramDef] of Object.entries(tool.parameters.properties)) {
        const required = tool.parameters.required?.includes(paramName) ? ' (必需)' : '';
        parts.push(`- ${paramName} (${paramDef.type})${required}: ${paramDef.description}`);
      }
      parts.push('');
    }

    return parts.join('\n');
  }

  /**
   * 构建用户消息（感知块 + 记忆块）
   */
  private buildUserMessage(
    environmentReport: EnvironmentReport,
    memoryBlock: MemoryBlock
  ): string {
    const parts: string[] = [];

    // 感知块（P_block）
    parts.push('# 当前环境与状态');
    parts.push('');
    parts.push('## 自身状态');
    parts.push(this.formatAgentState(environmentReport.selfState));
    parts.push('');
    parts.push('## 局部环境报告');
    parts.push(environmentReport.localEnvironmentDescription);
    parts.push('');
    parts.push('## 团队状态');
    for (const teamMember of environmentReport.teamStatus) {
      if (teamMember.agentId !== environmentReport.selfState.id) {
        parts.push(`- **${teamMember.agentId}**: 位置 (${teamMember.position.x.toFixed(1)}, ${teamMember.position.y.toFixed(1)}), 状态: ${teamMember.status}`);
        if (teamMember.currentAction) {
          parts.push(`  当前行动: ${teamMember.currentAction.actionJustification}`);
        }
      }
    }
    parts.push('');

    // 记忆块（M_block）
    parts.push('# 记忆信息');
    parts.push('');
    parts.push('## 中期记忆（MTM）');
    if (memoryBlock.midTermMemories.length === 0) {
      parts.push('暂无中期记忆。');
    } else {
      for (const mtm of memoryBlock.midTermMemories) {
        parts.push(`- **MTM #${mtm.id}**: ${mtm.content}`);
      }
    }
    parts.push('');
    parts.push('## 长期记忆（LTM）');
    if (memoryBlock.longTermMemories.length === 0) {
      parts.push('暂无长期记忆。');
    } else {
      for (const ltm of memoryBlock.longTermMemories) {
        parts.push(`- **LTM #${ltm.id}**: ${ltm.content}`);
        if (ltm.relevanceScore !== undefined) {
          parts.push(`  (相关性分数: ${ltm.relevanceScore.toFixed(2)})`);
        }
      }
    }
    parts.push('');
    parts.push('**请在你的行动理由中明确引用至少一条 LTM 或 MTM。**');

    return parts.join('\n');
  }

  /**
   * 格式化智能体状态
   */
  private formatAgentState(state: typeof environmentReport.selfState): string {
    const parts: string[] = [];
    parts.push(`位置: (${state.position.x.toFixed(1)}, ${state.position.y.toFixed(1)})`);
    parts.push(`状态: ${state.status}`);
    
    if (Object.keys(state.attributes).length > 0) {
      const attrs = Object.entries(state.attributes)
        .map(([key, value]) => `${key}: ${value}`)
        .join(', ');
      parts.push(`属性: ${attrs}`);
    }

    if (Object.keys(state.inventory).length > 0) {
      const inv = Object.entries(state.inventory)
        .map(([key, value]) => `${key}: ${value}`)
        .join(', ');
      parts.push(`资源: ${inv}`);
    }

    return parts.join('\n');
  }

  /**
   * 格式化能力值
   */
  private formatAbilities(abilities: Record<string, number>): string {
    return Object.entries(abilities)
      .map(([key, value]) => `${key}: ${value}`)
      .join(', ');
  }
}

