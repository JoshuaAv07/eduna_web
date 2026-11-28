import { config } from 'dotenv'

config({ path: '.env.local' })
config({ path: '.env' })

function required(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`Missing required environment variable ${name}`)
  return value
}

function optional(name: string): string | undefined {
  const value = process.env[name]?.trim()
  return value || undefined
}

export function mongoEnv() {
  return {
    user: required('MONGO_USER'),
    pass: required('MONGO_PASS'),
    host: optional('MONGO_HOST') ?? 'api-example.bx3ji.mongodb.net',
    db: optional('MONGO_DB') ?? 'eduna',
    collection: optional('MONGO_COLLECTION') ?? 'users',
  }
}

export function blobToken() {
  return optional('BLOB_READ_WRITE_TOKEN')
}

export function appPort() {
  return Number(optional('PORT') ?? 3000)
}

export function appHost() {
  return optional('HOST') ?? 'localhost'
}

export function mongoUri() {
  const { user, pass, host } = mongoEnv()
  return `mongodb+srv://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}/`
}
