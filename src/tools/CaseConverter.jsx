
import { useState } from 'react'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

function CaseConverter() {
  const [text, setText] = useState('')
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Case Converter')
  )

  const convertCase = (type) => {
    if (!text.trim()) return

    const recorded = recordToolUsage('Case Converter')

    if (!recorded) {
      alert(
        'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
      )
      setUsage(getUsageStatus('Case Converter'))
      return
    }

    let convertedText = text

    if (type === 'upper') {
      convertedText = text.toUpperCase()
    }

    if (type === 'lower') {
      convertedText = text.toLowerCase()
    }

    if (type === 'title') {
      convertedText = text.toLowerCase().replace(/\b\w/g, char => char.toUpperCase())
    }

    if (type === 'sentence') {
      convertedText = text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, char => char.toUpperCase())
    }

    setText(convertedText)
    setUsage(getUsageStatus('Case Converter'))
  }

  const copyText = async () => {
    if (!text) return

    try {
      await navigator.clipboard.writeText(text)
      alert('Text copied successfully!')
    } catch {
      alert('Unable to copy text.')
    }
  }

  return (
    <div className="word-counter">
      <h2>Case Converter</h2>
      <p>Convert your text into different letter cases instantly.</p>

      <p>
        Today's remaining uses: {usage.totalRemaining} / 10 total
        {' | '}
        {usage.toolRemaining} / 3 for Case Converter
      </p>

      <textarea
        value={text}
        onChange={event => setText(event.target.value)}
        placeholder="Type or paste your text here..."
        rows={10}
      />

      <div className="word-counter-actions" style={{ flexWrap: 'wrap' }}>
        <button onClick={() => convertCase('upper')} disabled={!text.trim()}>
          UPPERCASE
        </button>

        <button onClick={() => convertCase('lower')} disabled={!text.trim()}>
          lowercase
        </button>

        <button onClick={() => convertCase('title')} disabled={!text.trim()}>
          Title Case
        </button>

        <button onClick={() => convertCase('sentence')} disabled={!text.trim()}>
          Sentence Case
        </button>

        <button onClick={copyText} disabled={!text}>
          Copy Text
        </button>

        <button onClick={() => setText('')} disabled={!text}>
          Clear Text
        </button>
      </div>
    </div>
  )
}

export default CaseConverter
