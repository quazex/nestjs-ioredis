import { Faker, faker } from '@faker-js/faker'
import { Injectable, Module, ValueProvider } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { afterEach, beforeEach, describe, expect, test, vi, type Mock } from 'vitest'
import { RedisClientProviders, RedisClientTokens } from '../../source/client'
import { RedisClientOptionsFactory } from '../../source/client/client.interfaces'
import { RedisClientModule } from '../../source/client/client.module'
import type { Redis, RedisOptions } from 'ioredis'

describe('RedisClient > Unit', () => {
  // Клиент подменяется шпионом, а не vi.mock('ioredis'): при isolate: false мок модуля протёк бы в другие файлы
  beforeEach(() => {
    vi.spyOn(RedisClientProviders, 'getClient').mockReturnValue({
      provide: RedisClientTokens.getConnection(),
      useFactory: () => ({
        quit: vi.fn(),
      }) as unknown as Redis,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('forRoot()', async() => {
    const host = faker.internet.domainName()
    const port = faker.internet.port()
    const password = faker.internet.password()
    const db = faker.number.int({ min: 0, max: 10 })

    const tBuilder = Test.createTestingModule({
      imports: [
        RedisClientModule.forRoot({
          uri: `redis://:${password}@${host}:${port}/${db}`,
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(RedisClientModule)
    expect(oModule).toBeDefined()

    await tFixture.close()
  })

  test('forRootAsync with useFactory()', async() => {
    const configToken = faker.word.adjective()
    const provider: ValueProvider<Faker> = {
      provide: configToken,
      useValue: faker,
    }

    @Module({
      providers: [provider],
      exports: [provider],
    })
    class ConfigModule {}

    const tBuilder = Test.createTestingModule({
      imports: [
        RedisClientModule.forRootAsync({
          imports: [ConfigModule],
          useFactory: (f: Faker) => ({
            host: f.internet.domainName(),
            port: f.internet.port(),
            password: f.internet.password(),
            db: f.number.int({ min: 0, max: 10 }),
          }),
          inject: [configToken],
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(RedisClientModule)
    expect(oModule).toBeInstanceOf(RedisClientModule)

    await tFixture.close()
  })

  test('forRootAsync with useExisting()', async() => {
    @Injectable()
    class RedisClientConfig implements RedisClientOptionsFactory {
      public createRedisClientOptions(): RedisOptions {
        return {
          host: faker.internet.domainName(),
          port: faker.internet.port(),
          password: faker.internet.password(),
          db: faker.number.int({ min: 0, max: 10 }),
        }
      }
    }

    @Module({
      providers: [RedisClientConfig],
      exports: [RedisClientConfig],
    })
    class ConfigModule {}

    const tBuilder = Test.createTestingModule({
      imports: [
        RedisClientModule.forRootAsync({
          imports: [ConfigModule],
          useExisting: RedisClientConfig,
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(RedisClientModule)
    expect(oModule).toBeInstanceOf(RedisClientModule)

    await tFixture.close()
  })

  test('Closes client after HTTP server on shutdown', async() => {
    const tBuilder = Test.createTestingModule({
      imports: [
        RedisClientModule.forRoot({
          host: faker.internet.domainName(),
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    // В dispose() Nest останавливает HTTP сервер и микросервисы
    const dispose = vi.spyOn(tFixture as unknown as { dispose: () => Promise<void> }, 'dispose')
    const client = tFixture.get<{ quit: Mock }>(RedisClientTokens.getConnection())

    await tFixture.close()

    expect(client.quit).toHaveBeenCalledOnce()
    expect(client.quit).toHaveBeenCalledAfter(dispose)
  })
})
