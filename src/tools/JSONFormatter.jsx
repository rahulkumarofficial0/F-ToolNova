
import { useState } from 'react'

function JSONFormatter() {
  const [text, setText] = useState('')
  const [result, setResult] = useState('')
  const [message, setMessage] = useState('')

  const formatJSON = () => {
    try {
      const parsed = JSON.parse(text)
      setResult(JSON.stringify(parsed, null, 2))
      setMessage('Valid JSON — formatted successfully!')
    } catch {
      setResult('')
      setMessage('Invalid JSON. Please check your input.')
    }
  }

  const minifyJSON = () => {
    try {
      const parsed = JSON.parse(text)
      setResult(JSON.stringify(parsed))
      setMessage('Valid JSON — minified successfully!')
    } catch {
      setResult('')
      setMessage('Invalid JSON. Please check your input.')
    }
  }

  const validateJSON = () => {
    try {
      JSON.parse(text)
      setMessage('Valid JSON! Your JSON structure is correct.')
    } catch {
      setMessage('Invalid JSON. Please check your input.')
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
      <h2>JSON Formatter</h2>
      <p>Format, minify and validate your JSON data easily.</p>

      <textarea
        value={text}
        onChange={event => {
          setText(event.target.value)
          setMessage('')
        }}
        placeholder='Paste your JSON here... Example: {"name":"ToolNova","active":true}'
        rows={8}
      />

      <div className="word-counter-actions" style={{ flexWrap: 'wrap' }}>
        <button onClick={formatJSON} disabled={!text.trim()}>
          Format JSON
        </button>

        <button onClick={minifyJSON} disabled={!text.trim()}>
          Minify JSON
        </button>

        <button onClick={validateJSON} disabled={!text.trim()}>
          Validate JSON
        </button>

        <button onClick={copyResult} disabled={!result}>
          Copy Result
        </button>

        <button onClick={clearText} disabled={!text && !result && !message}>
          Clear
        </button>
      </div>

      {message && (
        <p style={{
          marginTop: '18px',
          color: message.startsWith('Valid') || message.includes('successfully') || message.includes('copied')
            ? '#16834a'
            : '#d14343',
          fontWeight: '600'
        }}>
          {message}
        </p>
      )}

      {result && (
        <div style={{ marginTop: '24px' }}>
          <h3 style={{ color: '#24164f', marginBottom: '12px' }}>
            Result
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

export default JSONFormatter
