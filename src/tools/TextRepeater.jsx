
import { useState } from 'react'

function TextRepeater() {
  const [text, setText] = useState('')
  const [count, setCount] = useState(2)
  const [result, setResult] = useState('')

  const repeatText = () => {
    if (!text.trim()) {
      alert('Please enter some text.')
      return
    }

    const repeatCount = Math.min(1000, Math.max(1, Number(count) || 1))
    setResult(Array(repeatCount).fill(text).join('\n'))
  }

  const copyResult = async () => {
    if (!result) return

    try {
      await navigator.clipboard.writeText(result)
      alert('Result copied successfully!')
    } catch {
      alert('Unable to copy result.')
    }
  }

  const clearText = () => {
    setText('')
    setCount(2)
    setResult('')
  }

  return (
    <div className="word-counter">
      <h2>Text Repeater</h2>
      <p>Repeat your text as many times as you need.</p>

      <textarea
        value={text}
        onChange={event => setText(event.target.value)}
        placeholder="Enter your text here..."
        rows={6}
      />

      <div style={{ marginTop: '18px' }}>
        <label
          htmlFor="repeat-count"
          style={{
            display: 'block',
            marginBottom: '8px',
            color: '#25213b',
            fontWeight: '600'
          }}
        >
          Repeat Count
        </label>

        <input
          id="repeat-count"
          type="number"
          min="1"
          max="1000"
          value={count}
          onChange={event => setCount(event.target.value)}
          style={{
            width: '100%',
            maxWidth: '220px',
            padding: '12px',
            border: '1px solid #ded9ef',
            borderRadius: '9px',
            fontSize: '16px'
          }}
        />
      </div>

      <div className="word-counter-actions">
        <button onClick={repeatText} disabled={!text.trim()}>
          Repeat Text
        </button>

        <button onClick={copyResult} disabled={!result}>
          Copy Result
        </button>

        <button onClick={clearText} disabled={!text && !result}>
          Clear Text
        </button>
      </div>

      {result && (
        <div style={{ marginTop: '24px' }}>
          <h3 style={{ color: '#24164f', marginBottom: '12px' }}>
            Repeated Result
          </h3>

          <textarea
            value={result}
            readOnly
            rows={8}
          />
        </div>
      )}
    </div>
  )
}

export default TextRepeater
