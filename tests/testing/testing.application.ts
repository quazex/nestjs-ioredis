import { Test, TestingModule } from '@nestjs/testing'
import { RedisClientModule } from '../../source/client/client.module'
import { TestingRedisClientService } from './testing.service'

/**
 * Тестовое приложение с модулем Redis: подключается к контейнеру из global setup
 */
export class TestingRedisApplication {
  #instance: TestingModule

  public async init(): Promise<void> {
    const tModule = Test.createTestingModule({
      imports: [
        RedisClientModule.forRoot({
          uri: process.env.REDIS_URL,
        }),
      ],
      providers: [
        TestingRedisClientService,
      ],
    })

    this.#instance = await tModule.compile()
    this.#instance.enableShutdownHooks()

    await this.#instance.init()
  }

  public get instance(): TestingModule {
    return this.#instance
  }

  public get service(): TestingRedisClientService {
    return this.#instance.get(TestingRedisClientService)
  }

  public async close(): Promise<void> {
    await this.#instance.close()
  }
}
