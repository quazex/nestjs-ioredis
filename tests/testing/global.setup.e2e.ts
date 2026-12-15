import { TestingContainers } from './global.containers'

const testingContainers = new TestingContainers()

export async function setup(): Promise<void> {
  await testingContainers.startRedis()

  // Env прогона: выставляется до запуска воркеров, воркеры его наследуют
  process.env.REDIS_URL = testingContainers.redisURL
}

export async function teardown(): Promise<void> {
  await testingContainers.stopRedis()
}
