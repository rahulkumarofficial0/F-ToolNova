
import { useState } from 'react'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

function TextReverser() {
  const [text, setText] = useState('')
  const [result, setResult] = useState('')
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Text Reverser')
  )

  const reverseText = () => {
    if (!text.trim()) return

    const recorded = recordToolUsage('Text Reverser')

    if (!recorded) {
      alert(
        'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
      )
      setUsage(getUsageStatus('Text Reverser'))
      return
    }

    setResult(Array.from(text).reverse().join(''))
    setUsage(getUsageStatus('Text Reverser'))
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
    setResult('')
  }

  return (
    <div className="word-counter">
      <h2>Text Reverser</h2>
      <p>Reverse your text instantly, character by character.</p>

      <p>
        Today's remaining uses: {usage.totalRemaining} / 10 total
        {' | '}
        {usage.toolRemaining} / 3 for Text Reverser
      </p>

      <textarea
        value={text}
        onChange={event => setText(event.target.value)}
        placeholder="Enter your text here..."
        rows={6}
      />

      <div className="word-counter-actions">
        <button onClick={reverseText} disabled={!text.trim()}>
          Reverse Text
        </button>

        <button onClick={copyResult} disabled={!result}>
          Copy Result
        </button>

        <button onClick={clearText} disabled={!text && !result}>
          Clear Text
        </button>
      </div>

      {result !== '' && (
        <div style={{ marginTop: '24px' }}>
          <h3 style={{ color: '#24164f', marginBottom: '12px' }}>
            Reversed Result
          </h3>

          <textarea value={result} readOnly rows={6} />
        </div>
      )}
    </div>
  )
}

export default TextReverser
