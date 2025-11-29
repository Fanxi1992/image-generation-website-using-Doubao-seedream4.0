import './AppShell.css'
import '../panel/panel.css'
import ModeToggle from '../panel/ModeToggle'
import PromptInput from '../panel/PromptInput'
import ImageUploader from '../panel/ImageUploader'
import SizePresetGrid from '../panel/SizePresetGrid'
import OptionsBar from '../panel/OptionsBar'
import { useMemo, useState } from 'react'
import type { Mode, SizePreset } from '../../types'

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

  const maxTotalError = useMemo(() => {
    const total = images.length + (mode === 'storyboard' ? maxImages : 1)
    if (mode === 'storyboard' && total > 15) {
      return '参考图数量 + 生成张数需 ≤ 15'
    }
    return ''
  }, [images.length, maxImages, mode])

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
          <button className="cta" disabled={!prompt || !!maxTotalError}>
            生成（下一步接入 API）
          </button>
        </section>

        <section className="canvas">
          <div className="canvas-top">
            <div>
              <div className="eyebrow">Latest Output</div>
              <h1 className="hero-title">Preview your Seedream generations</h1>
              <p className="hero-sub">
                High-fidelity outputs with curated aspect presets. Watermark off, URL responses ready for download.
              </p>
            </div>
            <div className="pill">Model: doubao-seedream-4-0-250828</div>
          </div>
          <div className="preview-card">
            <div className="preview-blank">Image preview area</div>
          </div>
          <div className="grid-placeholder">
            Gallery grid will appear here after generation.
          </div>
        </section>
      </main>
    </div>
  )
}

export default AppShell
