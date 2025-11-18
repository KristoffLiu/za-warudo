/**
 * LLM 提供商工厂
 */

import type { LLMProvider, LLMProviderConfig } from '../LLMProvider';
import { OpenAIProvider } from './OpenAIProvider';
import { AnthropicProvider } from './AnthropicProvider';

export type ProviderType = 'openai' | 'anthropic';

/**
 * 创建 LLM 提供商实例
 */
export function createLLMProvider(
  type: ProviderType,
  config: LLMProviderConfig
): LLMProvider {
  switch (type) {
    case 'openai':
      return new OpenAIProvider(config);
    case 'anthropic':
      return new AnthropicProvider(config);
    default:
      throw new Error(`Unsupported provider type: ${type}`);
  }
}

export { OpenAIProvider } from './OpenAIProvider';
export { AnthropicProvider } from './AnthropicProvider';

