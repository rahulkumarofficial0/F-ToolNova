
import { useState } from 'react'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

function LoremIpsumGenerator() {
  const [count, setCount] = useState(3)
  const [result, setResult] = useState('')
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Lorem Ipsum Generator')
  )

  const sampleText = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'

  const generateText = () => {
    const paragraphs = Math.min(50, Math.max(1, Number(count) || 1))

    const recorded = recordToolUsage('Lorem Ipsum Generator')

    if (!recorded) {
      alert(
        'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
      )
      setUsage(getUsageStatus('Lorem Ipsum Generator'))
      return
    }

    setResult(Array(paragraphs).fill(sampleText).join('\n\n'))
    setUsage(getUsageStatus('Lorem Ipsum Generator'))
  }

  const copyResult = async () => {
    if (!result) return

    try {
      await navigator.clipboard.writeText(result)
      alert('Text copied successfully!')
    } catch {
      alert('Unable to copy text.')
    }
  }

  const clearText = () => {
    setCount(3)
    setResult('')
  }

  return (
    <div className="word-counter">
      <h2>Lorem Ipsum Generator</h2>
      <p>Generate placeholder text for your designs and projects.</p>

      <p>
        Today's remaining uses: {usage.totalRemaining} / 10 total
        {' | '}
        {usage.toolRemaining} / 3 for this tool
      </p>

      <div style={{ marginTop: '18px' }}>
        <label
          htmlFor="paragraph-count"
          style={{
            display: 'block',
            marginBottom: '8px',
            color: '#25213b',
            fontWeight: '600'
          }}
        >
          Number of Paragraphs
        </label>

        <input
          id="paragraph-count"
          type="number"
          min="1"
          max="50"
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
        <button onClick={generateText}>
          Generate Text
        </button>

        <button onClick={copyResult} disabled={!result}>
          Copy Text
        </button>

        <button onClick={clearText} disabled={!result}>
          Clear Text
        </button>
      </div>

      {result && (
        <div style={{ marginTop: '24px' }}>
          <h3 style={{ color: '#24164f', marginBottom: '12px' }}>
            Generated Text
          </h3>

          <textarea
            value={result}
            readOnly
            rows={10}
          />
        </div>
      )}
    </div>
  )
}

export default LoremIpsumGenerator
