
import { useState } from 'react'

function CaseConverter() {
  const [text, setText] = useState('')

  const convertCase = (type) => {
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

      <textarea
        value={text}
        onChange={event => setText(event.target.value)}
        placeholder="Type or paste your text here..."
        rows={10}
      />

      <div className="word-counter-actions" style={{ flexWrap: 'wrap' }}>
        <button onClick={() => convertCase('upper')} disabled={!text}>
          UPPERCASE
        </button>

        <button onClick={() => convertCase('lower')} disabled={!text}>
          lowercase
        </button>

        <button onClick={() => convertCase('title')} disabled={!text}>
          Title Case
        </button>

        <button onClick={() => convertCase('sentence')} disabled={!text}>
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
