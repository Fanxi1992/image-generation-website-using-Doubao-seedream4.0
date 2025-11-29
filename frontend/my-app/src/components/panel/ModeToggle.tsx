import './panel.css'
import type { Mode } from '../../types'

interface Props {
  value: Mode
  onChange: (mode: Mode) => void
  maxImages: number
  onMaxImagesChange: (val: number) => void
}

export default function ModeToggle({ value, onChange, maxImages, onMaxImagesChange }: Props) {
  return (
    <div className="block">
      <div className="block-head">
        <div>
          <div className="label">Mode</div>
          <div className="muted">Single image or storyboard (multi-image)</div>
        </div>
      </div>
      <div className="segmented">
        <button
          className={value === 'single' ? 'seg-btn active' : 'seg-btn'}
          onClick={() => onChange('single')}
        >
          Single Image
        </button>
        <button
          className={value === 'storyboard' ? 'seg-btn active' : 'seg-btn'}
          onClick={() => onChange('storyboard')}
        >
          Storyboard
        </button>
      </div>
      {value === 'storyboard' && (
        <div className="slider-row">
          <div>
            <div className="label">Max images</div>
            <div className="muted">1 - 15 (reference + generated ≤ 15)</div>
          </div>
          <div className="slider-control">
            <input
              type="range"
              min={1}
              max={15}
              value={maxImages}
              onChange={(e) => onMaxImagesChange(Number(e.target.value))}
            />
            <div className="slider-value">{maxImages}</div>
          </div>
        </div>
      )}
    </div>
  )
}
