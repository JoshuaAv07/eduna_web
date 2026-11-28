import { createServerFn } from '@tanstack/react-start'
import { checkLiveMongo } from '@/server/db/health'

export const healthFn = createServerFn({ method: 'GET' }).handler(async () => {
  return checkLiveMongo()
})
