export type Mode = 'single' | 'storyboard'

export type SizePreset =
  | '2048x2048'
  | '2304x1728'
  | '1728x2304'
  | '2560x1440'
  | '1440x2560'
  | '2496x1664'
  | '1664x2496'
  | '3024x1296'

export interface SeedreamRequestPayload {
  prompt: string
  images?: string[]
  size: SizePreset
  sequential_image_generation: 'disabled' | 'auto'
  max_images?: number
  optimize_prompt_mode: 'standard' | 'fast'
}

export interface SeedreamImage {
  url: string
  size?: string | null
}

export interface SeedreamResponse {
  data: SeedreamImage[]
}
