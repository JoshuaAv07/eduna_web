export type GenderFlag = 'female' | 'male' | 'other'

export type FeatureFlags = {
  allowedSitterGenders: GenderFlag[]
  testerSitterEmails: string[]
}

export const DEFAULT_FLAGS: FeatureFlags = {
  allowedSitterGenders: ['female'],
  testerSitterEmails: ['070201alexis@gmail.com'],
}
