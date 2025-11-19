/**
 * 轨迹 API 路由
 */

import { Router } from 'express';
import { TrajectoryGenerator } from '../services/TrajectoryGenerator';
import type { TrajectoryGenerationConfig } from '@za-warudo/shared';

const router = Router();
const trajectoryGenerator = new TrajectoryGenerator();

// 内存存储（实际应用中应使用数据库）
const trajectoryStore = new Map<string, import('@za-warudo/shared').Trajectory>();

/**
 * POST /api/trajectory/generate
 * 生成新轨迹
 */
router.post('/generate', async (req, res) => {
  try {
    const config = req.body as TrajectoryGenerationConfig;

    // 验证配置
    if (!config.sceneConfig || !config.agentConfigs || !config.llmConfig || !config.memechoConfig) {
      return res.status(400).json({
        error: 'Invalid configuration',
        message: 'Missing required fields: sceneConfig, agentConfigs, llmConfig, memechoConfig',
      });
    }

    // 生成轨迹
    const trajectory = await trajectoryGenerator.generateTrajectory(config);

    // 存储轨迹
    trajectoryStore.set(trajectory.id, trajectory);

    res.json({
      success: true,
      trajectory,
    });
  } catch (error: any) {
    console.error('Error generating trajectory:', error);
    res.status(500).json({
      error: 'Failed to generate trajectory',
      message: error.message,
    });
  }
});

/**
 * GET /api/trajectory/:id
 * 获取轨迹数据
 */
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const trajectory = trajectoryStore.get(id);

  if (!trajectory) {
    return res.status(404).json({
      error: 'Trajectory not found',
      id,
    });
  }

  res.json({
    success: true,
    trajectory,
  });
});

/**
 * GET /api/trajectory
 * 列出所有轨迹
 */
router.get('/', (req, res) => {
  const trajectories = Array.from(trajectoryStore.values()).map((t) => ({
    id: t.id,
    sceneName: t.metadata.sceneName,
    createdAt: t.createdAt,
    totalSteps: t.totalSteps,
    agentIds: t.metadata.agentIds,
  }));

  res.json({
    success: true,
    trajectories,
  });
});

export default router;


