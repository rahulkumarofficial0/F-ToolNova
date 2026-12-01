
import React, { useRef, useState } from 'react';
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits';

export default function ImageConverter() {
  const [image, setImage] = useState(null);
  const [fileName, setFileName] = useState('');
  const [format, setFormat] = useState('image/png');
  const [quality, setQuality] = useState(0.9);
  const [convertedImage, setConvertedImage] = useState('');
  const [error, setError] = useState('');
  const [converting, setConverting] = useState(false);
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Image Converter')
  );
  const fileRef = useRef(null);

  const handleUpload = (event) => {
    const file = event.target.files?.[0];

    setError('');
    setConvertedImage('');

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setImage(reader.result);
      setFileName(file.name.replace(/\.[^/.]+$/, ''));
    };

    reader.onerror = () => {
      setError('Unable to read this image. Please try another file.');
    };

    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const convertImage = () => {
    if (!image) {
      setError('Please upload an image first.');
      return;
    }

    const currentUsage = getUsageStatus('Image Converter');
    setUsage(currentUsage);

    if (!currentUsage.allowed) {
      setError(
        'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
      );
      return;
    }

    setConverting(true);
    setError('');

    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const context = canvas.getContext('2d');

      if (!context) {
        setError('Image conversion is not supported by this browser.');
        setConverting(false);
        return;
      }

      context.drawImage(img, 0, 0);

      const output = canvas.toDataURL(
        format,
        format === 'image/jpeg' || format === 'image/webp'
          ? quality
          : undefined
      );

      if (output === 'data:,') {
        setError('Could not convert this image. Please try another file.');
        setConverting(false);
        return;
      }

      const recorded = recordToolUsage('Image Converter');

      if (!recorded) {
        setUsage(getUsageStatus('Image Converter'));
        setError(
          'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
        );
        setConverting(false);
        return;
      }

      setUsage(getUsageStatus('Image Converter'));
      setConvertedImage(output);
      setConverting(false);
    };

    img.onerror = () => {
      setError('Unable to convert this image.');
      setConverting(false);
    };

    img.src = image;
  };

  const downloadImage = () => {
    if (!convertedImage) return;

    const extension = format.split('/')[1].replace('jpeg', 'jpg');
    const link = document.createElement('a');

    link.href = convertedImage;
    link.download = `${fileName || 'converted-image'}.${extension}`;
    link.click();
  };

  const resetTool = () => {
    setImage(null);
    setFileName('');
    setConvertedImage('');
    setError('');
    setFormat('image/png');
    setQuality(0.9);

    if (fileRef.current) {
      fileRef.current.value = '';
    }
  };

  const formatName = format.split('/')[1].toUpperCase();

  return (
    <div className="ic-page">
      <style>{`
        .ic-page {
          max-width: 1000px;
          margin: 0 auto;
          padding: 30px 20px 60px;
          color: #24213a;
          font-family: Arial, sans-serif;
        }
        .ic-header { text-align: center; margin-bottom: 30px; }
        .ic-header h1 { font-size: 32px; margin-bottom: 10px; }
        .ic-header p { color: #77738b; line-height: 1.6; }
        .ic-card {
          background: white;
          border: 1px solid #eeeaf8;
          border-radius: 18px;
          padding: 25px;
          box-shadow: 0 8px 30px rgba(75, 50, 130, .06);
          margin-bottom: 22px;
        }
        .ic-usage {
          color: #6841c6;
          font-size: 13px;
          font-weight: 700;
          margin: 0 0 20px;
        }
        .ic-upload {
          display: block;
          border: 2px dashed #b9a5f4;
          border-radius: 14px;
          padding: 35px 15px;
          text-align: center;
          cursor: pointer;
          background: #faf8ff;
        }
        .ic-upload strong { display: block; color: #6841c6; margin-bottom: 8px; }
        .ic-upload span { color: #77738b; font-size: 14px; }
        .ic-upload input { display: none; }
        .ic-controls {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
          margin-top: 22px;
        }
        .ic-field label {
          display: block;
          font-weight: 600;
          margin-bottom: 9px;
          font-size: 14px;
        }
        .ic-field select, .ic-field input[type="range"] {
          width: 100%;
        }
        .ic-field select {
          padding: 12px;
          border: 1px solid #ddd6ef;
          border-radius: 9px;
          background: white;
          color: #29243c;
        }
        .ic-quality { accent-color: #7045cc; }
        .ic-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 22px;
        }
        .ic-btn {
          border: 0;
          border-radius: 9px;
          padding: 12px 20px;
          font-weight: 600;
          cursor: pointer;
          font-size: 14px;
        }
        .ic-primary { background: #7045cc; color: white; }
        .ic-secondary { background: #f0ebfb; color: #6841c6; }
        .ic-btn:disabled { opacity: .5; cursor: not-allowed; }
        .ic-preview-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
          margin-top: 22px;
        }
        .ic-preview {
          border: 1px solid #eeeaf8;
          border-radius: 12px;
          padding: 14px;
          min-width: 0;
        }
        .ic-preview h3 { font-size: 15px; margin: 0 0 12px; }
        .ic-preview img {
          display: block;
          width: 100%;
          max-height: 280px;
          object-fit: contain;
          border-radius: 8px;
          background: #f6f4fa;
        }
        .ic-empty {
          min-height: 130px;
          display: grid;
          place-items: center;
          color: #9690a7;
          background: #f8f7fb;
          border-radius: 8px;
          font-size: 14px;
        }
        .ic-error {
          margin-top: 16px;
          color: #b42318;
          background: #fff1f0;
          padding: 12px;
          border-radius: 9px;
          font-size: 14px;
        }
        @media(max-width: 600px) {
          .ic-controls, .ic-preview-grid { grid-template-columns: 1fr; }
          .ic-card { padding: 17px; }
          .ic-header h1 { font-size: 26px; }
        }
      `}</style>

      <div className="ic-header">
        <h1>Image Converter</h1>
        <p>Convert your images into PNG, JPG, WEBP and other supported formats.</p>
      </div>

      <div className="ic-card">
        <p className="ic-usage">
          Today's remaining uses: {usage.totalRemaining} / 10 total
          {' | '}
          {usage.toolRemaining} / 3 for Image Converter
        </p>

        <label className="ic-upload">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
          />
          <strong>Choose an Image</strong>
          <span>Click here to upload an image from your device</span>
        </label>

        {fileName && (
          <p style={{ marginTop: 15, fontSize: 14, color: '#77738b' }}>
            Selected file: <strong>{fileName}</strong>
          </p>
        )}

        <div className="ic-controls">
          <div className="ic-field">
            <label htmlFor="ic-format">Convert To</label>
            <select
              id="ic-format"
              value={format}
              onChange={(e) => {
                setFormat(e.target.value);
                setConvertedImage('');
              }}
            >
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPG / JPEG</option>
              <option value="image/webp">WEBP</option>
            </select>
          </div>

          <div className="ic-field">
            <label htmlFor="ic-quality">
              Image Quality: {Math.round(quality * 100)}%
            </label>
            <input
              className="ic-quality"
              id="ic-quality"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              disabled={format === 'image/png'}
            />
          </div>
        </div>

        <div className="ic-actions">
          <button
            className="ic-btn ic-primary"
            onClick={convertImage}
            disabled={!image || converting}
          >
            {converting ? 'Converting...' : 'Convert Image'}
          </button>

          <button
            className="ic-btn ic-secondary"
            onClick={downloadImage}
            disabled={!convertedImage}
          >
            Download {formatName}
          </button>

          <button className="ic-btn ic-secondary" onClick={resetTool}>
            Reset
          </button>
        </div>

        {error && <div className="ic-error" role="alert">{error}</div>}

        <div className="ic-preview-grid">
          <div className="ic-preview">
            <h3>Original Image</h3>
            {image ? (
              <img src={image} alt="Original upload" />
            ) : (
              <div className="ic-empty">No image selected</div>
            )}
          </div>

          <div className="ic-preview">
            <h3>Converted Image {convertedImage ? `(${formatName})` : ''}</h3>
            {convertedImage ? (
              <img src={convertedImage} alt="Converted result" />
            ) : (
              <div className="ic-empty">Converted preview will appear here</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
