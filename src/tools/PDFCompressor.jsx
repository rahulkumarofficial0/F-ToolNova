
import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

function PDFCompressor() {
  const [file, setFile] = useState(null)
  const [quality, setQuality] = useState('balanced')
  const [processing, setProcessing] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [usage, setUsage] = useState(() =>
    getUsageStatus('PDF Compressor')
  )

  const refreshUsage = () => {
    setUsage(getUsageStatus('PDF Compressor'))
  }

  const handleFile = (selectedFile) => {
    setMessage('')
    setError('')

    if (!selectedFile) return

    if (selectedFile.type !== 'application/pdf') {
      setError('Please select a valid PDF file.')
      return
    }

    setFile(selectedFile)
  }

  const compressPDF = async () => {
    if (!file) {
      setError('Please upload a PDF file first.')
      return
    }

    refreshUsage()

    if (!getUsageStatus('PDF Compressor').allowed) {
      setError(
        'Daily free usage limit reached. Please try again tomorrow.'
      )
      return
    }

    setProcessing(true)
    setError('')
    setMessage('Processing your PDF...')

    try {
      const originalBytes = await file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(originalBytes)

      const compressedBytes = await pdfDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
      })

      const blob = new Blob([compressedBytes], {
        type: 'application/pdf',
      })

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = `ToolNova-Compressed-${file.name}`
      document.body.appendChild(link)
      link.click()
      link.remove()

      setTimeout(() => URL.revokeObjectURL(url), 1000)

      recordToolUsage('PDF Compressor')
      refreshUsage()

      const originalSize = file.size
      const compressedSize = blob.size
      const difference = originalSize - compressedSize

      if (difference > 0) {
        const percentage = ((difference / originalSize) * 100).toFixed(1)
        setMessage(
          `PDF saved successfully! File size reduced by ${percentage}%.`
        )
      } else {
        setMessage(
          'PDF saved successfully. This PDF was already optimized, so its size did not decrease.'
        )
      }
    } catch (err) {
      console.error(err)
      setError('Unable to process this PDF. Please try another file.')
      setMessage('')
    } finally {
      setProcessing(false)
    }
  }

  const resetTool = () => {
    setFile(null)
    setMessage('')
    setError('')
    setQuality('balanced')
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} Bytes`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  return (
    <div style={{
      maxWidth: '850px',
      margin: '30px auto',
      padding: '25px',
      color: '#25213a',
      fontFamily: 'Arial, sans-serif',
    }}>
      <div style={{
        textAlign: 'center',
        marginBottom: '30px',
      }}>
        <div style={{
          width: '75px',
          height: '75px',
          borderRadius: '22px',
          background: 'linear-gradient(135deg, #eee8ff, #dcd0ff)',
          color: '#6841ca',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '35px',
          margin: '0 auto 18px',
        }}>
          🗜️
        </div>

        <h1 style={{ margin: '0 0 10px', fontSize: '30px' }}>
          PDF Compressor
        </h1>

        <p style={{ color: '#77718a', margin: 0 }}>
          Optimize PDF files and download the processed document.
        </p>
      </div>

      <div style={{
        background: '#ffffff',
        border: '1px solid #e9e3f5',
        borderRadius: '18px',
        padding: '25px',
        boxShadow: '0 8px 30px rgba(60, 40, 100, 0.06)',
      }}>
        <div style={{
          background: '#f6f3ff',
          padding: '12px 15px',
          borderRadius: '10px',
          marginBottom: '18px',
          color: '#6841ca',
          fontSize: '13px',
          fontWeight: '600',
          textAlign: 'center',
        }}>
          Today's remaining uses: {usage.totalRemaining} / 10 total
          {' | '}
          {usage.toolRemaining} / 3 for PDF Compressor
        </div>

        <label
          htmlFor="pdf-compressor-upload"
          style={{
            display: 'block',
            border: '2px dashed #bba8ed',
            background: '#faf8ff',
            borderRadius: '14px',
            padding: '35px 20px',
            textAlign: 'center',
            cursor: 'pointer',
          }}
        >
          <div style={{ fontSize: '38px', marginBottom: '12px' }}>📄</div>
          <strong style={{ color: '#6841ca', fontSize: '17px' }}>
            Click to upload PDF
          </strong>
          <p style={{ color: '#898398', marginBottom: 0, fontSize: '13px' }}>
            Select one PDF file from your device
          </p>
        </label>

        <input
          id="pdf-compressor-upload"
          type="file"
          accept=".pdf,application/pdf"
          onChange={(event) => handleFile(event.target.files?.[0])}
          style={{ display: 'none' }}
        />

        {file && (
          <div style={{
            marginTop: '20px',
            padding: '16px',
            background: '#f6f3ff',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}>
            <div>
              <strong style={{ display: 'block', overflowWrap: 'anywhere' }}>
                📄 {file.name}
              </strong>
              <span style={{ color: '#77718a', fontSize: '13px' }}>
                Original size: {formatSize(file.size)}
              </span>
            </div>

            <button
              onClick={resetTool}
              style={{
                border: 'none',
                background: '#eee8ff',
                color: '#6841ca',
                padding: '8px 13px',
                borderRadius: '8px',
                cursor: 'pointer',
              }}
            >
              Remove
            </button>
          </div>
        )}

        <div style={{ marginTop: '24px' }}>
          <label style={{
            display: 'block',
            fontWeight: '600',
            marginBottom: '12px',
          }}>
            Optimization preference
          </label>

          <select
            value={quality}
            onChange={(event) => setQuality(event.target.value)}
            style={{
              width: '100%',
              padding: '13px',
              border: '1px solid #ddd5ef',
              borderRadius: '10px',
              background: '#ffffff',
              color: '#39334b',
              fontSize: '14px',
            }}
          >
            <option value="balanced">Balanced</option>
            <option value="maximum">Maximum</option>
            <option value="light">Light</option>
          </select>

          <p style={{
            color: '#8a8498',
            fontSize: '12px',
            marginTop: '8px',
          }}>
            Note: These preferences are currently interface options. The
            processing uses PDF object-stream optimization.
          </p>
        </div>

        {error && (
          <p style={{
            color: '#d93636',
            background: '#fff0f0',
            padding: '12px',
            borderRadius: '9px',
            fontSize: '14px',
          }}>
            {error}
          </p>
        )}

        {message && (
          <p style={{
            color: '#397b50',
            background: '#effaf2',
            padding: '12px',
            borderRadius: '9px',
            fontSize: '14px',
          }}>
            {message}
          </p>
        )}

        <button
          onClick={compressPDF}
          disabled={!file || processing || !usage.allowed}
          style={{
            width: '100%',
            marginTop: '20px',
            padding: '15px',
            background:
              !file || processing || !usage.allowed
                ? '#b9acd9'
                : '#6841ca',
            color: '#ffffff',
            border: 'none',
            borderRadius: '11px',
            fontSize: '16px',
            fontWeight: '600',
            cursor:
              !file || processing || !usage.allowed
                ? 'not-allowed'
                : 'pointer',
          }}
        >
          {processing
            ? 'Processing PDF...'
            : !usage.allowed
              ? 'Daily Free Limit Reached'
              : 'Compress PDF ↓'}
        </button>

        <button
          onClick={resetTool}
          style={{
            width: '100%',
            marginTop: '10px',
            padding: '12px',
            background: '#f5f2fb',
            color: '#6841ca',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '600',
          }}
        >
          Reset
        </button>
      </div>

      <p style={{
        textAlign: 'center',
        color: '#898398',
        fontSize: '12px',
        marginTop: '20px',
        lineHeight: 1.6,
      }}>
        Your PDF is processed locally in your browser. Actual file-size
        reduction depends on the PDF content.
      </p>
    </div>
  )
}

export default PDFCompressor
