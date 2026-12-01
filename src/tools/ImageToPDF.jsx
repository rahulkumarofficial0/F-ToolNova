
import React, { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits'

export default function ImageToPDF() {
  const inputRef = useRef(null)
  const [images, setImages] = useState([])
  const [pageSize, setPageSize] = useState('a4')
  const [orientation, setOrientation] = useState('portrait')
  const [converting, setConverting] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Image to PDF')
  )

  const refreshUsage = () => {
    setUsage(getUsageStatus('Image to PDF'))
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
    panel: {
      background: '#fff',
      border: '1px solid #e8e6f0',
      borderRadius: '20px',
      overflow: 'hidden',
      boxShadow: '0 8px 30px rgba(35,20,80,0.05)'
    },
    header: {
      padding: '22px',
      borderBottom: '1px solid #eeeeF4'
    },
    body: {
      padding: '23px'
    },
    button: {
      background: 'linear-gradient(100deg,#7046d5,#4930a8)',
      color: '#fff',
      border: 'none',
      borderRadius: '11px',
      padding: '14px 22px',
      fontSize: '14px',
      fontWeight: '700',
      cursor: 'pointer'
    },
    secondary: {
      background: '#f2edff',
      color: '#6842c5',
      border: '1px solid #e0d5ff',
      borderRadius: '10px',
      padding: '11px 15px',
      fontSize: '13px',
      fontWeight: '700',
      cursor: 'pointer'
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '800',
      marginBottom: '10px'
    },
    select: {
      width: '100%',
      padding: '13px',
      borderRadius: '10px',
      border: '1px solid #e2deec',
      background: '#fff',
      color: '#25283a',
      fontSize: '14px',
      outlineColor: '#7046d5'
    }
  }

  const addImages = (files) => {
    const selected = Array.from(files || [])
    const validImages = selected.filter(file =>
      file.type.startsWith('image/')
    )

    if (validImages.length !== selected.length) {
      setError('Please select valid image files only.')
    } else {
      setError('')
    }

    if (validImages.length > 0) {
      const newImages = validImages.map(file => ({
        id: `${file.name}-${file.lastModified}-${Math.random()}`,
        file,
        preview: URL.createObjectURL(file)
      }))

      setImages(previous => [...previous, ...newImages])
    }
  }

  const removeImage = (id) => {
    setImages(previous => {
      const image = previous.find(item => item.id === id)
      if (image) URL.revokeObjectURL(image.preview)
      return previous.filter(item => item.id !== id)
    })
  }

  const moveImage = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= images.length) return

    setImages(previous => {
      const updated = [...previous]
      ;[updated[index], updated[target]] = [updated[target], updated[index]]
      return updated
    })
  }

  const getPageDimensions = () => {
    let width = pageSize === 'a4' ? 595.28 : 612
    let height = pageSize === 'a4' ? 841.89 : 792

    if (orientation === 'landscape') {
      ;[width, height] = [height, width]
    }

    return { width, height }
  }

  const convertToPDF = async () => {
    if (!images.length || converting) return

    const currentUsage = getUsageStatus('Image to PDF')
    setUsage(currentUsage)

    if (!currentUsage.allowed) {
      setError(
        'Daily free usage limit reached. Please try again tomorrow.'
      )
      return
    }

    setConverting(true)
    setError('')

    try {
      const pdf = await PDFDocument.create()
      const { width, height } = getPageDimensions()

      for (const image of images) {
        const bytes = await image.file.arrayBuffer()
        const type = image.file.type.toLowerCase()

        let embeddedImage

        if (type === 'image/jpeg' || type === 'image/jpg') {
          embeddedImage = await pdf.embedJpg(bytes)
        } else if (type === 'image/png') {
          embeddedImage = await pdf.embedPng(bytes)
        } else {
          const convertedBytes = await convertImageToJpeg(image.file)
          embeddedImage = await pdf.embedJpg(convertedBytes)
        }

        const pdfPage = pdf.addPage([width, height])
        const imageDimensions = embeddedImage.scale(1)

        const margin = 25
        const availableWidth = width - margin * 2
        const availableHeight = height - margin * 2

        const scale = Math.min(
          availableWidth / imageDimensions.width,
          availableHeight / imageDimensions.height
        )

        const drawWidth = imageDimensions.width * scale
        const drawHeight = imageDimensions.height * scale

        pdfPage.drawImage(embeddedImage, {
          x: (width - drawWidth) / 2,
          y: (height - drawHeight) / 2,
          width: drawWidth,
          height: drawHeight
        })
      }

      const pdfBytes = await pdf.save()
      const blob = new Blob([pdfBytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = url
      link.download = 'ToolNova-Images.pdf'
      document.body.appendChild(link)
      link.click()
      link.remove()

      setTimeout(() => URL.revokeObjectURL(url), 1000)

      recordToolUsage('Image to PDF')
      refreshUsage()
    } catch (err) {
      console.error(err)
      setError('PDF creation failed. Please try different images.')
    } finally {
      setConverting(false)
    }
  }

  const convertImageToJpeg = (file) => {
    return new Promise((resolve, reject) => {
      const image = new Image()
      const objectUrl = URL.createObjectURL(file)

      image.onload = () => {
        try {
          const canvas = document.createElement('canvas')
          canvas.width = image.naturalWidth
          canvas.height = image.naturalHeight

          const context = canvas.getContext('2d')
          context.fillStyle = '#ffffff'
          context.fillRect(0, 0, canvas.width, canvas.height)
          context.drawImage(image, 0, 0)

          canvas.toBlob(blob => {
            URL.revokeObjectURL(objectUrl)

            if (!blob) {
              reject(new Error('Image conversion failed'))
              return
            }

            blob.arrayBuffer().then(resolve).catch(reject)
          }, 'image/jpeg', 0.92)
        } catch (err) {
          URL.revokeObjectURL(objectUrl)
          reject(err)
        }
      }

      image.onerror = () => {
        URL.revokeObjectURL(objectUrl)
        reject(new Error('Unable to read image'))
      }

      image.src = objectUrl
    })
  }

  const resetTool = () => {
    images.forEach(image => URL.revokeObjectURL(image.preview))
    setImages([])
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <div style={{ marginBottom: '30px' }}>
          <div style={{
            color: '#7046d5',
            fontSize: '12px',
            fontWeight: '800',
            letterSpacing: '2px',
            marginBottom: '13px'
          }}>
            ✦ TOOLNOVA / PDF TOOLS
          </div>

          <h1 style={{
            fontSize: '36px',
            fontWeight: '800',
            margin: '0 0 12px'
          }}>
            Image to PDF
          </h1>

          <p style={{
            color: '#747b8c',
            fontSize: '15px',
            lineHeight: 1.7,
            margin: 0
          }}>
            Convert multiple images into one professional PDF document.
            Arrange your images and customize your page layout.
          </p>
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
          {usage.toolRemaining} / 3 for Image to PDF
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0,1.5fr) minmax(270px,0.8fr)',
          gap: '22px',
          alignItems: 'start'
        }}>

          <section style={styles.panel}>
            <div style={styles.header}>
              <h2 style={{ margin: '0 0 7px', fontSize: '18px' }}>
                Upload Images
              </h2>
              <p style={{ margin: 0, color: '#85899a', fontSize: '13px' }}>
                Select one or multiple images from your device
              </p>
            </div>

            <div style={styles.body}>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={e => {
                  addImages(e.target.files)
                  e.target.value = ''
                }}
              />

              <div
                onDragOver={e => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => {
                  e.preventDefault()
                  setDragging(false)
                  addImages(e.dataTransfer.files)
                }}
                onClick={() => inputRef.current?.click()}
                style={{
                  minHeight: '240px',
                  border: `2px dashed ${dragging ? '#7046d5' : '#c9b9f5'}`,
                  borderRadius: '16px',
                  background: dragging ? '#f0eaff' : '#faf9ff',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  textAlign: 'center',
                  padding: '25px',
                  cursor: 'pointer'
                }}
              >
                <div style={{
                  width: '62px',
                  height: '62px',
                  borderRadius: '17px',
                  background: 'linear-gradient(135deg,#7046d5,#4930a8)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '30px',
                  marginBottom: '18px'
                }}>
                  ↑
                </div>

                <h3 style={{ margin: '0 0 9px', fontSize: '18px' }}>
                  Drag & Drop Images Here
                </h3>

                <p style={{
                  color: '#85899a',
                  fontSize: '13px',
                  margin: '0 0 20px'
                }}>
                  Or browse images from your computer
                </p>

                <button
                  type="button"
                  style={styles.button}
                  onClick={e => {
                    e.stopPropagation()
                    inputRef.current?.click()
                  }}
                >
                  Browse Images
                </button>

                <p style={{
                  color: '#a0a4b2',
                  fontSize: '12px',
                  marginTop: '15px'
                }}>
                  JPG, PNG, WebP and other browser-supported image formats
                </p>
              </div>

              {error && (
                <div style={{
                  marginTop: '15px',
                  padding: '13px',
                  borderRadius: '10px',
                  background: '#fff0f1',
                  color: '#c53045',
                  fontSize: '13px'
                }}>
                  {error}
                </div>
              )}

              {images.length > 0 && (
                <div style={{ marginTop: '24px' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '15px'
                  }}>
                    <h3 style={{ fontSize: '16px', margin: 0 }}>
                      Selected Images ({images.length})
                    </h3>

                    <button
                      onClick={resetTool}
                      disabled={converting}
                      style={{
                        ...styles.secondary,
                        color: '#d33d55',
                        background: '#fff',
                        borderColor: '#f2d5da'
                      }}
                    >
                      Remove All
                    </button>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill,minmax(145px,1fr))',
                    gap: '13px'
                  }}>
                    {images.map((image, index) => (
                      <div key={image.id} style={{
                        border: '1px solid #e7e3ef',
                        borderRadius: '13px',
                        padding: '9px',
                        background: '#fff'
                      }}>
                        <div style={{
                          height: '115px',
                          background: '#f6f5fa',
                          borderRadius: '9px',
                          overflow: 'hidden',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <img
                            src={image.preview}
                            alt={image.file.name}
                            style={{
                              maxWidth: '100%',
                              maxHeight: '100%',
                              objectFit: 'contain'
                            }}
                          />
                        </div>

                        <p style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          margin: '10px 0 8px'
                        }}>
                          {image.file.name}
                        </p>

                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '5px'
                        }}>
                          <button
                            disabled={index === 0 || converting}
                            onClick={() => moveImage(index, -1)}
                            style={styles.secondary}
                            title="Move left"
                          >
                            ↑
                          </button>

                          <button
                            disabled={index === images.length - 1 || converting}
                            onClick={() => moveImage(index, 1)}
                            style={styles.secondary}
                            title="Move right"
                          >
                            ↓
                          </button>

                          <button
                            disabled={converting}
                            onClick={() => removeImage(image.id)}
                            style={{
                              ...styles.secondary,
                              color: '#d33d55'
                            }}
                            title="Remove image"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <p style={{
                    color: '#85899a',
                    fontSize: '12px',
                    marginTop: '14px'
                  }}>
                    Images will appear in the PDF in the order shown above.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section style={styles.panel}>
            <div style={styles.header}>
              <h2 style={{ margin: '0 0 7px', fontSize: '18px' }}>
                PDF Settings
              </h2>
              <p style={{ margin: 0, color: '#85899a', fontSize: '13px' }}>
                Customize your document
              </p>
            </div>

            <div style={styles.body}>
              <label style={styles.label}>Page Size</label>

              <select
                value={pageSize}
                onChange={e => setPageSize(e.target.value)}
                style={{ ...styles.select, marginBottom: '22px' }}
                disabled={converting}
              >
                <option value="a4">A4</option>
                <option value="letter">US Letter</option>
              </select>

              <label style={styles.label}>Page Orientation</label>

              <select
                value={orientation}
                onChange={e => setOrientation(e.target.value)}
                style={{ ...styles.select, marginBottom: '22px' }}
                disabled={converting}
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>

              <div style={{
                borderTop: '1px solid #eeeeF4',
                margin: '5px 0 20px'
              }} />

              {[
                '✓ Multiple images in one PDF',
                '✓ Reorder images before conversion',
                '✓ Automatic image fitting',
                '✓ Browser-based processing'
              ].map(item => (
                <div key={item} style={{
                  fontSize: '13px',
                  color: '#626b7c',
                  marginBottom: '14px'
                }}>
                  <span style={{ color: '#16a36a' }}>✓</span>
                  {item.slice(1)}
                </div>
              ))}

              <button
                onClick={convertToPDF}
                disabled={!images.length || converting || !usage.allowed}
                style={{
                  ...styles.button,
                  width: '100%',
                  marginTop: '15px',
                  padding: '16px',
                  opacity: !images.length || converting || !usage.allowed ? 0.55 : 1,
                  cursor:
                    !images.length || converting || !usage.allowed
                      ? 'not-allowed'
                      : 'pointer'
                }}
              >
                {converting
                  ? 'Creating PDF...'
                  : !usage.allowed
                    ? 'Daily Free Limit Reached'
                    : 'Convert to PDF →'}
              </button>

              {images.length > 0 && (
                <p style={{
                  fontSize: '12px',
                  color: '#85899a',
                  textAlign: 'center',
                  marginTop: '13px'
                }}>
                  {images.length} images selected
                </p>
              )}
            </div>
          </section>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
          gap: '15px',
          marginTop: '25px'
        }}>
          {[
            ['01', 'Easy Conversion', 'Turn your images into a PDF with one click.'],
            ['02', 'Custom Layout', 'Choose A4 or Letter page size and orientation.'],
            ['03', 'Privacy Focused', 'Your images are processed locally in your browser.']
          ].map(item => (
            <div key={item[0]} style={{
              ...styles.panel,
              padding: '20px'
            }}>
              <strong style={{
                color: '#7046d5',
                fontSize: '12px',
                letterSpacing: '2px'
              }}>
                {item[0]}
              </strong>
              <h3 style={{ fontSize: '15px', margin: '12px 0 7px' }}>
                {item[1]}
              </h3>
              <p style={{
                color: '#85899a',
                fontSize: '13px',
                lineHeight: 1.6,
                margin: 0
              }}>
                {item[2]}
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
          .image-pdf-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}
