
import { useState } from 'react'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

function WordCounter() {
  const [text, setText] = useState('')
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Word Counter')
  )

  const handleTextChange = (value) => {
    // Count only when a new non-empty text session starts.
    if (!text.trim() && value.trim()) {
      const recorded = recordToolUsage('Word Counter')

      if (!recorded) {
        alert(
          'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
        )
        setUsage(getUsageStatus('Word Counter'))
        return
      }

      setUsage(getUsageStatus('Word Counter'))
    }

    setText(value)
  }

  const words = text.trim()
    ? text.trim().split(/\s+/).length
    : 0

  const characters = text.length
  const charactersWithoutSpaces = text.replace(/\s/g, '').length

  const sentences = text.trim()
    ? text.split(/[.!?]+/).filter(sentence => sentence.trim()).length
    : 0

  const paragraphs = text.trim()
    ? text.split(/\n+/).filter(paragraph => paragraph.trim()).length
    : 0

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
      <h2>Word Counter</h2>
      <p>Count words, characters and sentences instantly.</p>

      <p>
        Today's remaining uses: {usage.totalRemaining} / 10 total
        {' | '}
        {usage.toolRemaining} / 3 for Word Counter
      </p>

      <textarea
        value={text}
        onChange={event => handleTextChange(event.target.value)}
        placeholder="Start typing or paste your text here..."
        rows={10}
      />

      <div className="word-counter-stats">
        <div>
          <strong>{words}</strong>
          <span>Words</span>
        </div>

        <div>
          <strong>{characters}</strong>
          <span>Characters</span>
        </div>

        <div>
          <strong>{charactersWithoutSpaces}</strong>
          <span>Without Spaces</span>
        </div>

        <div>
          <strong>{sentences}</strong>
          <span>Sentences</span>
        </div>

        <div>
          <strong>{paragraphs}</strong>
          <span>Paragraphs</span>
        </div>
      </div>

      <div className="word-counter-actions">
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

export default WordCounter
