
import React, { useRef, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker

export default function PDFToImage() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [quality, setQuality] = useState('1.5')
  const [pages, setPages] = useState([])
  const [progress, setProgress] = useState(0)
  const [converting, setConverting] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [usage, setUsage] = useState(() =>
    getUsageStatus('PDF to Image')
  )

  const refreshUsage = () => {
    setUsage(getUsageStatus('PDF to Image'))
  }

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#f7f7fc',
      padding: '35px 20px',
      color: '#172033',
      fontFamily: 'Arial, sans-serif'
    },
    container: {
      maxWidth: '1150px',
      margin: '0 auto'
    },
    eyebrow: {
      color: '#7046d5',
      fontSize: '12px',
      fontWeight: '800',
      letterSpacing: '2px',
      marginBottom: '13px'
    },
    heading: {
      fontSize: '36px',
      fontWeight: '800',
      margin: '0 0 12px'
    },
    description: {
      color: '#747b8c',
      fontSize: '15px',
      lineHeight: 1.7,
      margin: 0
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1.55fr) minmax(280px, 0.85fr)',
      gap: '22px',
      marginTop: '32px',
      alignItems: 'start'
    },
    panel: {
      background: '#ffffff',
      border: '1px solid #e8e6f0',
      borderRadius: '20px',
      overflow: 'hidden',
      boxShadow: '0 8px 30px rgba(35,20,80,0.05)'
    },
    panelHeader: {
      padding: '23px',
      borderBottom: '1px solid #eeeeF4'
    },
    panelTitle: {
      fontSize: '18px',
      fontWeight: '800',
      margin: '0 0 7px'
    },
    muted: {
      color: '#85899a',
      fontSize: '13px',
      margin: 0
    },
    panelBody: {
      padding: '23px'
    },
    upload: {
      minHeight: '280px',
      border: '2px dashed #c9b9f5',
      borderRadius: '16px',
      background: '#faf9ff',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      textAlign: 'center',
      padding: '25px',
      cursor: 'pointer',
      boxSizing: 'border-box',
      transition: '0.2s'
    },
    uploadIcon: {
      width: '65px',
      height: '65px',
      borderRadius: '18px',
      background: 'linear-gradient(135deg,#7046d5,#4930a8)',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '32px',
      marginBottom: '20px'
    },
    primaryButton: {
      background: 'linear-gradient(100deg,#7046d5,#4930a8)',
      color: 'white',
      border: 'none',
      borderRadius: '11px',
      padding: '14px 22px',
      fontSize: '14px',
      fontWeight: '700',
      cursor: 'pointer'
    },
    secondaryButton: {
      background: '#f2edff',
      color: '#6842c5',
      border: '1px solid #e0d5ff',
      borderRadius: '10px',
      padding: '11px 15px',
      fontSize: '13px',
      fontWeight: '700',
      cursor: 'pointer'
    },
    option: {
      width: '100%',
      textAlign: 'left',
      padding: '15px',
      borderRadius: '12px',
      marginBottom: '10px',
      cursor: 'pointer',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '10px',
      boxSizing: 'border-box'
    },
    feature: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      color: '#626b7c',
      fontSize: '13px',
      marginBottom: '14px'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
      gap: '18px',
      marginTop: '25px'
    },
    infoGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
      gap: '15px',
      marginTop: '25px'
    }
  }

  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const selectFile = (selectedFile) => {
    if (!selectedFile) return

    if (
      selectedFile.type !== 'application/pdf' &&
      !selectedFile.name.toLowerCase().endsWith('.pdf')
    ) {
      setError('Please select a valid PDF file.')
      return
    }

    setFile(selectedFile)
    setPages([])
    setProgress(0)
    setError('')
  }

  const convertPDF = async () => {
    if (!file || converting) return

    const currentUsage = getUsageStatus('PDF to Image')
    setUsage(currentUsage)

    if (!currentUsage.allowed) {
      setError(
        'Daily free usage limit reached. Please try again tomorrow.'
      )
      return
    }

    setConverting(true)
    setPages([])
    setProgress(0)
    setError('')

    let pdf

    try {
      const buffer = await file.arrayBuffer()
      pdf = await pdfjsLib.getDocument({ data: buffer }).promise

      const convertedPages = []

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber)
        const viewport = page.getViewport({
          scale: Number(quality)
        })

        const canvas = document.createElement('canvas')
        const context = canvas.getContext('2d')

        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)

        await page.render({
          canvasContext: context,
          viewport
        }).promise

        convertedPages.push({
          id: pageNumber,
          image: canvas.toDataURL('image/png'),
          width: canvas.width,
          height: canvas.height
        })

        canvas.width = 0
        canvas.height = 0

        setProgress(
          Math.round((pageNumber / pdf.numPages) * 100)
        )
      }

      setPages(convertedPages)

      recordToolUsage('PDF to Image')
      refreshUsage()
    } catch (err) {
      console.error(err)
      setError('Conversion failed. Please check your PDF and try again.')
    } finally {
      if (pdf) await pdf.destroy()
      setConverting(false)
    }
  }

  const downloadImage = (page) => {
    const link = document.createElement('a')
    link.href = page.image
    link.download = `${file?.name.replace(/\.pdf$/i, '') || 'page'}-page-${page.id}.png`
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  const downloadAll = () => {
    pages.forEach((page, index) => {
      setTimeout(() => downloadImage(page), index * 400)
    })
  }

  const resetTool = () => {
    setFile(null)
    setPages([])
    setProgress(0)
    setError('')

    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    selectFile(event.dataTransfer.files[0])
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <div style={{ marginBottom: '30px' }}>
          <div style={styles.eyebrow}>
            ✦ TOOLNOVA / PDF TOOLS
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px'
          }}>
            <div>
              <h1 style={styles.heading}>PDF to Image</h1>
              <p style={styles.description}>
                Transform your PDF pages into high-quality PNG images
                in just a few clicks.
              </p>
            </div>

            <div style={{
              display: 'flex',
              gap: '9px',
              flexWrap: 'wrap'
            }}>
              <span style={{
                background: 'white',
                border: '1px solid #e6def8',
                borderRadius: '30px',
                padding: '10px 15px',
                fontSize: '12px',
                fontWeight: '700'
              }}>
                PNG OUTPUT
              </span>
              <span style={{
                background: 'white',
                border: '1px solid #e6def8',
                borderRadius: '30px',
                padding: '10px 15px',
                fontSize: '12px',
                fontWeight: '700'
              }}>
                BROWSER PROCESSING
              </span>
            </div>
          </div>
        </div>

        <div style={{
          background: '#f5f0ff',
          border: '1px solid #e4d9ff',
          borderRadius: '12px',
          padding: '13px 16px',
          color: '#6842c5',
          fontSize: '13px',
          fontWeight: '700',
          textAlign: 'center',
          marginBottom: '20px'
        }}>
          Today's remaining uses: {usage.totalRemaining} / 10 total
          {' | '}
          {usage.toolRemaining} / 3 for PDF to Image
        </div>

        <div style={styles.grid}>

          {/* Upload section */}
          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <h2 style={styles.panelTitle}>Upload PDF File</h2>
              <p style={styles.muted}>
                Choose a document from your device
              </p>
            </div>

            <div style={styles.panelBody}>
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,application/pdf"
                style={{ display: 'none' }}
                onChange={(e) => selectFile(e.target.files[0])}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                style={{
                  ...styles.upload,
                  borderColor: dragging ? '#7046d5' : '#c9b9f5',
                  background: dragging ? '#f0eaff' : '#faf9ff'
                }}
              >
                <div style={styles.uploadIcon}>↑</div>

                <h3 style={{
                  fontSize: '19px',
                  fontWeight: '800',
                  margin: '0 0 10px'
                }}>
                  Drag & Drop Your PDF Here
                </h3>

                <p style={{
                  color: '#85899a',
                  fontSize: '14px',
                  margin: '0 0 22px'
                }}>
                  Or browse files from your computer
                </p>

                <button
                  type="button"
                  style={styles.primaryButton}
                  onClick={(e) => {
                    e.stopPropagation()
                    inputRef.current?.click()
                  }}
                >
                  Browse PDF File
                </button>

                <p style={{
                  color: '#a0a4b2',
                  fontSize: '12px',
                  marginTop: '18px'
                }}>
                  Supported format: PDF
                </p>
              </div>

              {file && (
                <div style={{
                  marginTop: '18px',
                  padding: '15px',
                  background: '#f5f0ff',
                  border: '1px solid #e4d9ff',
                  borderRadius: '13px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}>
                  <div style={{ minWidth: 0 }}>
                    <strong style={{
                      display: 'block',
                      fontSize: '14px',
                      overflowWrap: 'anywhere'
                    }}>
                      📄 {file.name}
                    </strong>
                    <span style={{
                      fontSize: '12px',
                      color: '#85899a'
                    }}>
                      {formatSize(file.size)} · PDF document
                    </span>
                  </div>

                  <button
                    onClick={resetTool}
                    disabled={converting}
                    style={{
                      ...styles.secondaryButton,
                      color: '#d33d55',
                      background: 'white',
                      borderColor: '#f2d5da'
                    }}
                  >
                    Remove File
                  </button>
                </div>
              )}

              {error && (
                <div style={{
                  marginTop: '16px',
                  padding: '13px',
                  borderRadius: '10px',
                  background: '#fff0f1',
                  color: '#c53045',
                  fontSize: '13px'
                }}>
                  {error}
                </div>
              )}
            </div>
          </section>

          {/* Settings section */}
          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <h2 style={styles.panelTitle}>Conversion Settings</h2>
              <p style={styles.muted}>
                Customize your image output
              </p>
            </div>

            <div style={styles.panelBody}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '800',
                marginBottom: '15px'
              }}>
                Image Quality
              </label>

              {[
                {
                  value: '1',
                  title: 'Standard',
                  description: 'Faster conversion'
                },
                {
                  value: '1.5',
                  title: 'High Quality',
                  description: 'Recommended setting'
                },
                {
                  value: '2',
                  title: 'Very High',
                  description: 'Larger image dimensions'
                }
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setQuality(option.value)}
                  disabled={converting}
                  style={{
                    ...styles.option,
                    border: quality === option.value
                      ? '1px solid #8059dd'
                      : '1px solid #e5e4ec',
                    background: quality === option.value
                      ? '#f6f1ff'
                      : 'white'
                  }}
                >
                  <span>
                    <strong style={{
                      display: 'block',
                      fontSize: '14px',
                      color: '#25283a'
                    }}>
                      {option.title}
                      {option.value === '1.5' && (
                        <span style={{
                          marginLeft: '8px',
                          background: '#e9ddff',
                          color: '#6940c6',
                          padding: '4px 7px',
                          borderRadius: '20px',
                          fontSize: '9px'
                        }}>
                          POPULAR
                        </span>
                      )}
                    </strong>

                    <span style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#85899a',
                      marginTop: '5px'
                    }}>
                      {option.description}
                    </span>
                  </span>

                  <span style={{
                    width: '21px',
                    height: '21px',
                    borderRadius: '50%',
                    background: quality === option.value
                      ? '#7046d5'
                      : 'white',
                    border: quality === option.value
                      ? 'none'
                      : '1px solid #ccc',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {quality === option.value ? '✓' : ''}
                  </span>
                </button>
              ))}

              <div style={{
                borderTop: '1px solid #eeeeF4',
                margin: '22px 0'
              }} />

              {[
                '✓ PNG image format',
                '✓ Individual page downloads',
                '✓ No software installation'
              ].map(item => (
                <div key={item} style={styles.feature}>
                  <span style={{ color: '#16a36a' }}>{item.slice(0, 1)}</span>
                  {item.slice(2)}
                </div>
              ))}

              <button
                onClick={convertPDF}
                disabled={!file || converting || !usage.allowed}
                style={{
                  ...styles.primaryButton,
                  width: '100%',
                  marginTop: '12px',
                  padding: '16px',
                  opacity: !file || converting || !usage.allowed ? 0.55 : 1,
                  cursor: !file || converting || !usage.allowed
                    ? 'not-allowed'
                    : 'pointer'
                }}
              >
                {converting
                  ? 'Converting PDF...'
                  : !usage.allowed
                    ? 'Daily Free Limit Reached'
                    : 'Convert to Images →'}
              </button>

              {converting && (
                <div style={{ marginTop: '18px' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    marginBottom: '8px'
                  }}>
                    <strong>Processing your PDF</strong>
                    <strong>{progress}%</strong>
                  </div>

                  <div style={{
                    height: '8px',
                    background: '#eee8ff',
                    borderRadius: '20px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${progress}%`,
                      background: 'linear-gradient(90deg,#7046d5,#4930a8)',
                      transition: 'width 0.3s'
                    }} />
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Results */}
        {pages.length > 0 && (
          <section style={{
            ...styles.panel,
            marginTop: '25px',
            padding: '23px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '15px'
            }}>
              <div>
                <h2 style={styles.panelTitle}>
                  ✓ Your Images Are Ready
                </h2>
                <p style={styles.muted}>
                  {pages.length} {pages.length === 1 ? 'page' : 'pages'} converted successfully
                </p>
              </div>

              <button
                onClick={downloadAll}
                style={styles.primaryButton}
              >
                ↓ Download All PNGs
              </button>
            </div>

            <div style={styles.resultGrid}>
              {pages.map(page => (
                <div
                  key={page.id}
                  style={{
                    border: '1px solid #e6e4ed',
                    borderRadius: '15px',
                    padding: '13px',
                    background: 'white'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                    fontSize: '12px'
                  }}>
                    <strong style={{ color: '#7046d5' }}>
                      Page {page.id}
                    </strong>
                    <span style={{ color: '#85899a' }}>
                      {page.width} × {page.height}
                    </span>
                  </div>

                  <div style={{
                    height: '260px',
                    background: '#f6f6fa',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    padding: '8px'
                  }}>
                    <img
                      src={page.image}
                      alt={`Converted PDF page ${page.id}`}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain'
                      }}
                    />
                  </div>

                  <button
                    onClick={() => downloadImage(page)}
                    style={{
                      ...styles.secondaryButton,
                      width: '100%',
                      marginTop: '12px'
                    }}
                  >
                    ↓ Download PNG
                  </button>
                </div>
              ))}
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginTop: '22px'
            }}>
              <button
                onClick={resetTool}
                style={styles.secondaryButton}
              >
                Convert Another PDF
              </button>
            </div>
          </section>
        )}

        {/* Information cards */}
        <div style={styles.infoGrid}>
          {[
            {
              icon: '01',
              title: 'Simple to Use',
              text: 'Upload your PDF and convert its pages in a few clicks.'
            },
            {
              icon: '02',
              title: 'Quality Control',
              text: 'Choose the rendering quality that suits your needs.'
            },
            {
              icon: '03',
              title: 'Privacy Focused',
              text: 'Your document is processed locally in your browser.'
            }
          ].map(item => (
            <div
              key={item.title}
              style={{
                ...styles.panel,
                padding: '20px'
              }}
            >
              <strong style={{
                color: '#7046d5',
                fontSize: '12px',
                letterSpacing: '2px'
              }}>
                {item.icon}
              </strong>

              <h3 style={{
                fontSize: '15px',
                margin: '12px 0 7px'
              }}>
                {item.title}
              </h3>

              <p style={{
                color: '#85899a',
                fontSize: '13px',
                lineHeight: 1.6,
                margin: 0
              }}>
                {item.text}
              </p>
            </div>
          ))}
        </div>

        <p style={{
          textAlign: 'center',
          color: '#a0a4b2',
          fontSize: '12px',
          marginTop: '30px'
        }}>
          ToolNova · Simple tools for everyday work
        </p>
      </div>

      <style>{`
        @media (max-width: 760px) {
          .pdf-responsive-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}
