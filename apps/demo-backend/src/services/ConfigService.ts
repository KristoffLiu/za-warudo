/**
 * 场景配置管理服务
 */

import type { SceneConfig } from '@za-warudo/shared';
import fs from 'fs/promises';
import path from 'path';

/**
 * 配置服务
 */
export class ConfigService {
  private configDir: string;

  constructor(configDir: string = './configs') {
    this.configDir = configDir;
  }

  /**
   * 加载场景配置
   */
  async loadSceneConfig(configId: string): Promise<SceneConfig> {
    const configPath = path.join(this.configDir, `${configId}.json`);
    const content = await fs.readFile(configPath, 'utf-8');
    return JSON.parse(content) as SceneConfig;
  }

  /**
   * 保存场景配置
   */
  async saveSceneConfig(config: SceneConfig): Promise<void> {
    await fs.mkdir(this.configDir, { recursive: true });
    const configPath = path.join(this.configDir, `${config.name}.json`);
    await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8');
  }

  /**
   * 列出所有场景配置
   */
  async listSceneConfigs(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.configDir);
      return files
        .filter((file) => file.endsWith('.json'))
        .map((file) => file.replace('.json', ''));
    } catch (error) {
      return [];
    }
  }
}


