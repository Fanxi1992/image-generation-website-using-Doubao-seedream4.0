import './panel.css'

interface Props {
  value: string
  onChange: (val: string) => void
}

export default function PromptInput({ value, onChange }: Props) {
  const maxChars = 600
  return (
    <div className="block">
      <div className="block-head">
        <div>
          <div className="label">Prompt</div>
          <div className="muted">描述你想要的画面，支持中文/英文</div>
        </div>
      </div>
      <textarea
        className="prompt"
        placeholder="示例：生成一张中国农民工在工地辛苦打拼的图片…"
        value={value}
        maxLength={maxChars}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="muted tiny">{value.length}/{maxChars}</div>
    </div>
  )
}
