import './panel.css'
import type { SizePreset } from '../../types'

const presets: { value: SizePreset; label: string; ratio: string }[] = [
  { value: '2048x2048', label: '2048 x 2048', ratio: '1:1' },
  { value: '2304x1728', label: '2304 x 1728', ratio: '4:3' },
  { value: '1728x2304', label: '1728 x 2304', ratio: '3:4' },
  { value: '2560x1440', label: '2560 x 1440', ratio: '16:9' },
  { value: '1440x2560', label: '1440 x 2560', ratio: '9:16' },
  { value: '2496x1664', label: '2496 x 1664', ratio: '3:2' },
  { value: '1664x2496', label: '1664 x 2496', ratio: '2:3' },
  { value: '3024x1296', label: '3024 x 1296', ratio: '21:9' },
]

interface Props {
  value: SizePreset
  onChange: (val: SizePreset) => void
}

export default function SizePresetGrid({ value, onChange }: Props) {
  return (
    <div className="block">
      <div className="block-head">
        <div>
          <div className="label">尺寸预设</div>
          <div className="muted">推荐分辨率，匹配后端固定枚举</div>
        </div>
      </div>
      <div className="preset-grid">
        {presets.map((preset) => (
          <button
            key={preset.value}
            className={value === preset.value ? 'preset active' : 'preset'}
            onClick={() => onChange(preset.value)}
          >
            <div className="preset-label">{preset.label}</div>
            <div className="preset-sub">{preset.ratio}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
