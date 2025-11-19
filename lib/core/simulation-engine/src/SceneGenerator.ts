/**
 * 随机场景生成器
 */

import type {
  SceneConfig,
  Entity,
  EntityConfig,
  WorldState,
  Position,
} from '@za-warudo/shared';

/**
 * 场景生成器
 */
export class SceneGenerator {
  private seed: number;

  constructor(seed?: number) {
    this.seed = seed ?? Date.now();
  }

  /**
   * 生成场景
   */
  generateScene(config: SceneConfig): WorldState {
    const entities: Entity[] = [];

    // 生成实体
    for (const entityConfig of config.entities) {
      const count = this.getCount(entityConfig.count);
      for (let i = 0; i < count; i++) {
        const entity = this.generateEntity(entityConfig, i);
        entities.push(entity);
      }
    }

    return {
      step: 0,
      timestamp: Date.now(),
      worldSize: config.worldSize,
      agents: {},
      entities,
      globalState: {},
    };
  }

  /**
   * 生成单个实体
   */
  private generateEntity(
    config: EntityConfig,
    index: number
  ): Entity {
    const position = this.generatePosition(config.positionRange, config.type);

    return {
      id: `${config.type}-${index}-${this.seed}`,
      type: config.type,
      position,
      properties: { ...config.properties },
      consumed: false,
    };
  }

  /**
   * 生成位置
   */
  private generatePosition(
    range?: EntityConfig['positionRange'],
    type?: string
  ): Position {
    if (range) {
      return {
        x: this.random(range.x[0], range.x[1]),
        y: this.random(range.y[0], range.y[1]),
        z: range.z ? this.random(range.z[0], range.z[1]) : undefined,
      };
    }

    // 默认随机位置
    return {
      x: this.random(0, 100),
      y: this.random(0, 100),
    };
  }

  /**
   * 获取数量
   */
  private getCount(count: number | { min: number; max: number }): number {
    if (typeof count === 'number') {
      return count;
    }
    return this.random(count.min, count.max);
  }

  /**
   * 随机数生成器（基于种子）
   */
  private random(min: number, max: number): number {
    // 简单的线性同余生成器
    this.seed = (this.seed * 9301 + 49297) % 233280;
    const rnd = this.seed / 233280;
    return Math.floor(min + rnd * (max - min + 1));
  }

  /**
   * 设置随机种子
   */
  setSeed(seed: number): void {
    this.seed = seed;
  }
}


