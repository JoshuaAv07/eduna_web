export type GenderFlag = 'female' | 'male' | 'other'

export type FeatureFlags = {
  allowedSitterGenders: GenderFlag[]
}

export const DEFAULT_FLAGS: FeatureFlags = {
  allowedSitterGenders: ['female'],
}
