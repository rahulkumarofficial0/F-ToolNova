
import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

export default function PDFSplitter() {
  const [file, setFile] = useState(null)
  const [pdfBytes, setPdfBytes] = useState(null)
  const [pageCount, setPageCount] = useState(0)
  const [selectedPages, setSelectedPages] = useState('')
  const [processing, setProcessing] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [usage, setUsage] = useState(() =>
    getUsageStatus('PDF Splitter')
  )

  const handleFile = async (event) => {
    const selected = event.target.files?.[0]
    event.target.value = ''

    if (!selected) return

    if (
      selected.type !== 'application/pdf' &&
      !selected.name.toLowerCase().endsWith('.pdf')
    ) {
      setMessage('Please select a valid PDF file.')
      setMessageType('error')
      return
    }

    try {
      setMessage('')
      const bytes = await selected.arrayBuffer()
      const pdf = await PDFDocument.load(bytes)

      setFile(selected)
      setPdfBytes(bytes)
      setPageCount(pdf.getPageCount())
      setSelectedPages('')
    } catch (error) {
      console.error(error)
      setMessage('Unable to read this PDF. Please select another file.')
      setMessageType('error')
    }
  }

  const splitPDF = async () => {
    if (!pdfBytes || !pageCount) {
      setMessage('Please upload a PDF first.')
      setMessageType('error')
      return
    }

    const currentUsage = getUsageStatus('PDF Splitter')
    setUsage(currentUsage)

    if (!currentUsage.allowed) {
      setMessage(
        'Daily usage limit reached! Free plan allows 3 PDF Splitter uses and 10 total tool uses per day.'
      )
      setMessageType('error')
      return
    }

    const ranges = selectedPages.trim()
      ? selectedPages.split(',').map(part => part.trim())
      : Array.from({ length: pageCount }, (_, index) => String(index + 1))

    const pageNumbers = []

    for (const range of ranges) {
      if (!range) continue

      if (range.includes('-')) {
        const parts = range.split('-').map(Number)

        if (
          parts.length !== 2 ||
          !Number.isInteger(parts[0]) ||
          !Number.isInteger(parts[1]) ||
          parts[0] < 1 ||
          parts[1] > pageCount ||
          parts[0] > parts[1]
        ) {
          setMessage('Invalid page range. Example: 1-3, 5')
          setMessageType('error')
          return
        }

        for (let page = parts[0]; page <= parts[1]; page++) {
          pageNumbers.push(page)
        }
      } else {
        const page = Number(range)

        if (
          !Number.isInteger(page) ||
          page < 1 ||
          page > pageCount
        ) {
          setMessage(`Please enter page numbers between 1 and ${pageCount}.`)
          setMessageType('error')
          return
        }

        pageNumbers.push(page)
      }
    }

    const uniquePages = [...new Set(pageNumbers)]

    if (!uniquePages.length) {
      setMessage('Please enter valid page numbers.')
      setMessageType('error')
      return
    }

    try {
      setProcessing(true)
      setMessage('')

      const originalPDF = await PDFDocument.load(pdfBytes)
      const newPDF = await PDFDocument.create()

      const copiedPages = await newPDF.copyPages(
        originalPDF,
        uniquePages.map(page => page - 1)
      )

      copiedPages.forEach(page => newPDF.addPage(page))

      const outputBytes = await newPDF.save()

      // Record usage only after successful PDF extraction.
      const recorded = recordToolUsage('PDF Splitter')

      if (!recorded) {
        setUsage(getUsageStatus('PDF Splitter'))
        setMessage('Daily usage limit reached. Please try again tomorrow.')
        setMessageType('error')
        return
      }

      setUsage(getUsageStatus('PDF Splitter'))

      const blob = new Blob([outputBytes], {
        type: 'application/pdf',
      })

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = 'ToolNova-Split.pdf'
      document.body.appendChild(link)
      link.click()
      link.remove()

      setTimeout(() => URL.revokeObjectURL(url), 1000)

      setMessage(`${uniquePages.length} page(s) extracted successfully!`)
      setMessageType('success')
    } catch (error) {
      console.error(error)
      setMessage('Unable to split this PDF. Please try another file.')
      setMessageType('error')
    } finally {
      setProcessing(false)
    }
  }

  const resetTool = () => {
    setFile(null)
    setPdfBytes(null)
    setPageCount(0)
    setSelectedPages('')
    setMessage('')
  }

  return (
    <div className="pdf-splitter-page">
      <style>{`
        .pdf-splitter-page {
          min-height: 85vh;
          padding: 35px 18px 65px;
          background: #f8f7fc;
          font-family: inherit;
          color: #25213a;
        }

        .pdf-splitter-container {
          max-width: 850px;
          margin: 0 auto;
        }

        .pdf-splitter-heading {
          text-align: center;
          margin-bottom: 30px;
        }

        .pdf-splitter-icon {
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

        .pdf-splitter-heading h1 {
          margin: 0;
          font-size: clamp(28px, 5vw, 38px);
          font-weight: 800;
          letter-spacing: -1px;
          color: #29223f;
        }

        .pdf-splitter-heading p {
          margin: 12px auto 0;
          max-width: 500px;
          color: #777188;
          font-size: 15px;
          line-height: 1.7;
        }

        .pdf-splitter-card {
          background: white;
          border: 1px solid #eeeaf7;
          border-radius: 22px;
          padding: 27px;
          box-shadow: 0 12px 40px rgba(49, 31, 91, .06);
        }

        .pdf-splitter-usage {
          text-align: center;
          padding: 12px;
          margin-bottom: 20px;
          border-radius: 10px;
          background: #f3efff;
          color: #6841ca;
          font-size: 13px;
          font-weight: 700;
        }

        .pdf-splitter-upload {
          display: block;
          text-align: center;
          padding: 42px 18px;
          border: 2px dashed #cbb9f5;
          border-radius: 17px;
          background: #faf8ff;
          cursor: pointer;
          transition: .2s ease;
        }

        .pdf-splitter-upload:hover {
          background: #f3edff;
          border-color: #8057df;
        }

        .pdf-splitter-upload-icon {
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

        .pdf-splitter-upload strong {
          display: block;
          font-size: 17px;
          color: #392b59;
        }

        .pdf-splitter-upload p {
          margin: 8px 0 0;
          color: #888197;
          font-size: 13px;
        }

        .pdf-splitter-info {
          margin-top: 22px;
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 13px;
          border: 1px solid #eeeaf5;
          border-radius: 13px;
          background: #fff;
        }

        .pdf-splitter-file-icon {
          width: 46px;
          height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: #fff0f0;
          border-radius: 12px;
          font-size: 23px;
        }

        .pdf-splitter-file-name {
          font-size: 13px;
          font-weight: 700;
          color: #383149;
          overflow-wrap: anywhere;
        }

        .pdf-splitter-file-pages {
          margin-top: 5px;
          color: #888197;
          font-size: 12px;
        }

        .pdf-splitter-label {
          display: block;
          margin: 24px 0 9px;
          font-size: 14px;
          font-weight: 700;
          color: #403652;
        }

        .pdf-splitter-input {
          width: 100%;
          box-sizing: border-box;
          padding: 14px 15px;
          border: 1px solid #ded6ee;
          border-radius: 11px;
          outline: none;
          font-size: 14px;
          color: #393047;
          background: #fff;
        }

        .pdf-splitter-input:focus {
          border-color: #8057df;
          box-shadow: 0 0 0 3px rgba(128, 87, 223, .10);
        }

        .pdf-splitter-hint {
          margin-top: 9px;
          font-size: 12px;
          line-height: 1.6;
          color: #898296;
        }

        .pdf-splitter-button {
          width: 100%;
          margin-top: 22px;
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

        .pdf-splitter-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 22px rgba(104, 65, 202, .28);
        }

        .pdf-splitter-button:disabled {
          background: #c9c3d5;
          box-shadow: none;
          cursor: not-allowed;
        }

        .pdf-splitter-reset {
          display: block;
          margin: 13px auto 0;
          padding: 9px 16px;
          border: 0;
          background: transparent;
          color: #7652c5;
          font-weight: 650;
          cursor: pointer;
        }

        .pdf-splitter-message {
          margin-top: 17px;
          padding: 13px 15px;
          border-radius: 11px;
          text-align: center;
          font-size: 13px;
          line-height: 1.5;
        }

        .pdf-splitter-message.success {
          background: #eaf8ef;
          color: #267d48;
        }

        .pdf-splitter-message.error {
          background: #fff0f1;
          color: #c13c4d;
        }

        .pdf-splitter-tips {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-top: 20px;
        }

        .pdf-splitter-tip {
          padding: 15px 10px;
          text-align: center;
          border: 1px solid #eeeaf5;
          border-radius: 13px;
          background: white;
        }

        .pdf-splitter-tip span {
          display: block;
          font-size: 22px;
          margin-bottom: 7px;
        }

        .pdf-splitter-tip strong {
          display: block;
          font-size: 11px;
          color: #514767;
        }

        .pdf-splitter-tip small {
          display: block;
          margin-top: 4px;
          color: #928ba0;
          font-size: 10px;
        }

        @media (max-width: 520px) {
          .pdf-splitter-page {
            padding: 25px 12px 45px;
          }

          .pdf-splitter-card {
            padding: 17px;
            border-radius: 17px;
          }

          .pdf-splitter-upload {
            padding: 32px 12px;
          }

          .pdf-splitter-tips {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="pdf-splitter-container">
        <div className="pdf-splitter-heading">
          <div className="pdf-splitter-icon">✂️</div>
          <h1>PDF Splitter</h1>
          <p>
            Extract selected pages from your PDF document.
            Choose the pages you need and download a new PDF.
          </p>
        </div>

        <div className="pdf-splitter-card">
          <div className="pdf-splitter-usage">
            Today's remaining uses: {usage.totalRemaining} / 10 total
            {' | '}
            {usage.toolRemaining} / 3 for PDF Splitter
          </div>

          <label className="pdf-splitter-upload">
            <div className="pdf-splitter-upload-icon">⬆</div>
            <strong>Upload your PDF file</strong>
            <p>Select a PDF document from your device</p>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFile}
              style={{ display: 'none' }}
            />
          </label>

          {file && (
            <div className="pdf-splitter-info">
              <div className="pdf-splitter-file-icon">📄</div>
              <div style={{ minWidth: 0 }}>
                <div className="pdf-splitter-file-name">
                  {file.name}
                </div>
                <div className="pdf-splitter-file-pages">
                  {pageCount} pages · {(file.size / 1024).toFixed(1)} KB
                </div>
              </div>
            </div>
          )}

          <label className="pdf-splitter-label" htmlFor="pdf-pages">
            Select Pages to Extract
          </label>

          <input
            id="pdf-pages"
            className="pdf-splitter-input"
            type="text"
            placeholder="Example: 1-3, 5, 7-9"
            value={selectedPages}
            onChange={event => setSelectedPages(event.target.value)}
            disabled={!file}
          />

          <p className="pdf-splitter-hint">
            Enter page numbers or ranges separated by commas.
            Example: 1-3, 5, 7-9. Leave empty to extract all pages.
            {file ? ` Available pages: 1-${pageCount}.` : ''}
          </p>

          <button
            className="pdf-splitter-button"
            onClick={splitPDF}
            disabled={!file || processing || !usage.allowed}
          >
            {processing
              ? '⏳ Processing PDF...'
              : !usage.allowed
                ? 'Daily Free Limit Reached'
                : '✦ Extract & Download PDF'}
          </button>

          {file && (
            <button
              className="pdf-splitter-reset"
              onClick={resetTool}
              type="button"
            >
              Remove PDF & Reset
            </button>
          )}

          {message && (
            <div className={`pdf-splitter-message ${messageType}`}>
              {messageType === 'success' ? '✓ ' : '⚠ '}
              {message}
            </div>
          )}
        </div>

        <div className="pdf-splitter-tips">
          <div className="pdf-splitter-tip">
            <span>📄</span>
            <strong>Select Pages</strong>
            <small>Choose exact pages</small>
          </div>
          <div className="pdf-splitter-tip">
            <span>⚡</span>
            <strong>Quick Processing</strong>
            <small>Extract pages easily</small>
          </div>
          <div className="pdf-splitter-tip">
            <span>🔒</span>
            <strong>Local Processing</strong>
            <small>Files processed in browser</small>
          </div>
        </div>
      </div>
    </div>
  )
}
