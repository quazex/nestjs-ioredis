import { RedisContainer, StartedRedisContainer } from '@testcontainers/redis'

export class TestingContainers {
  #setupLogger = console

  #redisContainer: RedisContainer
  #redisStarted: StartedRedisContainer

  constructor() {
    // Порт хоста выбирает testcontainers, адрес подключения — из getConnectionUrl()
    this.#redisContainer = new RedisContainer('redis:7.2.1')
      .withReuse()
  }

  public async startRedis(): Promise<void> {
    this.#setupLogger.info('🚀 Starting Redis test container...')
    this.#redisStarted = await this.#redisContainer.start()
    this.#setupLogger.info('✅ Redis container started')
  }

  public get redisURL(): string {
    return this.#redisStarted.getConnectionUrl()
  }

  public async stopRedis(): Promise<void> {
    await this.#redisStarted?.stop()
    this.#setupLogger.info('✅ Redis container stopped successfully')
  }
}
