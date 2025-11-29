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

type LinkKey = 'docs' | 'status' | 'theme'

const links: { label: string; key: LinkKey }[] = [
  { label: '文档', key: 'docs' },
  { label: '主题', key: 'theme' },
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

  const [showDocs, setShowDocs] = useState(false)
  const [showStatus, setShowStatus] = useState(false)
  const [showTheme, setShowTheme] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [health, setHealth] = useState<{ ok: boolean; message: string }>({ ok: true, message: '未检测' })

  const maxTotalError = useMemo(() => {
    const total = images.length + (mode === 'storyboard' ? maxImages : 1)
    if (mode === 'storyboard' && total > 15) {
      return '参考图数量 + 生成张数需 ≤ 15'
    }
    return ''
  }, [images.length, maxImages, mode])

  const checkHealth = async () => {
    try {
      const res = await fetch('/health')
      if (!res.ok) throw new Error('健康检查失败')
      const data = await res.json()
      setHealth({ ok: true, message: data.status || 'ok' })
    } catch (err) {
      const msg = err instanceof Error ? err.message : '连接失败'
      setHealth({ ok: false, message: msg })
    }
  }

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
            <div className="brand-name">Seedream4.0 Studio</div>
            <div className="brand-sub">文生图 / 图生图 · 组图生成</div>
          </div>
        </div>
        <nav className="nav">
          {links.map((link) => (
            <button
              key={link.key}
              className="nav-link"
              onClick={() => {
                if (link.key === 'docs') setShowDocs(true)
                if (link.key === 'status') {
                  setShowStatus((s) => !s)
                  checkHealth()
                }
                if (link.key === 'theme') setShowTheme((s) => !s)
              }}
            >
              {link.label}
            </button>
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
          {error && (
            <div className="error" style={{ marginTop: 6 }}>
              {error}
            </div>
          )}
          <button className="cta" disabled={!prompt || !!maxTotalError || loading} onClick={handleGenerate}>
            {loading ? '生成中...' : '生成'}
          </button>
        </section>

        <section className="canvas">
          <div className="canvas-top">
            <div>
              <div className="eyebrow">最新输出</div>
              <h1 className="hero-title">预览你的 Seedream4.0 生成结果</h1>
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

      {showDocs && (
        <div className="drawer-backdrop" onClick={() => setShowDocs(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div>
                <div className="label">文档</div>
                <div className="muted tiny">快速了解参数与调用方式</div>
              </div>
              <button className="close-btn" onClick={() => setShowDocs(false)}>
                ×
              </button>
            </div>
            <div className="drawer-body">
              <div className="doc-card">
                <div className="doc-title">快速开始</div>
                <ol>
                  <li>填写提示词（必填）</li>
                  <li>可选上传 jpg/png 参考图，自动转 data:image/jpeg/png</li>
                  <li>选择尺寸预设与模式（单图/组图）</li>
                  <li>点击“生成”获取 URL 结果（水印默认关闭）</li>
                </ol>
              </div>
              <div className="doc-card">
                <div className="doc-title">模型与能力</div>
                <ul>
                  <li>模型：doubao-seedream-4-0-250828（文生图 / 图生图 / 组图）</li>
                  <li>支持文本、单图、多图输入；组图需 sequential_image_generation=auto</li>
                  <li>不支持：seed（无效）、guidance_scale（会报错）</li>
                </ul>
              </div>
              <div className="doc-card">
                <div className="doc-title">输入限制</div>
                <ul>
                  <li>格式：jpeg / png；大小 ≤10MB；像素 ≤6000×6000；宽高比约 1/3~3</li>
                  <li>参考图：最多 10 张；组图规则：参考图数量 + 生成张数 ≤ 15</li>
                  <li>data URI 格式：data:image/jpeg;base64,... 或 data:image/png;base64,...</li>
                </ul>
              </div>
              <div className="doc-card">
                <div className="doc-title">关键参数</div>
                <ul>
                  <li>模型：doubao-seedream-4-0-250828</li>
                  <li>尺寸：2048x2048 / 2304x1728 / 1728x2304 / 2560x1440 / 1440x2560 / 2496x1664 / 1664x2496 / 3024x1296</li>
                  <li>模式：单图（disabled）/ 组图（auto + max_images，需满足≤15 条件）</li>
                  <li>优化模式：standard / fast；watermark：固定 False；response_format：url（24h 有效）</li>
                </ul>
              </div>
              <div className="doc-card">
                <div className="doc-title">接口示例</div>
                <pre className="code">
{`POST /api/v1/seedream/generate
{
  "prompt": "...",
  "images": ["data:image/jpeg;base64,..."],
  "size": "2048x2048",
  "sequential_image_generation": "auto",
  "max_images": 4,
  "optimize_prompt_mode": "standard"
}`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {showStatus && (
        <div className="popover" onMouseLeave={() => setShowStatus(false)}>
          <div className="popover-row">
            <span>后端</span>
            <span className={health.ok ? 'status-ok' : 'status-bad'}>
              {health.ok ? '🟢 可用' : '🔴 不可用'} {health.message}
            </span>
          </div>
          <div className="popover-row">
            <span>模型</span>
            <span className={results.length > 0 ? 'status-ok' : 'status-muted'}>
              {results.length > 0 ? '🟢 最近生成成功' : 'ℹ️ 尚未生成'}
            </span>
          </div>
          <div className="popover-row">
            <span>代理</span>
            <span className="status-muted">前端 5173 → 后端 8000</span>
          </div>
          <button className="mini-btn" onClick={checkHealth}>
            重新检测
          </button>
        </div>
      )}

      {showTheme && (
        <div className="popover" onMouseLeave={() => setShowTheme(false)}>
          <div className="popover-row">
            <span>浅色</span>
            <button
              className="mini-btn"
              onClick={() => {
                setTheme('light')
                setShowTheme(false)
              }}
            >
              使用
            </button>
          </div>
          <div className="popover-row">
            <span>深色</span>
            <span className="status-muted">即将上线</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default AppShell
