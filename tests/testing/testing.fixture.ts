import { test as base } from 'vitest'
import { TestingRedisApplication } from './testing.application'
import type { TTestingFixtures } from './tests.types'

export const test = base.extend<{ $worker: TTestingFixtures }>({
  redis: [
    async ({}, use) => {
      const application = new TestingRedisApplication()
      await application.init()
      await use(application)
      await application.close()
    },
    {
      scope: 'worker',
    },
  ],
})
