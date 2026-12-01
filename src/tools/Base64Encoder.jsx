
import { useState } from 'react'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

function Base64Encoder() {
  const [text, setText] = useState('')
  const [result, setResult] = useState('')
  const [message, setMessage] = useState('')
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Base64 Encoder')
  )

  const encodeText = () => {
    if (!text) return

    const currentUsage = getUsageStatus('Base64 Encoder')
    setUsage(currentUsage)

    if (!currentUsage.allowed) {
      setResult('')
      setMessage(
        'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
      )
      return
    }

    try {
      const bytes = new TextEncoder().encode(text)
      const binary = Array.from(bytes, byte =>
        String.fromCharCode(byte)
      ).join('')

      const encoded = btoa(binary)

      const recorded = recordToolUsage('Base64 Encoder')

      if (!recorded) {
        setUsage(getUsageStatus('Base64 Encoder'))
        setResult('')
        setMessage('Daily usage limit reached. Please try again tomorrow.')
        return
      }

      setResult(encoded)
      setUsage(getUsageStatus('Base64 Encoder'))
      setMessage('Text encoded successfully!')
    } catch {
      setResult('')
      setMessage('Unable to encode text.')
    }
  }

  const copyResult = async () => {
    if (!result) return

    try {
      await navigator.clipboard.writeText(result)
      setMessage('Result copied successfully!')
    } catch {
      setMessage('Unable to copy result.')
    }
  }

  const clearText = () => {
    setText('')
    setResult('')
    setMessage('')
    setUsage(getUsageStatus('Base64 Encoder'))
  }

  return (
    <div className="word-counter">
      <h2>Base64 Encoder</h2>
      <p>Convert your text into Base64 encoded format instantly.</p>

      <p style={{
        color: '#6841ca',
        fontSize: '13px',
        fontWeight: '600',
        margin: '15px 0'
      }}>
        Today's remaining uses: {usage.totalRemaining} / 10 total
        {' | '}
        {usage.toolRemaining} / 3 for Base64 Encoder
      </p>

      <textarea
        value={text}
        onChange={event => {
          setText(event.target.value)
          setMessage('')
          setResult('')
        }}
        placeholder="Enter your text here..."
        rows={7}
      />

      <div className="word-counter-actions">
        <button onClick={encodeText} disabled={!text}>
          Encode Text
        </button>

        <button onClick={copyResult} disabled={!result}>
          Copy Result
        </button>

        <button
          onClick={clearText}
          disabled={!text && !result && !message}
        >
          Clear Text
        </button>
      </div>

      {message && (
        <p style={{
          marginTop: '18px',
          color: message.includes('successfully') ? '#16834a' : '#d14343',
          fontWeight: '600'
        }}>
          {message}
        </p>
      )}

      {result && (
        <div style={{ marginTop: '24px' }}>
          <h3 style={{ color: '#24164f', marginBottom: '12px' }}>
            Encoded Result
          </h3>

          <textarea
            value={result}
            readOnly
            rows={5}
          />
        </div>
      )}
    </div>
  )
}

export default Base64Encoder
