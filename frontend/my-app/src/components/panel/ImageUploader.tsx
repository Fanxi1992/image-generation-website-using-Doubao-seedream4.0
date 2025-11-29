import { useRef } from 'react'
import './panel.css'

interface Props {
  images: string[]
  onChange: (imgs: string[]) => void
  error?: string
}

export default function ImageUploader({ images, onChange, error }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const fileArray = Array.from(files)
    const oversize = fileArray.find((f) => f.size > 10 * 1024 * 1024)
    if (oversize) {
      alert('单张图片不超过10MB')
      return
    }
    const readPromises = fileArray.map((file) => {
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          const result = reader.result as string
          // force jpeg prefix when jpg/jpeg; keep png
          const isPng = file.type === 'image/png'
          const base64 = result.split(',')[1]
          const prefix = isPng ? 'data:image/png;base64,' : 'data:image/jpeg;base64,'
          resolve(prefix + base64)
        }
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
    })
    const encoded = await Promise.all(readPromises)
    const next = [...images, ...encoded].slice(0, 10)
    onChange(next)
  }

  const removeAt = (idx: number) => {
    const next = images.filter((_, i) => i !== idx)
    onChange(next)
  }

  return (
    <div className="block">
      <div className="block-head">
        <div>
          <div className="label">参考图（最多10张，可空）</div>
          <div className="muted">jpg/png，自动转 data:image/jpeg 或 png，合计 ≤10 张</div>
        </div>
        <div className="pill-link" onClick={() => inputRef.current?.click()}>
          上传
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="uploader" onClick={() => inputRef.current?.click()}>
        <span>拖拽或点击上传</span>
        <span className="muted tiny">支持多选，超过10张将截断</span>
      </div>
      {error && <div className="error">{error}</div>}
      {images.length > 0 && (
        <div className="thumb-list">
          {images.map((img, idx) => (
            <div className="thumb" key={idx}>
              <img src={img} alt={`ref-${idx}`} />
              <button className="thumb-remove" onClick={() => removeAt(idx)}>
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
