import type { SeedreamRequestPayload, SeedreamResponse } from '../types'

export async function generateSeedream(payload: SeedreamRequestPayload): Promise<SeedreamResponse> {
  const res = await fetch('/api/v1/seedream/generate', {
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
