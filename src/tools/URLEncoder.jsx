
import { useState } from 'react'

function URLEncoder() {
  const [text, setText] = useState('')
  const [result, setResult] = useState('')
  const [message, setMessage] = useState('')

  const encodeURL = () => {
    if (!text) return

    try {
      setResult(encodeURIComponent(text))
      setMessage('URL encoded successfully!')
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
  }

  return (
    <div className="word-counter">
      <h2>URL Encoder</h2>
      <p>Encode text, URLs and special characters into URL-safe format.</p>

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
        <button onClick={encodeURL} disabled={!text}>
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
