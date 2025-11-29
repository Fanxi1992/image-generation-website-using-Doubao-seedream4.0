import './AppShell.css'
import '../panel/panel.css'
import ModeToggle from '../panel/ModeToggle'
import PromptInput from '../panel/PromptInput'
import ImageUploader from '../panel/ImageUploader'
import SizePresetGrid from '../panel/SizePresetGrid'
import OptionsBar from '../panel/OptionsBar'
import { useMemo, useState } from 'react'
import type { Mode, SizePreset, SeedreamImage, SeedreamRequestPayload } from '../../types'
import { generateSeedream } from '../../api/seedream'

const links = [
  { label: '文档', href: '#' },
  { label: '接口状态', href: '#' },
  { label: '主题', href: '#' },
]

function AppShell() {
  const [mode, setMode] = useState<Mode>('single')
  const [prompt, setPrompt] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [size, setSize] = useState<SizePreset>('2048x2048')
  const [maxImages, setMaxImages] = useState(4)
  const [optimizeMode, setOptimizeMode] = useState<'standard' | 'fast'>('standard')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState<SeedreamImage[]>([])

  const maxTotalError = useMemo(() => {
    const total = images.length + (mode === 'storyboard' ? maxImages : 1)
    if (mode === 'storyboard' && total > 15) {
      return '参考图数量 + 生成张数需 ≤ 15'
    }
    return ''
  }, [images.length, maxImages, mode])

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('提示词不能为空')
      return
    }
    if (maxTotalError) {
      setError(maxTotalError)
      return
    }
    setError('')
    setLoading(true)

    const payload: SeedreamRequestPayload = {
      prompt: prompt.trim(),
      images: images.length > 0 ? images : undefined,
      size,
      sequential_image_generation: mode === 'storyboard' ? 'auto' : 'disabled',
      max_images: mode === 'storyboard' ? maxImages : undefined,
      optimize_prompt_mode: optimizeMode,
    }

    console.log('[seedream] request payload meta', {
      promptLength: payload.prompt.length,
      imagesCount: payload.images?.length || 0,
      size: payload.size,
      mode: payload.sequential_image_generation,
      maxImages: payload.max_images,
      optimize: payload.optimize_prompt_mode,
    })

    try {
      const res = await generateSeedream(payload)
      console.log('[seedream] response', res)
      setResults(res.data || [])
    } catch (err) {
      const msg = err instanceof Error ? err.message : '生成失败，请稍后重试'
      console.error('[seedream] error', err)
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const firstImage = results[0]

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark">SD</div>
          <div>
          <div className="brand-name">Seedream Studio</div>
          <div className="brand-sub">文生图 / 图生图 · 组图生成</div>
          </div>
        </div>
        <nav className="nav">
          {links.map((link) => (
            <a key={link.label} href={link.href} className="nav-link">
              {link.label}
            </a>
          ))}
          <div className="badge">beta</div>
        </nav>
      </header>

      <main className="app-main">
        <section className="panel">
          <div className="panel-title">控制面板</div>
          <p className="panel-desc">
            配置提示词、上传参考图（自动转 data:image/jpeg/png），选择尺寸，单图或组图模式。
          </p>
          <ModeToggle value={mode} onChange={setMode} maxImages={maxImages} onMaxImagesChange={setMaxImages} />
          <PromptInput value={prompt} onChange={setPrompt} />
          <ImageUploader images={images} onChange={setImages} error={maxTotalError} />
          <SizePresetGrid value={size} onChange={setSize} />
          <OptionsBar optimizeMode={optimizeMode} onOptimizeChange={setOptimizeMode} />
          {error && <div className="error" style={{ marginTop: 6 }}>{error}</div>}
          <button className="cta" disabled={!prompt || !!maxTotalError || loading} onClick={handleGenerate}>
            {loading ? '生成中...' : '生成'}
          </button>
        </section>

        <section className="canvas">
          <div className="canvas-top">
            <div>
              <div className="eyebrow">最新输出</div>
              <h1 className="hero-title">预览你的 Seedream 生成结果</h1>
              <p className="hero-sub">
                高品质输出，精选比例预设，水印关闭，返回 URL 便于下载展示。
              </p>
            </div>
            <div className="pill">模型：doubao-seedream-4-0-250828</div>
          </div>
          <div className="preview-card">
            {firstImage ? (
              <img src={firstImage.url} alt="preview" className="preview-img" />
            ) : (
              <div className="preview-blank">生成图预览区</div>
            )}
          </div>
          {results.length === 0 ? (
            <div className="grid-placeholder">生成完成后，图像列表会显示在这里。</div>
          ) : (
            <div className="grid-list">
              {results.map((img, idx) => (
                <div className="grid-card" key={idx}>
                  <div className="grid-img-wrap">
                    <img src={img.url} alt={`seedream-${idx}`} />
                  </div>
                  <div className="grid-meta">
                    <div className="grid-meta-line">
                      <span>尺寸</span>
                      <span>{img.size || '未知'}</span>
                    </div>
                    <div className="grid-actions">
                      <button onClick={() => window.open(img.url, '_blank')}>打开</button>
                      <button
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(img.url)
                          } catch {
                            // ignore
                          }
                        }}
                      >
                        复制链接
                      </button>
                      <a href={img.url} download target="_blank" rel="noreferrer">
                        下载
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default AppShell
