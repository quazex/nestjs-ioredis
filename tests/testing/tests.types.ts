import type { TestingRedisApplication } from './testing.application'

export type TTestingDocument = Record<string, unknown> & {
  id: string
}

/**
 * Фикстуры на весь прогон: создаются по первому запросу на воркер и закрываются после всех файлов
 */
export interface TTestingFixtures {
  redis: TestingRedisApplication
}
