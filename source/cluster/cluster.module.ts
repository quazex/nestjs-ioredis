import { DynamicModule, OnApplicationShutdown } from '@nestjs/common'
import { Cluster } from 'ioredis'
import { InjectRedisCluster } from './cluster.decorators'
import { RedisClusterAsyncConfig } from './cluster.interfaces'
import { RedisClusterProviders } from './cluster.providers'
import { RedisClusterConfig } from './cluster.types'

export class RedisClusterModule implements OnApplicationShutdown {
  constructor(@InjectRedisCluster() private readonly cluster: Cluster) {}

  public async onApplicationShutdown(): Promise<void> {
    await this.cluster.quit()
  }

  public static forRoot(options: RedisClusterConfig): DynamicModule {
    const optionsProvider = RedisClusterProviders.getConfig(options)
    const clusterProvider = RedisClusterProviders.getCluster()

    const dynamicModule: DynamicModule = {
      module: RedisClusterModule,
      global: true,
      providers: [
        optionsProvider,
        clusterProvider,
      ],
      exports: [
        clusterProvider,
      ],
    }
    return dynamicModule
  }


  public static forRootAsync(asyncOptions: RedisClusterAsyncConfig): DynamicModule {
    const optionsProvider = RedisClusterProviders.getAsyncConfig(asyncOptions)
    const clusterProvider = RedisClusterProviders.getCluster()

    const dynamicModule: DynamicModule = {
      module: RedisClusterModule,
      global: true,
      imports: asyncOptions.imports,
      providers: [
        optionsProvider,
        clusterProvider,
      ],
      exports: [
        clusterProvider,
      ],
    }

    return dynamicModule
  }
}
