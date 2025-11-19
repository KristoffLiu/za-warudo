/**
 * 智能体管理器
 * 核心中间件，实现 Prompt 构建、决策协调、轨迹记录
 */

import type {
  AgentConfig,
  AgentId,
  Action,
  MemoryBlock,
  Tool,
  MidTermMemory,
} from '@za-warudo/shared';
import type { LLMProvider } from '@za-warudo/core-llm-provider';
import { ToolRegistry } from '@za-warudo/core-llm-provider';
import type { SimulationEngine } from '@za-warudo/core-simulation-engine';
import type { MemoryAggregator } from '@za-warudo/core-memory-integration';
import { PromptBuilder } from './PromptBuilder';
import { PerceptionTransformer } from './PerceptionTransformer';
import { ActionParser } from './ActionParser';
import { TrajectoryRecorder } from './TrajectoryRecorder';

/**
 * 智能体管理器配置
 */
export interface AgentManagerConfig {
  /** 感知半径 */
  perceptionRadius?: number;
  /** 是否严格验证行动 */
  strictValidation?: boolean;
}

/**
 * 智能体管理器
 */
export class AgentManager {
  private agentConfigs: Map<AgentId, AgentConfig>;
  private llmProvider: LLMProvider;
  private simulationEngine: SimulationEngine;
  private memoryAggregator: MemoryAggregator;
  private promptBuilder: PromptBuilder;
  private perceptionTransformer: PerceptionTransformer;
  private actionParser: ActionParser;
  private tools: Tool[];
  private config: Required<AgentManagerConfig>;

  constructor(
    llmProvider: LLMProvider,
    simulationEngine: SimulationEngine,
    memoryAggregator: MemoryAggregator,
    tools: Tool[],
    config: AgentManagerConfig = {}
  ) {
    this.llmProvider = llmProvider;
    this.simulationEngine = simulationEngine;
    this.memoryAggregator = memoryAggregator;
    this.tools = tools;
    this.agentConfigs = new Map();

    this.config = {
      perceptionRadius: config.perceptionRadius ?? 20,
      strictValidation: config.strictValidation ?? true,
    };

    this.promptBuilder = new PromptBuilder();
    this.perceptionTransformer = new PerceptionTransformer();
    
    // 创建工具注册表
    const toolRegistry = new ToolRegistry();
    toolRegistry.registerAll(tools);
    this.actionParser = new ActionParser(toolRegistry, {
      strictValidation: this.config.strictValidation,
    });
  }

  /**
   * 注册智能体配置
   */
  registerAgent(config: AgentConfig): void {
    this.agentConfigs.set(config.id, config);
  }

  /**
   * 为单个智能体生成决策
   */
  async generateDecision(agentId: AgentId): Promise<Action> {
    const agentConfig = this.agentConfigs.get(agentId);
    if (!agentConfig) {
      throw new Error(`Agent ${agentId} not registered`);
    }

    // 1. 生成环境感知报告
    const environmentReport = this.perceptionTransformer.generateReport(
      this.simulationEngine,
      agentId,
      this.config.perceptionRadius
    );

    // 2. 构建记忆块
    const agentState = environmentReport.selfState;
    const worldState = this.simulationEngine.getWorldState();
    const memoryBlock = await this.memoryAggregator.buildMemoryBlock(
      agentId,
      agentState,
      worldState
    );

    // 3. 构建 Prompt
    const messages = this.promptBuilder.buildPrompt(
      agentConfig,
      environmentReport,
      memoryBlock,
      this.tools
    );

    // 4. 调用 LLM
    const toolCalls = await this.llmProvider.chat(messages, this.tools);

    // 5. 提取行动理由（这里需要从 LLM 响应中提取，简化处理）
    // 实际实现中，LLM 应该在响应中包含行动理由
    const actionJustification = this.extractJustification(messages, toolCalls);

    // 6. 解析行动
    const availableMemories = [
      ...memoryBlock.midTermMemories.map((m) => ({
        id: m.id,
        type: 'MTM' as const,
        content: m.content,
      })),
      ...memoryBlock.longTermMemories.map((m) => ({
        id: m.id,
        type: 'LTM' as const,
        content: m.content,
      })),
    ];

    const parseResult = this.actionParser.parseAction(
      agentId,
      toolCalls,
      actionJustification,
      availableMemories
    );

    return parseResult.action;
  }

  /**
   * 为所有智能体生成决策
   */
  async generateAllDecisions(): Promise<Record<AgentId, Action>> {
    const decisions: Record<AgentId, Action> = {};

    for (const agentId of this.agentConfigs.keys()) {
      try {
        decisions[agentId] = await this.generateDecision(agentId);
      } catch (error) {
        console.error(`Failed to generate decision for ${agentId}:`, error);
      }
    }

    return decisions;
  }

  /**
   * 添加中期记忆
   */
  addMidTermMemory(agentId: AgentId, memory: MidTermMemory): void {
    this.memoryAggregator.addMidTermMemory(agentId, memory);
  }

  /**
   * 提取行动理由（简化实现）
   * 实际实现中应该从 LLM 响应中提取
   */
  private extractJustification(
    messages: any[],
    toolCalls: any[]
  ): string {
    // 这里简化处理，实际应该从 LLM 的响应中提取
    // 假设 LLM 在响应中包含了行动理由
    return `执行 ${toolCalls.map((tc) => tc.name).join(', ')} 操作`;
  }
}

