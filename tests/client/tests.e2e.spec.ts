import { faker } from '@faker-js/faker'
import { describe, expect } from 'vitest'
import { test, TTestingDocument } from '../testing'

describe('Redis Standalone > E2E', () => {
  test('Check connection', async({ redis }) => {
    const isHealth = await redis.service.ping()
    expect(isHealth).toBe(true)
  })

  test('Check write/read operations', async({ redis }) => {
    const document: TTestingDocument = {
      id: faker.string.uuid(),
      name: faker.person.firstName(),
      updated_at: new Date(),
    }

    await redis.service.write(document)
    const reply = await redis.service.read(document.id)

    expect(reply).toBeDefined()
    expect(reply?.name).toBe(document.name)
  })
})
