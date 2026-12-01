
import { useEffect, useRef, useState } from 'react';
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits';

function ImageCompressor() {
  const inputRef = useRef(null);
  const previewUrl = useRef('');
  const resultUrl = useRef('');

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState('');
  const [quality, setQuality] = useState(75);
  const [compressedSize, setCompressedSize] = useState(0);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Image Compressor')
  );

  useEffect(() => {
    return () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    };
  }, []);

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const saved = image && compressedSize
    ? ((image.size - compressedSize) / image.size) * 100
    : 0;

  const selectImage = (file) => {
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, PNG or WebP image.');
      return;
    }

    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      setDimensions(`${img.naturalWidth} × ${img.naturalHeight}`);
    };

    img.onerror = () => setError('Unable to read this image.');
    img.src = url;

    previewUrl.current = url;
    resultUrl.current = '';

    setImage(file);
    setPreview(url);
    setResult('');
    setCompressedSize(0);
    setError('');
  };

  const handleUpload = (event) => {
    selectImage(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    selectImage(event.dataTransfer.files?.[0]);
  };

  const compressImage = () => {
    if (!image || !preview || loading) return;

    setLoading(true);
    setError('');

    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;

        const context = canvas.getContext('2d');

        if (!context) throw new Error('Image processing is not supported.');

        context.drawImage(img, 0, 0);

        canvas.toBlob((blob) => {
          if (!blob) {
            setError('Compression failed. Please try another image.');
            setLoading(false);
            return;
          }

          const recorded = recordToolUsage('Image Compressor');

          if (!recorded) {
            setError(
              'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
            );
            setUsage(getUsageStatus('Image Compressor'));
            setLoading(false);
            return;
          }

          setUsage(getUsageStatus('Image Compressor'));

          if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);

          const url = URL.createObjectURL(blob);
          resultUrl.current = url;

          setResult(url);
          setCompressedSize(blob.size);
          setLoading(false);
        }, image.type, quality / 100);
      } catch (err) {
        setError(err.message || 'Something went wrong.');
        setLoading(false);
      }
    };

    img.onerror = () => {
      setError('Unable to load this image.');
      setLoading(false);
    };

    img.src = preview;
  };

  const downloadImage = () => {
    if (!result || !image) return;

    const extension = image.type === 'image/png'
      ? 'png'
      : image.type === 'image/webp'
        ? 'webp'
        : 'jpg';

    const link = document.createElement('a');
    link.href = result;
    link.download = `toolnova-compressed.${extension}`;
    link.click();
  };

  const clearAll = () => {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);

    previewUrl.current = '';
    resultUrl.current = '';

    setImage(null);
    setPreview('');
    setResult('');
    setCompressedSize(0);
    setDimensions('');
    setQuality(75);
    setError('');

    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="nova-compressor">
      <style>{`
        .nova-compressor {
          min-height: 100vh;
          background: #f7f7fc;
          color: #211b35;
          font-family: Arial, sans-serif;
          padding-bottom: 50px;
        }
        .nova-compressor * { box-sizing: border-box; }
        .nova-hero {
          background: linear-gradient(120deg,#f0eaff,#ffffff 55%,#eeeaff);
          padding: 65px 24px 55px;
        }
        .nova-hero-inner {
          max-width: 1160px;
          margin: auto;
          display: grid;
          grid-template-columns: 1.1fr .9fr;
          align-items: center;
          gap: 45px;
        }
        .nova-tag {
          display: inline-block;
          background: #e4f8ec;
          color: #16834a;
          padding: 9px 15px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: .5px;
        }
        .nova-hero h1 {
          font-size: clamp(36px,5vw,58px);
          line-height: 1.08;
          letter-spacing: -2px;
          margin: 22px 0 17px;
        }
        .nova-hero h1 span { color: #7044d5; }
        .nova-hero p {
          color: #696579;
          font-size: 17px;
          line-height: 1.7;
          max-width: 570px;
          margin: 0;
        }
        .nova-benefits {
          display: flex;
          flex-wrap: wrap;
          gap: 22px;
          margin-top: 25px;
          font-size: 13px;
          font-weight: 700;
          color: #49435c;
        }
        .nova-benefits span { color: #7044d5; margin-right: 5px; }
        .nova-art {
          min-height: 260px;
          border-radius: 28px;
          background: linear-gradient(145deg,#e5d9ff,#f8f5ff);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 100px;
          position: relative;
          overflow: hidden;
        }
        .nova-art::before, .nova-art::after {
          content: "";
          position: absolute;
          border-radius: 50%;
          background: #ffffff70;
        }
        .nova-art::before { width: 210px; height: 210px; top: -85px; right: -40px; }
        .nova-art::after { width: 140px; height: 140px; bottom: -60px; left: -20px; }
        .nova-art-icon { position: relative; z-index: 1; }
        .nova-shell {
          max-width: 1160px;
          margin: 35px auto 0;
          padding: 0 20px;
        }
        .nova-workspace {
          background: white;
          border: 1px solid #eae6f4;
          border-radius: 23px;
          padding: 30px;
          box-shadow: 0 12px 40px #37206b0d;
        }
        .nova-workspace-grid {
          display: grid;
          grid-template-columns: .85fr 1.3fr;
          gap: 30px;
        }
        .nova-heading { font-size: 20px; font-weight: 800; margin: 0; }
        .nova-subheading { color: #898397; font-size: 13px; margin: 8px 0 20px; }
        .nova-usage {
          color: #7044d5;
          font-size: 13px;
          font-weight: 700;
          margin: 10px 0 18px;
        }
        .nova-drop {
          min-height: 315px;
          border: 2px dashed #c9b9f2;
          border-radius: 18px;
          background: #faf8ff;
          padding: 25px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          cursor: pointer;
          transition: .2s;
        }
        .nova-drop:hover, .nova-drop.dragging {
          border-color: #7044d5;
          background: #f1ebff;
        }
        .nova-upload-icon {
          width: 75px;
          height: 75px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #ece4ff;
          color: #7044d5;
          font-size: 35px;
          margin-bottom: 18px;
        }
        .nova-drop h3 { font-size: 17px; margin: 0 0 8px; }
        .nova-drop p { font-size: 13px; color: #898397; margin: 5px 0; }
        .nova-button {
          border: 0;
          border-radius: 10px;
          padding: 13px 20px;
          background: #7044d5;
          color: white;
          font-weight: 800;
          font-size: 14px;
          cursor: pointer;
          transition: .2s;
        }
        .nova-button:hover { background: #5830b5; transform: translateY(-1px); }
        .nova-button:disabled { opacity: .45; cursor: not-allowed; transform: none; }
        .nova-button.dark { background: #292438; }
        .nova-button.dark:hover { background: #171321; }
        .nova-button.light {
          background: white;
          color: #514966;
          border: 1px solid #ded9e9;
        }
        .nova-button.light:hover { background: #f7f5fb; }
        .nova-selected {
          max-width: 100%;
          max-height: 150px;
          object-fit: contain;
          border-radius: 12px;
          margin-bottom: 14px;
        }
        .nova-filename {
          font-size: 14px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }
        .nova-fileinfo { font-size: 12px; color: #898397; margin-top: 8px; }
        .nova-preview-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }
        .nova-preview-card {
          border: 1px solid #e8e5ee;
          border-radius: 15px;
          overflow: hidden;
          background: #fafafd;
        }
        .nova-preview-card.result-card { border-color: #d8cafa; }
        .nova-preview-head {
          padding: 13px 14px;
          display: flex;
          justify-content: space-between;
          gap: 8px;
          background: white;
          border-bottom: 1px solid #eeeaf4;
          font-size: 12px;
          font-weight: 800;
        }
        .nova-preview-head span:last-child { color: #898397; font-weight: 500; }
        .nova-preview-card.result-card .nova-preview-head strong { color: #7044d5; }
        .nova-preview-body {
          height: 205px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
          color: #b1aaba;
          font-size: 13px;
          text-align: center;
        }
        .nova-preview-body img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          border-radius: 7px;
        }
        .nova-quality {
          margin-top: 18px;
          background: #f7f4ff;
          border-radius: 15px;
          padding: 20px;
        }
        .nova-quality-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }
        .nova-quality-top strong { font-size: 14px; }
        .nova-quality-top small { display: block; color: #898397; margin-top: 5px; }
        .nova-quality-value {
          background: white;
          border: 1px solid #e0d5f8;
          color: #7044d5;
          padding: 8px 13px;
          border-radius: 20px;
          font-weight: 800;
        }
        .nova-quality input { width: 100%; accent-color: #7044d5; margin: 20px 0 7px; cursor: pointer; }
        .nova-quality-labels { display: flex; justify-content: space-between; color: #898397; font-size: 11px; }
        .nova-actions {
          display: flex;
          gap: 12px;
          margin-top: 25px;
          padding-top: 24px;
          border-top: 1px solid #eeeaf4;
        }
        .nova-actions button:first-child, .nova-actions button:nth-child(2) { flex: 1; }
        .nova-stats {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 13px;
          margin-top: 22px;
        }
        .nova-stat { background: #f7f6fa; padding: 19px; border-radius: 13px; }
        .nova-stat small { color: #898397; font-size: 12px; }
        .nova-stat strong { display: block; font-size: 23px; margin-top: 9px; }
        .nova-stat.purple { background: #f3edff; }
        .nova-stat.purple strong { color: #7044d5; }
        .nova-stat.green { background: #eaf8ef; }
        .nova-stat.green strong { color: #16834a; }
        .nova-stat.orange { background: #fff3e8; }
        .nova-stat.orange strong { color: #c66a1b; }
        .nova-error {
          background: #fff0f0;
          color: #b42318;
          border: 1px solid #ffd0d0;
          padding: 12px;
          border-radius: 10px;
          font-size: 13px;
          margin-top: 13px;
        }
        .nova-features {
          display: grid;
          grid-template-columns: repeat(4,1fr);
          gap: 15px;
          margin-top: 22px;
        }
        .nova-feature {
          background: white;
          border: 1px solid #ece8f4;
          padding: 21px;
          border-radius: 16px;
        }
        .nova-feature-icon { font-size: 25px; margin-bottom: 12px; }
        .nova-feature strong { font-size: 14px; }
        .nova-feature p { font-size: 12px; line-height: 1.6; color: #898397; margin: 8px 0 0; }
        .nova-footer { text-align: center; color: #aaa4b5; font-size: 11px; margin-top: 28px; }
        @media(max-width:800px) {
          .nova-hero-inner, .nova-workspace-grid { grid-template-columns: 1fr; }
          .nova-art { min-height: 190px; font-size: 75px; }
          .nova-features { grid-template-columns: repeat(2,1fr); }
        }
        @media(max-width:520px) {
          .nova-hero { padding: 42px 18px; }
          .nova-shell { padding: 0 12px; margin-top: 18px; }
          .nova-workspace { padding: 17px; }
          .nova-preview-grid { grid-template-columns: 1fr; }
          .nova-actions { flex-direction: column; }
          .nova-actions button { width: 100%; }
          .nova-stats { grid-template-columns: 1fr; }
          .nova-features { grid-template-columns: 1fr 1fr; gap: 9px; }
          .nova-feature { padding: 14px; }
        }
      `}</style>

      <section className="nova-hero">
        <div className="nova-hero-inner">
          <div>
            <span className="nova-tag">✓ FAST · SECURE · FREE</span>
            <h1>Image <span>Compressor</span></h1>
            <p>
              Reduce image file size while keeping great visual quality.
              Compress JPG, PNG and WebP images directly in your browser.
            </p>
            <div className="nova-benefits">
              <div><span>✓</span> 100% Private</div>
              <div><span>✓</span> No Signup Required</div>
            </div>
          </div>
          <div className="nova-art">
            <div className="nova-art-icon">🖼️</div>
          </div>
        </div>
      </section>

      <main className="nova-shell">
        <div className="nova-workspace">
          <div className="nova-workspace-grid">
            <div>
              <h2 className="nova-heading">Upload your image</h2>
              <p className="nova-usage">
                Today's remaining uses: {usage.totalRemaining} / 10 total
                {' | '}
                {usage.toolRemaining} / 3 for Image Compressor
              </p>
              <p className="nova-subheading">Select or drop an image to begin</p>

              <div
                className={`nova-drop ${dragging ? 'dragging' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false);
                }}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
              >
                {preview ? (
                  <>
                    <img className="nova-selected" src={preview} alt="Selected image" />
                    <div className="nova-filename">{image?.name}</div>
                    <div className="nova-fileinfo">
                      {formatSize(image.size)} · {dimensions}
                    </div>
                    <p>Click to choose another image</p>
                  </>
                ) : (
                  <>
                    <div className="nova-upload-icon">↑</div>
                    <h3>Drag & Drop Your Image</h3>
                    <p>or click below to browse files</p>
                    <button
                      type="button"
                      className="nova-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        inputRef.current?.click();
                      }}
                    >
                      Choose Image
                    </button>
                    <p>Supports JPG, PNG and WebP</p>
                  </>
                )}
              </div>

              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleUpload}
                hidden
              />

              {error && <div className="nova-error">{error}</div>}
            </div>

            <div>
              <h2 className="nova-heading">Image preview</h2>
              <p className="nova-subheading">Compare original and compressed images</p>

              <div className="nova-preview-grid">
                <div className="nova-preview-card">
                  <div className="nova-preview-head">
                    <strong>Original</strong>
                    <span>{image ? formatSize(image.size) : '—'}</span>
                  </div>
                  <div className="nova-preview-body">
                    {preview
                      ? <img src={preview} alt="Original" />
                      : 'Original preview'}
                  </div>
                </div>

                <div className="nova-preview-card result-card">
                  <div className="nova-preview-head">
                    <strong>Compressed</strong>
                    <span>{result ? formatSize(compressedSize) : '—'}</span>
                  </div>
                  <div className="nova-preview-body">
                    {result
                      ? <img src={result} alt="Compressed" />
                      : 'Your result will appear here'}
                  </div>
                </div>
              </div>

              <div className="nova-quality">
                <div className="nova-quality-top">
                  <div>
                    <strong>Compression Quality</strong>
                    <small>Adjust your preferred quality</small>
                  </div>
                  <span className="nova-quality-value">{quality}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={quality}
                  onChange={(e) => {
                    setQuality(Number(e.target.value));
                    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
                    resultUrl.current = '';
                    setResult('');
                    setCompressedSize(0);
                  }}
                />
                <div className="nova-quality-labels">
                  <span>Smaller file</span>
                  <span>Higher quality</span>
                </div>
              </div>
            </div>
          </div>

          <div className="nova-actions">
            <button className="nova-button" onClick={compressImage} disabled={!image || loading}>
              {loading ? 'Processing Image...' : '✦ Compress Image'}
            </button>
            <button className="nova-button dark" onClick={downloadImage} disabled={!result}>
              ↓ Download Image
            </button>
            <button className="nova-button light" onClick={clearAll} disabled={!image || loading}>
              Reset
            </button>
          </div>

          {result && (
            <div className="nova-stats">
              <div className="nova-stat">
                <small>Original Size</small>
                <strong>{formatSize(image.size)}</strong>
              </div>
              <div className="nova-stat purple">
                <small>Compressed Size</small>
                <strong>{formatSize(compressedSize)}</strong>
              </div>
              <div className={`nova-stat ${saved >= 0 ? 'green' : 'orange'}`}>
                <small>Size Change</small>
                <strong>{Math.abs(saved).toFixed(1)}%</strong>
                <small>{saved >= 0 ? 'Size saved' : 'Larger than original'}</small>
              </div>
            </div>
          )}
        </div>

        <div className="nova-features">
          <div className="nova-feature">
            <div className="nova-feature-icon">🔒</div>
            <strong>Privacy First</strong>
            <p>Images stay on your device during processing.</p>
          </div>
          <div className="nova-feature">
            <div className="nova-feature-icon">⚡</div>
            <strong>Lightning Fast</strong>
            <p>Compress images directly in your browser.</p>
          </div>
          <div className="nova-feature">
            <div className="nova-feature-icon">💎</div>
            <strong>Quality Control</strong>
            <p>Choose your preferred compression quality.</p>
          </div>
          <div className="nova-feature">
            <div className="nova-feature-icon">✓</div>
            <strong>Easy to Use</strong>
            <p>Simple workflow with no signup required.</p>
          </div>
        </div>

        <div className="nova-footer">
          ToolNova Image Compressor · Free online image utility
        </div>
      </main>
    </div>
  );
}

export default ImageCompressor;
