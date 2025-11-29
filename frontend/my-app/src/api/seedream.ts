import type { SeedreamRequestPayload, SeedreamResponse } from '../types'

const API_BASE = import.meta.env.VITE_API_BASE || ''

export async function generateSeedream(payload: SeedreamRequestPayload): Promise<SeedreamResponse> {
  console.log('[seedream] fetch start', {
    promptLength: payload.prompt.length,
    imagesCount: payload.images?.length || 0,
    size: payload.size,
    mode: payload.sequential_image_generation,
    maxImages: payload.max_images,
    optimize: payload.optimize_prompt_mode,
  })
  const res = await fetch(`${API_BASE}/api/v1/seedream/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || '生成失败')
  }

  return (await res.json()) as SeedreamResponse
}
