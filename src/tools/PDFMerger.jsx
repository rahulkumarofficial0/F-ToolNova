
import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

export default function PDFMerger() {
  const [files, setFiles] = useState([])
  const [merging, setMerging] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [usage, setUsage] = useState(() =>
    getUsageStatus('PDF Merger')
  )

  const handleFiles = (event) => {
    const selected = Array.from(event.target.files || [])
    const validFiles = selected.filter(
      file =>
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf')
    )

    if (validFiles.length !== selected.length) {
      setMessage('Please select only PDF files.')
      setMessageType('error')
    } else {
      setMessage('')
    }

    setFiles(previous => [...previous, ...validFiles])
    event.target.value = ''
  }

  const removeFile = (index) => {
    setFiles(previous => previous.filter((_, i) => i !== index))
    setMessage('')
  }

  const clearFiles = () => {
    setFiles([])
    setMessage('')
  }

  const mergePDFs = async () => {
    if (files.length < 2) {
      setMessage('Please select at least 2 PDF files.')
      setMessageType('error')
      return
    }

    const currentUsage = getUsageStatus('PDF Merger')
    setUsage(currentUsage)

    if (!currentUsage.allowed) {
      setMessage(
        'Daily usage limit reached! Free plan allows 3 PDF Merger uses and 10 total tool uses per day.'
      )
      setMessageType('error')
      return
    }

    try {
      setMerging(true)
      setMessage('')

      const mergedPDF = await PDFDocument.create()

      for (const file of files) {
        const bytes = await file.arrayBuffer()
        const pdf = await PDFDocument.load(bytes)
        const pages = await mergedPDF.copyPages(
          pdf,
          pdf.getPageIndices()
        )

        pages.forEach(page => mergedPDF.addPage(page))
      }

      const mergedBytes = await mergedPDF.save()

      // Count usage only after successful PDF generation.
      const recorded = recordToolUsage('PDF Merger')

      if (!recorded) {
        setUsage(getUsageStatus('PDF Merger'))
        setMessage('Daily usage limit reached. Please try again tomorrow.')
        setMessageType('error')
        return
      }

      setUsage(getUsageStatus('PDF Merger'))

      const blob = new Blob([mergedBytes], {
        type: 'application/pdf',
      })

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = 'ToolNova-Merged.pdf'
      document.body.appendChild(link)
      link.click()
      link.remove()

      setTimeout(() => URL.revokeObjectURL(url), 1000)

      setMessage('Your PDF files have been merged successfully!')
      setMessageType('success')
    } catch (error) {
      console.error(error)
      setMessage('Unable to merge PDFs. Please check your files.')
      setMessageType('error')
    } finally {
      setMerging(false)
    }
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const totalSize = files.reduce(
    (total, file) => total + file.size,
    0
  )

  return (
    <div className="pdf-merger-page">
      <style>{`
        .pdf-merger-page {
          min-height: 85vh;
          padding: 35px 18px 65px;
          background: #f8f7fc;
          font-family: inherit;
          color: #25213a;
        }

        .pdf-merger-container {
          max-width: 850px;
          margin: 0 auto;
        }

        .pdf-merger-heading {
          text-align: center;
          margin-bottom: 30px;
        }

        .pdf-merger-icon {
          width: 76px;
          height: 76px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 18px;
          border-radius: 23px;
          background: linear-gradient(135deg, #7652df, #a47bf5);
          color: white;
          font-size: 37px;
          box-shadow: 0 10px 25px rgba(104, 65, 202, .22);
        }

        .pdf-merger-heading h1 {
          margin: 0;
          font-size: clamp(28px, 5vw, 38px);
          font-weight: 800;
          letter-spacing: -1px;
          color: #29223f;
        }

        .pdf-merger-heading p {
          margin: 12px auto 0;
          max-width: 500px;
          color: #777188;
          font-size: 15px;
          line-height: 1.7;
        }

        .pdf-merger-card {
          background: white;
          border: 1px solid #eeeaf7;
          border-radius: 22px;
          padding: 27px;
          box-shadow: 0 12px 40px rgba(49, 31, 91, .06);
        }

        .pdf-usage-status {
          text-align: center;
          padding: 12px;
          margin-bottom: 20px;
          border-radius: 10px;
          background: #f3efff;
          color: #6841ca;
          font-size: 13px;
          font-weight: 700;
        }

        .pdf-upload-area {
          display: block;
          text-align: center;
          padding: 42px 18px;
          border: 2px dashed #cbb9f5;
          border-radius: 17px;
          background: #faf8ff;
          cursor: pointer;
          transition: .2s ease;
        }

        .pdf-upload-area:hover {
          background: #f3edff;
          border-color: #8057df;
        }

        .pdf-upload-symbol {
          width: 62px;
          height: 62px;
          margin: 0 auto 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #eee7ff;
          border-radius: 18px;
          color: #7045cb;
          font-size: 29px;
        }

        .pdf-upload-area strong {
          display: block;
          font-size: 17px;
          color: #392b59;
        }

        .pdf-upload-area p {
          margin: 8px 0 0;
          color: #888197;
          font-size: 13px;
        }

        .pdf-browse-text {
          color: #754bd1;
          font-weight: 700;
        }

        .pdf-file-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin: 27px 0 14px;
        }

        .pdf-file-header h3 {
          margin: 0;
          font-size: 16px;
          color: #342b48;
        }

        .pdf-clear-button {
          border: 0;
          background: #fff0f1;
          color: #dc4d5c;
          border-radius: 8px;
          padding: 8px 12px;
          font-weight: 600;
          cursor: pointer;
          font-size: 12px;
        }

        .pdf-file-list {
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .pdf-file-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 13px;
          border: 1px solid #eeeaf5;
          border-radius: 13px;
          background: #fff;
        }

        .pdf-file-info {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .pdf-file-icon {
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          background: #fff0f0;
          color: #e05260;
          font-size: 22px;
        }

        .pdf-file-name {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 13px;
          font-weight: 700;
          color: #383149;
        }

        .pdf-file-size {
          margin-top: 5px;
          font-size: 11px;
          color: #8b8497;
        }

        .pdf-remove-button {
          flex-shrink: 0;
          border: 0;
          background: #f5f2fa;
          color: #81768f;
          width: 33px;
          height: 33px;
          border-radius: 9px;
          cursor: pointer;
          font-size: 17px;
        }

        .pdf-remove-button:hover {
          background: #ffe8eb;
          color: #db4354;
        }

        .pdf-summary {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 15px 2px;
          color: #777188;
          font-size: 12px;
        }

        .pdf-merge-button {
          width: 100%;
          padding: 16px;
          border: 0;
          border-radius: 13px;
          background: linear-gradient(110deg, #6841ca, #9166e8);
          color: white;
          font-size: 15px;
          font-weight: 750;
          cursor: pointer;
          box-shadow: 0 7px 17px rgba(104, 65, 202, .20);
          transition: .2s ease;
        }

        .pdf-merge-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 22px rgba(104, 65, 202, .28);
        }

        .pdf-merge-button:disabled {
          background: #c9c3d5;
          box-shadow: none;
          cursor: not-allowed;
        }

        .pdf-message {
          margin-top: 17px;
          padding: 13px 15px;
          border-radius: 11px;
          text-align: center;
          font-size: 13px;
          line-height: 1.5;
        }

        .pdf-message.success {
          background: #eaf8ef;
          color: #267d48;
        }

        .pdf-message.error {
          background: #fff0f1;
          color: #c13c4d;
        }

        .pdf-tips {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-top: 20px;
        }

        .pdf-tip {
          padding: 15px 10px;
          text-align: center;
          border: 1px solid #eeeaf5;
          border-radius: 13px;
          background: white;
        }

        .pdf-tip span {
          display: block;
          font-size: 22px;
          margin-bottom: 7px;
        }

        .pdf-tip strong {
          display: block;
          font-size: 11px;
          color: #514767;
        }

        .pdf-tip small {
          display: block;
          margin-top: 4px;
          color: #928ba0;
          font-size: 10px;
        }

        @media (max-width: 520px) {
          .pdf-merger-page {
            padding: 25px 12px 45px;
          }

          .pdf-merger-card {
            padding: 17px;
            border-radius: 17px;
          }

          .pdf-upload-area {
            padding: 32px 12px;
          }

          .pdf-tips {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="pdf-merger-container">
        <div className="pdf-merger-heading">
          <div className="pdf-merger-icon">📑</div>
          <h1>PDF Merger</h1>
          <p>
            Combine multiple PDF documents into one file.
            Simple, fast and easy to use.
          </p>
        </div>

        <div className="pdf-merger-card">
          <div className="pdf-usage-status">
            Today's remaining uses: {usage.totalRemaining} / 10 total
            {' | '}
            {usage.toolRemaining} / 3 for PDF Merger
          </div>

          <label className="pdf-upload-area">
            <div className="pdf-upload-symbol">⬆</div>
            <strong>Drop your PDF files here</strong>
            <p>
              or <span className="pdf-browse-text">browse files</span> from your device
            </p>
            <p>PDF files only · Select multiple files</p>

            <input
              type="file"
              accept=".pdf,application/pdf"
              multiple
              onChange={handleFiles}
              style={{ display: 'none' }}
            />
          </label>

          {files.length > 0 && (
            <>
              <div className="pdf-file-header">
                <h3>Selected Files ({files.length})</h3>
                <button
                  className="pdf-clear-button"
                  onClick={clearFiles}
                  type="button"
                >
                  Clear All ✕
                </button>
              </div>

              <div className="pdf-file-list">
                {files.map((file, index) => (
                  <div className="pdf-file-item" key={`${file.name}-${index}`}>
                    <div className="pdf-file-info">
                      <div className="pdf-file-icon">📄</div>
                      <div style={{ minWidth: 0 }}>
                        <div className="pdf-file-name">{file.name}</div>
                        <div className="pdf-file-size">
                          {formatSize(file.size)}
                        </div>
                      </div>
                    </div>

                    <button
                      className="pdf-remove-button"
                      onClick={() => removeFile(index)}
                      type="button"
                      title="Remove file"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <div className="pdf-summary">
                <span>{files.length} PDF files selected</span>
                <span>Total: {formatSize(totalSize)}</span>
              </div>
            </>
          )}

          <button
            className="pdf-merge-button"
            onClick={mergePDFs}
            disabled={merging || files.length < 2 || !usage.allowed}
          >
            {merging
              ? '⏳ Merging your PDFs...'
              : !usage.allowed
                ? 'Daily Free Limit Reached'
                : '✦ Merge PDF Files'}
          </button>

          {message && (
            <div className={`pdf-message ${messageType}`}>
              {messageType === 'success' ? '✓ ' : '⚠ '}
              {message}
            </div>
          )}
        </div>

        <div className="pdf-tips">
          <div className="pdf-tip">
            <span>📂</span>
            <strong>Multiple Files</strong>
            <small>Combine PDFs together</small>
          </div>
          <div className="pdf-tip">
            <span>⚡</span>
            <strong>Quick Processing</strong>
            <small>Easy merging process</small>
          </div>
          <div className="pdf-tip">
            <span>🔒</span>
            <strong>Local Processing</strong>
            <small>Files processed in browser</small>
          </div>
        </div>
      </div>
    </div>
  )
}
