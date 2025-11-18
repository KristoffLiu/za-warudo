/**
 * 轨迹生成服务
 */

import type {
  TrajectoryGenerationConfig,
  Trajectory,
  TrajectoryId,
  AgentConfig,
  Action,
  MemoryReference,
  MidTermMemory,
} from '@za-warudo/shared';
import { createLLMProvider } from '@za-warudo/core-llm-provider';
import { SimulationEngine } from '@za-warudo/core-simulation-engine';
import {
  MemEchoClient,
  MemoryRetriever,
  MemoryAggregator,
} from '@za-warudo/core-memory-integration';
import { AgentManager } from '@za-warudo/core-agent-manager';
import { TrajectoryRecorder } from '@za-warudo/core-agent-manager';
import { ToolRegistry } from '@za-warudo/core-llm-provider';
import type { Tool } from '@za-warudo/shared';

/**
 * 轨迹生成器
 */
export class TrajectoryGenerator {
  /**
   * 生成轨迹
   */
  async generateTrajectory(config: TrajectoryGenerationConfig): Promise<Trajectory> {
    // 1. 创建 LLM 提供商
    const llmProvider = createLLMProvider(config.llmConfig.provider, {
      apiKey: config.llmConfig.apiKey,
      model: config.llmConfig.model,
    });

    // 2. 创建仿真引擎
    const simulationEngine = new SimulationEngine();
    simulationEngine.initializeScene(
      config.sceneConfig,
      this.createInitialAgentStates(config.agentConfigs)
    );

    // 3. 创建 memecho 客户端和记忆系统
    const memechoClients = new Map<string, MemEchoClient>();
    const memoryRetrievers = new Map<string, MemoryRetriever>();
    const memoryAggregators = new Map<string, MemoryAggregator>();

    for (const agentConfig of config.agentConfigs) {
      const client = new MemEchoClient(
        {
          apiKey: config.memechoConfig.apiKey,
          baseUrl: config.memechoConfig.baseUrl,
        },
        agentConfig.id
      );
      const retriever = new MemoryRetriever(client);
      const aggregator = new MemoryAggregator(retriever);

      memechoClients.set(agentConfig.id, client);
      memoryRetrievers.set(agentConfig.id, retriever);
      memoryAggregators.set(agentConfig.id, aggregator);
    }

    // 4. 创建工具注册表
    const tools = this.createDefaultTools();
    const toolRegistry = new ToolRegistry();
    toolRegistry.registerAll(tools);

    // 5. 创建智能体管理器
    const agentManagers = new Map<string, AgentManager>();
    for (const agentConfig of config.agentConfigs) {
      const aggregator = memoryAggregators.get(agentConfig.id)!;
      const manager = new AgentManager(
        llmProvider,
        simulationEngine,
        aggregator,
        tools
      );
      manager.registerAgent(agentConfig);
      agentManagers.set(agentConfig.id, manager);
    }

    // 6. 创建轨迹记录器
    const trajectoryId: TrajectoryId = `traj-${Date.now()}`;
    const recorder = new TrajectoryRecorder(
      trajectoryId,
      config.sceneConfig.name,
      config.agentConfigs.map((c) => c.id),
      config.sceneConfig.name
    );

    // 7. 执行仿真循环
    for (let step = 0; step < config.maxSteps; step++) {
      // 生成所有智能体的决策
      const allActions: Record<string, Action> = {};
      const allMemoryReferences: Record<string, MemoryReference[]> = {};

      for (const [agentId, manager] of agentManagers.entries()) {
        try {
          const action = await manager.generateDecision(agentId);
          allActions[agentId] = action;

          // 提取记忆引用
          const references = action.referencedMemories.map((memId) => ({
            memoryId: memId,
            memoryType: memId.startsWith('ltm-') ? 'LTM' as const : 'MTM' as const,
            context: action.actionJustification,
            timestamp: Date.now(),
          }));
          allMemoryReferences[agentId] = references;

          // 更新智能体当前行动
          simulationEngine.getWorldState().updateAgent(agentId, {
            currentAction: action,
          });
        } catch (error) {
          console.error(`Error generating decision for ${agentId}:`, error);
        }
      }

      // 执行一步仿真
      await simulationEngine.step(Object.values(allActions));

      // 记录快照
      const worldState = simulationEngine.getWorldState();
      recorder.recordStep(worldState, allActions, allMemoryReferences);

      // 添加中期记忆（基于行动结果）
      for (const [agentId, action] of Object.entries(allActions)) {
        const mtm: MidTermMemory = {
          type: 'MTM',
          id: `mtm-${agentId}-${step}-${Date.now()}`,
          timestamp: Date.now(),
          content: `${agentId} 执行了行动: ${action.actionJustification}`,
          relatedAgents: Object.keys(allActions).filter((id) => id !== agentId),
        };
        const manager = agentManagers.get(agentId);
        if (manager) {
          manager.addMidTermMemory(agentId, mtm);
        }
      }
    }

    return recorder.getTrajectory();
  }

  /**
   * 创建初始智能体状态
   */
  private createInitialAgentStates(
    agentConfigs: AgentConfig[]
  ): Record<string, import('@za-warudo/shared').AgentState> {
    const states: Record<string, import('@za-warudo/shared').AgentState> = {};

    for (const config of agentConfigs) {
      states[config.id] = {
        id: config.id,
        ...config.initialState,
      };
    }

    return states;
  }

  /**
   * 创建默认工具
   */
  private createDefaultTools(): Tool[] {
    return [
      {
        name: 'move',
        description: '移动到指定位置',
        parameters: {
          type: 'object',
          properties: {
            x: {
              type: 'number',
              description: '目标 X 坐标',
            },
            y: {
              type: 'number',
              description: '目标 Y 坐标',
            },
          },
          required: ['x', 'y'],
        },
      },
      {
        name: 'interact',
        description: '与指定实体交互',
        parameters: {
          type: 'object',
          properties: {
            entityId: {
              type: 'string',
              description: '实体 ID',
            },
          },
          required: ['entityId'],
        },
      },
      {
        name: 'collect',
        description: '收集指定资源',
        parameters: {
          type: 'object',
          properties: {
            entityId: {
              type: 'string',
              description: '资源实体 ID',
            },
          },
          required: ['entityId'],
        },
      },
      {
        name: 'wait',
        description: '等待指定时间步',
        parameters: {
          type: 'object',
          properties: {
            duration: {
              type: 'number',
              description: '等待的时间步数',
            },
          },
          required: ['duration'],
        },
      },
    ];
  }
}

