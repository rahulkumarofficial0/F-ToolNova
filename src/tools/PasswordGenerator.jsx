
import { useState } from 'react'

function PasswordGenerator() {
  const [length, setLength] = useState(12)
  const [includeUppercase, setIncludeUppercase] = useState(true)
  const [includeLowercase, setIncludeLowercase] = useState(true)
  const [includeNumbers, setIncludeNumbers] = useState(true)
  const [includeSymbols, setIncludeSymbols] = useState(true)
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const generatePassword = () => {
    let characters = ''

    if (includeUppercase) characters += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    if (includeLowercase) characters += 'abcdefghijklmnopqrstuvwxyz'
    if (includeNumbers) characters += '0123456789'
    if (includeSymbols) characters += '!@#$%^&*()_+-=[]{}?'

    if (!characters) {
      setMessage('Please select at least one character option.')
      setPassword('')
      return
    }

    const randomValues = new Uint32Array(length)
    window.crypto.getRandomValues(randomValues)

    let result = ''

    for (let i = 0; i < length; i++) {
      result += characters[randomValues[i] % characters.length]
    }

    setPassword(result)
    setMessage('')
  }

  const copyPassword = async () => {
    if (!password) return

    try {
      await navigator.clipboard.writeText(password)
      setMessage('Password copied successfully!')
    } catch {
      setMessage('Copy failed. Please copy the password manually.')
    }
  }

  const clearAll = () => {
    setPassword('')
    setMessage('')
    setLength(12)
    setIncludeUppercase(true)
    setIncludeLowercase(true)
    setIncludeNumbers(true)
    setIncludeSymbols(true)
  }

  const checkboxStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    margin: '14px 0',
    color: '#444',
    fontSize: '15px',
    cursor: 'pointer'
  }

  return (
    <div style={{
      maxWidth: '650px',
      margin: '30px auto',
      padding: '25px',
      background: '#ffffff',
      borderRadius: '16px',
      boxShadow: '0 5px 25px rgba(0,0,0,0.08)'
    }}>
      <h1 style={{
        color: '#6841ca',
        textAlign: 'center',
        marginBottom: '10px'
      }}>
        Password Generator
      </h1>

      <p style={{
        color: '#666',
        textAlign: 'center',
        marginBottom: '25px'
      }}>
        Generate a random password using your preferred options.
      </p>

      <label style={{ fontWeight: '600', color: '#333' }}>
        Password Length: {length}
      </label>

      <input
        type="range"
        min="6"
        max="64"
        value={length}
        onChange={(e) => setLength(Number(e.target.value))}
        style={{
          width: '100%',
          margin: '15px 0 20px',
          accentColor: '#6841ca'
        }}
      />

      <h3 style={{ color: '#333', marginBottom: '12px' }}>
        Include Characters
      </h3>

      <label style={checkboxStyle}>
        <input
          type="checkbox"
          checked={includeUppercase}
          onChange={(e) => setIncludeUppercase(e.target.checked)}
        />
        Uppercase Letters (A-Z)
      </label>

      <label style={checkboxStyle}>
        <input
          type="checkbox"
          checked={includeLowercase}
          onChange={(e) => setIncludeLowercase(e.target.checked)}
        />
        Lowercase Letters (a-z)
      </label>

      <label style={checkboxStyle}>
        <input
          type="checkbox"
          checked={includeNumbers}
          onChange={(e) => setIncludeNumbers(e.target.checked)}
        />
        Numbers (0-9)
      </label>

      <label style={checkboxStyle}>
        <input
          type="checkbox"
          checked={includeSymbols}
          onChange={(e) => setIncludeSymbols(e.target.checked)}
        />
        Symbols (!@#$...)
      </label>

      <button
        onClick={generatePassword}
        style={{
          width: '100%',
          padding: '13px',
          marginTop: '15px',
          background: '#6841ca',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '15px'
        }}
      >
        Generate Password
      </button>

      {password && (
        <div style={{ marginTop: '25px' }}>
          <h3 style={{ color: '#333' }}>Your Password</h3>

          <div style={{
            padding: '15px',
            background: '#f4f0ff',
            border: '1px solid #e0d5ff',
            borderRadius: '8px',
            color: '#43218a',
            fontSize: '17px',
            fontWeight: '600',
            wordBreak: 'break-all',
            textAlign: 'center'
          }}>
            {password}
          </div>

          <button
            onClick={copyPassword}
            style={{
              width: '100%',
              padding: '12px',
              marginTop: '12px',
              background: '#16a34a',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Copy Password
          </button>
        </div>
      )}

      {message && (
        <p style={{
          textAlign: 'center',
          color: message.includes('failed') || message.includes('Please')
            ? '#dc2626'
            : '#16a34a',
          marginTop: '15px'
        }}>
          {message}
        </p>
      )}

      <button
        onClick={clearAll}
        style={{
          width: '100%',
          padding: '12px',
          marginTop: '12px',
          background: '#eeeeee',
          color: '#333',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: '600'
        }}
      >
        Clear / Reset
      </button>
    </div>
  )
}

export default PasswordGenerator
