
import React, { useRef, useState, useEffect } from 'react';

const ImageCropper = () => {
  const [image, setImage] = useState(null);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [croppedImage, setCroppedImage] = useState(null);
  const [error, setError] = useState('');

  const imageRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image);
    };
  }, [image]);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }

    if (image) URL.revokeObjectURL(image);

    const url = URL.createObjectURL(file);
    setImage(url);
    setCroppedImage(null);
    setError('');
  };

  const handleImageLoad = () => {
    const img = imageRef.current;
    if (!img) return;

    const width = img.naturalWidth;
    const height = img.naturalHeight;

    setImageSize({ width, height });
    setCrop({
      x: 0,
      y: 0,
      width,
      height
    });
  };

  const updateCrop = (field, value) => {
    const number = Math.max(0, Math.floor(Number(value) || 0));

    setCrop((prev) => {
      const next = { ...prev, [field]: number };

      if (field === 'x') {
        next.x = Math.min(number, imageSize.width - 1);
        next.width = Math.min(prev.width, imageSize.width - next.x);
      }

      if (field === 'y') {
        next.y = Math.min(number, imageSize.height - 1);
        next.height = Math.min(prev.height, imageSize.height - next.y);
      }

      if (field === 'width') {
        next.width = Math.min(Math.max(1, number), imageSize.width - prev.x);
      }

      if (field === 'height') {
        next.height = Math.min(Math.max(1, number), imageSize.height - prev.y);
      }

      return next;
    });

    setCroppedImage(null);
  };

  const cropImage = () => {
    if (!imageRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx || crop.width < 1 || crop.height < 1) {
      setError('Please enter valid crop dimensions.');
      return;
    }

    canvas.width = crop.width;
    canvas.height = crop.height;

    ctx.drawImage(
      imageRef.current,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      crop.width,
      crop.height
    );

    setCroppedImage(canvas.toDataURL('image/png'));
    setError('');
  };

  const downloadImage = () => {
    if (!croppedImage) return;

    const link = document.createElement('a');
    link.href = croppedImage;
    link.download = 'toolnova-cropped-image.png';
    link.click();
  };

  const resetTool = () => {
    if (image) URL.revokeObjectURL(image);
    setImage(null);
    setImageSize({ width: 0, height: 0 });
    setCrop({ x: 0, y: 0, width: 0, height: 0 });
    setCroppedImage(null);
    setError('');
  };

  const inputStyle = {
    width: '100%',
    padding: '11px',
    border: '1px solid #ddd6fe',
    borderRadius: '8px',
    fontSize: '14px',
    marginTop: '6px',
    boxSizing: 'border-box'
  };

  const buttonStyle = {
    padding: '12px 22px',
    border: 'none',
    borderRadius: '9px',
    background: '#6d28d9',
    color: '#fff',
    fontWeight: '600',
    cursor: 'pointer'
  };

  return (
    <div style={{
      maxWidth: '950px',
      margin: '0 auto',
      padding: '25px',
      color: '#272044',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>
          Image Cropper
        </h2>
        <p style={{ color: '#777', margin: 0 }}>
          Crop your images by adjusting the position and dimensions.
        </p>
      </div>

      <div style={{
        background: '#faf8ff',
        border: '2px dashed #c4b5fd',
        borderRadius: '14px',
        padding: '25px',
        textAlign: 'center',
        marginBottom: '25px'
      }}>
        <input
          type="file"
          accept="image/*"
          onChange={handleUpload}
          style={{ maxWidth: '100%' }}
        />
        <p style={{ color: '#777', fontSize: '13px', marginBottom: 0 }}>
          Select an image from your device
        </p>
      </div>

      {error && (
        <p style={{ color: '#dc2626', textAlign: 'center' }}>{error}</p>
      )}

      {image && (
        <>
          <div style={{
            background: '#fff',
            border: '1px solid #eee',
            borderRadius: '12px',
            padding: '18px',
            marginBottom: '22px'
          }}>
            <h3 style={{ marginTop: 0 }}>Original Image</h3>
            <img
              ref={imageRef}
              src={image}
              onLoad={handleImageLoad}
              alt="Original"
              style={{
                display: 'block',
                maxWidth: '100%',
                maxHeight: '400px',
                objectFit: 'contain',
                margin: 'auto'
              }}
            />
            <p style={{ textAlign: 'center', color: '#777', fontSize: '13px' }}>
              Original size: {imageSize.width} × {imageSize.height} px
            </p>
          </div>

          <div style={{
            background: '#faf8ff',
            border: '1px solid #e9ddff',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '22px'
          }}>
            <h3 style={{ marginTop: 0 }}>Crop Settings</h3>
            <p style={{ color: '#777', fontSize: '13px' }}>
              Enter the crop position and size in pixels.
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '15px'
            }}>
              {[
                { label: 'X Position', field: 'x', max: imageSize.width - 1 },
                { label: 'Y Position', field: 'y', max: imageSize.height - 1 },
                { label: 'Width', field: 'width', max: imageSize.width - crop.x },
                { label: 'Height', field: 'height', max: imageSize.height - crop.y }
              ].map((item) => (
                <label key={item.field} style={{ fontSize: '14px', fontWeight: '600' }}>
                  {item.label}
                  <input
                    type="number"
                    min="0"
                    max={item.max}
                    value={crop[item.field]}
                    onChange={(e) => updateCrop(item.field, e.target.value)}
                    style={inputStyle}
                  />
                </label>
              ))}
            </div>

            <p style={{ fontSize: '13px', color: '#777' }}>
              Maximum available crop area: {imageSize.width} × {imageSize.height} px
            </p>

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              marginTop: '20px'
            }}>
              <button onClick={cropImage} style={buttonStyle}>
                Crop Image
              </button>
              <button
                onClick={() => {
                  setCrop({
                    x: 0,
                    y: 0,
                    width: imageSize.width,
                    height: imageSize.height
                  });
                  setCroppedImage(null);
                }}
                style={{
                  ...buttonStyle,
                  background: '#ede9fe',
                  color: '#5b21b6'
                }}
              >
                Reset Crop Area
              </button>
            </div>
          </div>
        </>
      )}

      {croppedImage && (
        <div style={{
          background: '#fff',
          border: '1px solid #ddd6fe',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'center',
          marginBottom: '22px'
        }}>
          <h3>Cropped Image Preview</h3>
          <img
            src={croppedImage}
            alt="Cropped result"
            style={{
              maxWidth: '100%',
              maxHeight: '350px',
              objectFit: 'contain',
              borderRadius: '8px'
            }}
          />
          <p style={{ color: '#777', fontSize: '13px' }}>
            Cropped size: {crop.width} × {crop.height} px
          </p>
          <button onClick={downloadImage} style={buttonStyle}>
            Download PNG
          </button>
        </div>
      )}

      {image && (
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={resetTool}
            style={{
              ...buttonStyle,
              background: '#fee2e2',
              color: '#b91c1c'
            }}
          >
            Reset Tool
          </button>
        </div>
      )}

      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};

export default ImageCropper;
