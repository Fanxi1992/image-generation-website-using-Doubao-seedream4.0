import './panel.css'

interface Props {
  optimizeMode: 'standard' | 'fast'
  onOptimizeChange: (val: 'standard' | 'fast') => void
}

export default function OptionsBar({ optimizeMode, onOptimizeChange }: Props) {
  return (
    <div className="block">
      <div className="block-head">
        <div>
          <div className="label">生成选项</div>
          <div className="muted">提示词优化模式；水印固定关闭</div>
        </div>
      </div>
      <div className="segmented">
        <button
          className={optimizeMode === 'standard' ? 'seg-btn active' : 'seg-btn'}
          onClick={() => onOptimizeChange('standard')}
        >
          Standard
        </button>
        <button
          className={optimizeMode === 'fast' ? 'seg-btn active' : 'seg-btn'}
          onClick={() => onOptimizeChange('fast')}
        >
          Fast
        </button>
      </div>
      <div className="muted tiny">Watermark: off (fixed)</div>
    </div>
  )
}
