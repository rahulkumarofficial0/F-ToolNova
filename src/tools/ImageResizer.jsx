
import React, { useEffect, useState } from 'react';
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits';

export default function ImageResizer() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [resizedUrl, setResizedUrl] = useState('');
  const [message, setMessage] = useState('');
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Image Resizer')
  );

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
      if (resizedUrl) URL.revokeObjectURL(resizedUrl);
    };
  }, [preview, resizedUrl]);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage('Please select a valid image.');
      e.target.value = '';
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      setImage(file);
      setPreview(url);
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      setResizedUrl('');
      setMessage('');
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      setMessage('Unable to load this image.');
    };

    img.src = url;
    e.target.value = '';
  };

  const resizeImage = () => {
    if (!preview || !width || !height) {
      setMessage('Please upload an image and enter dimensions.');
      return;
    }

    const w = Number(width);
    const h = Number(height);

    if (
      !Number.isInteger(w) ||
      !Number.isInteger(h) ||
      w < 1 ||
      h < 1 ||
      w > 10000 ||
      h > 10000
    ) {
      setMessage('Enter valid dimensions between 1 and 10000 pixels.');
      return;
    }

    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext('2d');

      if (!ctx) {
        setMessage('Image resizing is not supported by this browser.');
        return;
      }

      ctx.drawImage(img, 0, 0, w, h);

      const outputType = image.type === 'image/png'
        ? 'image/png'
        : 'image/jpeg';

      canvas.toBlob((blob) => {
        if (!blob) {
          setMessage('Could not resize this image. Please try again.');
          return;
        }

        const recorded = recordToolUsage('Image Resizer');

        if (!recorded) {
          setUsage(getUsageStatus('Image Resizer'));
          setMessage(
            'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
          );
          return;
        }

        setUsage(getUsageStatus('Image Resizer'));

        setResizedUrl(URL.createObjectURL(blob));
        setMessage('Image resized successfully!');
      }, outputType, 0.92);
    };

    img.onerror = () => setMessage('Unable to process this image.');
    img.src = preview;
  };

  const downloadImage = () => {
    if (!resizedUrl) return;

    const link = document.createElement('a');
    link.href = resizedUrl;
    link.download = `resized-image.${image?.type === 'image/png' ? 'png' : 'jpg'}`;
    link.click();
  };

  const resetTool = () => {
    setImage(null);
    setPreview('');
    setWidth('');
    setHeight('');
    setResizedUrl('');
    setMessage('');
  };

  return (
    <div className="ir-page">
      <style>{`
        .ir-page {
          min-height: 100vh;
          padding: 36px 18px 60px;
          background: #f8f7ff;
          color: #25213b;
          font-family: Arial, sans-serif;
        }
        .ir-container { max-width: 1000px; margin: auto; }
        .ir-hero {
          text-align: center;
          padding: 42px 20px;
          color: white;
          border-radius: 22px;
          background: linear-gradient(135deg, #6d45d9, #9b65ed);
          margin-bottom: 28px;
        }
        .ir-hero h1 { font-size: 34px; margin: 0 0 12px; }
        .ir-hero p { margin: 0; line-height: 1.6; opacity: .95; }
        .ir-card {
          background: white;
          padding: 26px;
          border-radius: 18px;
          box-shadow: 0 5px 24px rgba(50,35,100,.07);
          margin-bottom: 22px;
        }
        .ir-usage {
          color: #7048d5;
          font-size: 13px;
          font-weight: 700;
          margin: 0 0 20px;
        }
        .ir-upload {
          display: block;
          border: 2px dashed #a58be9;
          border-radius: 15px;
          padding: 32px 15px;
          text-align: center;
          cursor: pointer;
          background: #faf8ff;
        }
        .ir-upload strong { display: block; color: #7048d5; font-size: 18px; }
        .ir-upload span { display: block; margin-top: 9px; color: #777; font-size: 13px; }
        .ir-upload input { display: none; }
        .ir-fields {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-top: 22px;
        }
        .ir-field label { display: block; font-weight: 600; margin-bottom: 8px; }
        .ir-field input {
          box-sizing: border-box;
          width: 100%;
          padding: 13px;
          border: 1px solid #ddd5f2;
          border-radius: 10px;
          font-size: 16px;
          outline-color: #8055dc;
        }
        .ir-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 22px; }
        .ir-btn {
          border: 0;
          border-radius: 10px;
          padding: 13px 22px;
          font-weight: 600;
          cursor: pointer;
          font-size: 14px;
        }
        .ir-btn:disabled { opacity: .45; cursor: not-allowed; }
        .ir-primary { background: #754bd7; color: white; }
        .ir-secondary { background: #eee9fb; color: #6040b5; }
        .ir-preview-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
        .ir-preview-box {
          min-width: 0;
          border: 1px solid #eee9f8;
          border-radius: 13px;
          padding: 15px;
          text-align: center;
        }
        .ir-preview-box h3 { font-size: 15px; margin: 0 0 13px; }
        .ir-preview-box img {
          max-width: 100%;
          max-height: 280px;
          object-fit: contain;
          border-radius: 8px;
        }
        .ir-empty {
          min-height: 150px;
          display: grid;
          place-items: center;
          color: #999;
          font-size: 13px;
        }
        .ir-message { margin-top: 15px; color: #6040b5; font-weight: 600; }
        .ir-features { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; }
        .ir-feature {
          background: white;
          padding: 18px;
          border-radius: 14px;
          text-align: center;
          border: 1px solid #eee9f8;
        }
        .ir-feature strong { display: block; margin-bottom: 7px; color: #6944c5; }
        .ir-feature span { color: #777; font-size: 13px; line-height: 1.5; }
        @media(max-width:600px) {
          .ir-hero h1 { font-size: 27px; }
          .ir-card { padding: 18px; }
          .ir-fields, .ir-preview-grid { grid-template-columns: 1fr; }
          .ir-features { grid-template-columns: 1fr; }
          .ir-actions .ir-btn { flex: 1; }
        }
      `}</style>

      <div className="ir-container">
        <section className="ir-hero">
          <h1>Image Resizer</h1>
          <p>Resize your images to your required width and height in seconds.</p>
        </section>

        <section className="ir-card">
          <p className="ir-usage">
            Today's remaining uses: {usage.totalRemaining} / 10 total
            {' | '}
            {usage.toolRemaining} / 3 for Image Resizer
          </p>

          <label className="ir-upload">
            <strong>📁 Choose Image</strong>
            <span>Upload a JPG, PNG, WebP or other supported image</span>
            <input type="file" accept="image/*" onChange={handleUpload} />
          </label>

          <div className="ir-fields">
            <div className="ir-field">
              <label htmlFor="ir-width">Width (pixels)</label>
              <input
                id="ir-width"
                type="number"
                min="1"
                max="10000"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                placeholder="Enter width"
              />
            </div>

            <div className="ir-field">
              <label htmlFor="ir-height">Height (pixels)</label>
              <input
                id="ir-height"
                type="number"
                min="1"
                max="10000"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="Enter height"
              />
            </div>
          </div>

          <div className="ir-actions">
            <button className="ir-btn ir-primary" onClick={resizeImage}>
              Resize Image
            </button>
            <button
              className="ir-btn ir-primary"
              onClick={downloadImage}
              disabled={!resizedUrl}
            >
              Download Image
            </button>
            <button className="ir-btn ir-secondary" onClick={resetTool}>
              Reset
            </button>
          </div>

          {message && <p className="ir-message" role="status">{message}</p>}
        </section>

        <section className="ir-card">
          <h2>Image Preview</h2>
          <div className="ir-preview-grid">
            <div className="ir-preview-box">
              <h3>Original Image</h3>
              {preview ? (
                <img src={preview} alt="Original preview" />
              ) : (
                <div className="ir-empty">Your original image will appear here</div>
              )}
            </div>

            <div className="ir-preview-box">
              <h3>Resized Image</h3>
              {resizedUrl ? (
                <img src={resizedUrl} alt="Resized preview" />
              ) : (
                <div className="ir-empty">Your resized image will appear here</div>
              )}
            </div>
          </div>
        </section>

        <section className="ir-card">
          <h2>Why Use Image Resizer?</h2>
          <div className="ir-features">
            <div className="ir-feature">
              <strong>Custom Dimensions</strong>
              <span>Choose your required image width and height.</span>
            </div>
            <div className="ir-feature">
              <strong>Quick Resizing</strong>
              <span>Resize images directly in your browser.</span>
            </div>
            <div className="ir-feature">
              <strong>Easy Download</strong>
              <span>Preview and download your resized image.</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
