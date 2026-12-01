
import { useState } from 'react'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

function URLEncoder() {
  const [text, setText] = useState('')
  const [result, setResult] = useState('')
  const [message, setMessage] = useState('')
  const [usage, setUsage] = useState(() =>
    getUsageStatus('URL Encoder')
  )

  const encodeURL = () => {
    if (!text.trim()) {
      setResult('')
      setMessage('Please enter text or a URL first.')
      return
    }

    const currentUsage = getUsageStatus('URL Encoder')
    setUsage(currentUsage)

    if (!currentUsage.allowed) {
      setResult('')
      setMessage('Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.')
      return
    }

    try {
      const encoded = encodeURIComponent(text)

      const recorded = recordToolUsage('URL Encoder')

      if (!recorded) {
        setUsage(getUsageStatus('URL Encoder'))
        setResult('')
        setMessage('Daily usage limit reached. Please try again tomorrow.')
        return
      }

      setResult(encoded)
      setMessage('URL encoded successfully!')
      setUsage(getUsageStatus('URL Encoder'))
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
    setUsage(getUsageStatus('URL Encoder'))
  }

  return (
    <div className="word-counter">
      <h2>URL Encoder</h2>
      <p>Encode text, URLs and special characters into URL-safe format.</p>

      <p style={{
        margin: '12px 0 18px',
        color: '#6841ca',
        fontSize: '13px',
        fontWeight: '600'
      }}>
        Today's remaining uses: {usage.totalRemaining} / 10 total
        {' | '}
        {usage.toolRemaining} / 3 for URL Encoder
      </p>

      <textarea
        value={text}
        onChange={event => {
          setText(event.target.value)
          setMessage('')
          setResult('')
        }}
        placeholder="Enter your text or URL here..."
        rows={7}
      />

      <div className="word-counter-actions">
        <button onClick={encodeURL} disabled={!text.trim()}>
          Encode URL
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

export default URLEncoder
