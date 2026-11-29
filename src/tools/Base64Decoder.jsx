
import { useState } from 'react'

function Base64Decoder() {
  const [text, setText] = useState('')
  const [result, setResult] = useState('')
  const [message, setMessage] = useState('')

  const decodeText = () => {
    if (!text.trim()) return

    try {
      const binary = atob(text.trim())
      const bytes = Uint8Array.from(binary, char =>
        char.charCodeAt(0)
      )

      const decoded = new TextDecoder('utf-8', {
        fatal: true
      }).decode(bytes)

      setResult(decoded)
      setMessage('Text decoded successfully!')
    } catch {
      setResult('')
      setMessage('Invalid Base64 text. Please check your input.')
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
      <h2>Base64 Decoder</h2>
      <p>Convert Base64 encoded text into readable text instantly.</p>

      <textarea
        value={text}
        onChange={event => {
          setText(event.target.value)
          setMessage('')
          setResult('')
        }}
        placeholder="Enter Base64 text here..."
        rows={7}
      />

      <div className="word-counter-actions">
        <button onClick={decodeText} disabled={!text.trim()}>
          Decode Text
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
            Decoded Result
          </h3>

          <textarea value={result} readOnly rows={5} />
        </div>
      )}
    </div>
  )
}

export default Base64Decoder
