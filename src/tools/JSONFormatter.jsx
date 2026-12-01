
import { useState } from 'react'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

function JSONFormatter() {
  const [text, setText] = useState('')
  const [result, setResult] = useState('')
  const [message, setMessage] = useState('')
  const [usage, setUsage] = useState(() =>
    getUsageStatus('JSON Formatter')
  )

  const checkAndRecordUsage = () => {
    const currentUsage = getUsageStatus('JSON Formatter')
    setUsage(currentUsage)

    if (!currentUsage.allowed) {
      setMessage(
        'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
      )
      return false
    }

    const recorded = recordToolUsage('JSON Formatter')

    if (!recorded) {
      setUsage(getUsageStatus('JSON Formatter'))
      setMessage('Daily usage limit reached. Please try again tomorrow.')
      return false
    }

    setUsage(getUsageStatus('JSON Formatter'))
    return true
  }

  const formatJSON = () => {
    try {
      const parsed = JSON.parse(text)
      const formatted = JSON.stringify(parsed, null, 2)

      if (!checkAndRecordUsage()) return

      setResult(formatted)
      setMessage('Valid JSON — formatted successfully!')
    } catch (error) {
      if (error instanceof SyntaxError) {
        setResult('')
        setMessage('Invalid JSON. Please check your input.')
      }
    }
  }

  const minifyJSON = () => {
    try {
      const parsed = JSON.parse(text)
      const minified = JSON.stringify(parsed)

      if (!checkAndRecordUsage()) return

      setResult(minified)
      setMessage('Valid JSON — minified successfully!')
    } catch (error) {
      if (error instanceof SyntaxError) {
        setResult('')
        setMessage('Invalid JSON. Please check your input.')
      }
    }
  }

  const validateJSON = () => {
    try {
      JSON.parse(text)

      if (!checkAndRecordUsage()) return

      setMessage('Valid JSON! Your JSON structure is correct.')
    } catch (error) {
      if (error instanceof SyntaxError) {
        setMessage('Invalid JSON. Please check your input.')
      }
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
    setUsage(getUsageStatus('JSON Formatter'))
  }

  return (
    <div className="word-counter">
      <h2>JSON Formatter</h2>
      <p>Format, minify and validate your JSON data easily.</p>

      <p style={{
        color: '#6841ca',
        fontSize: '13px',
        fontWeight: '600',
        margin: '15px 0'
      }}>
        Today's remaining uses: {usage.totalRemaining} / 10 total
        {' | '}
        {usage.toolRemaining} / 3 for JSON Formatter
      </p>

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
          color: message.startsWith('Valid') ||
            message.includes('successfully') ||
            message.includes('copied')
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
