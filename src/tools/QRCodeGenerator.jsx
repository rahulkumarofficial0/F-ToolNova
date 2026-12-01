
import { useState } from 'react'
import QRCode from 'qrcode'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

function QRCodeGenerator() {
  const [text, setText] = useState('')
  const [qrCode, setQrCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [usage, setUsage] = useState(() =>
    getUsageStatus('QR Code Generator')
  )

  const generateQR = async () => {
    if (!text.trim()) {
      setError('Please enter text or a URL first.')
      setQrCode('')
      return
    }

    const currentUsage = getUsageStatus('QR Code Generator')
    setUsage(currentUsage)

    if (!currentUsage.allowed) {
      setError(
        'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
      )
      setQrCode('')
      return
    }

    try {
      setLoading(true)
      setError('')

      const result = await QRCode.toDataURL(text.trim(), {
        width: 300,
        margin: 2,
        errorCorrectionLevel: 'H',
      })

      const recorded = recordToolUsage('QR Code Generator')

      if (!recorded) {
        setUsage(getUsageStatus('QR Code Generator'))
        setError('Daily usage limit reached. Please try again tomorrow.')
        setQrCode('')
        return
      }

      setQrCode(result)
      setUsage(getUsageStatus('QR Code Generator'))
    } catch {
      setError('Unable to generate QR code. Please try again.')
      setQrCode('')
    } finally {
      setLoading(false)
    }
  }

  const downloadQR = () => {
    if (!qrCode) return

    const link = document.createElement('a')
    link.href = qrCode
    link.download = 'toolnova-qr-code.png'
    link.click()
  }

  const clearAll = () => {
    setText('')
    setQrCode('')
    setError('')
    setUsage(getUsageStatus('QR Code Generator'))
  }

  return (
    <div style={{
      maxWidth: '650px',
      margin: '30px auto',
      padding: '25px',
      background: '#ffffff',
      borderRadius: '16px',
      boxShadow: '0 5px 25px rgba(0,0,0,0.08)',
      textAlign: 'center'
    }}>
      <h1 style={{ color: '#6841ca', marginBottom: '10px' }}>
        QR Code Generator
      </h1>

      <p style={{ color: '#666', marginBottom: '15px' }}>
        Create QR codes from text, links and URLs.
      </p>

      <p style={{
        color: '#6841ca',
        fontSize: '13px',
        fontWeight: '600',
        marginBottom: '20px'
      }}>
        Today's remaining uses: {usage.totalRemaining} / 10 total
        {' | '}
        {usage.toolRemaining} / 3 for QR Code Generator
      </p>

      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setError('')
        }}
        placeholder="Enter your text or paste a URL here..."
        rows="4"
        style={{
          width: '100%',
          padding: '14px',
          border: '1px solid #ddd',
          borderRadius: '10px',
          fontSize: '15px',
          resize: 'vertical',
          boxSizing: 'border-box',
          outlineColor: '#6841ca'
        }}
      />

      <div style={{
        display: 'flex',
        gap: '10px',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginTop: '18px'
      }}>
        <button
          onClick={generateQR}
          disabled={loading}
          style={{
            padding: '12px 22px',
            background: '#6841ca',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: '600'
          }}
        >
          {loading ? 'Generating...' : 'Generate QR Code'}
        </button>

        <button
          onClick={clearAll}
          style={{
            padding: '12px 22px',
            background: '#eeeeee',
            color: '#333',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          Clear
        </button>
      </div>

      {error && (
        <p style={{ color: '#dc2626', marginTop: '15px' }}>
          {error}
        </p>
      )}

      {qrCode && (
        <div style={{ marginTop: '30px' }}>
          <h3 style={{ color: '#333' }}>Your QR Code</h3>

          <img
            src={qrCode}
            alt="Generated QR Code"
            style={{
              width: '250px',
              maxWidth: '100%',
              height: 'auto',
              margin: '15px auto',
              display: 'block'
            }}
          />

          <button
            onClick={downloadQR}
            style={{
              padding: '12px 22px',
              background: '#16a34a',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Download PNG
          </button>
        </div>
      )}
    </div>
  )
}

export default QRCodeGenerator
