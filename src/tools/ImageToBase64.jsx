
import React, { useState } from 'react';
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits';

const ImageToBase64 = () => {
  const [image, setImage] = useState(null);
  const [base64, setBase64] = useState('');
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Image to Base64')
  );

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      event.target.value = '';
      return;
    }

    const currentUsage = getUsageStatus('Image to Base64');
    setUsage(currentUsage);

    if (!currentUsage.allowed) {
      setError(
        'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
      );
      event.target.value = '';
      return;
    }

    setError('');
    setCopied(false);
    setImage(null);
    setBase64('');
    setFileName(file.name);

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setError('Unable to convert this image. Please try again.');
        return;
      }

      const recorded = recordToolUsage('Image to Base64');

      if (!recorded) {
        setUsage(getUsageStatus('Image to Base64'));
        setError(
          'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
        );
        return;
      }

      setUsage(getUsageStatus('Image to Base64'));
      setBase64(reader.result);
      setImage(reader.result);
    };

    reader.onerror = () => {
      setError('Unable to read this image. Please try another file.');
    };

    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const copyBase64 = async () => {
    if (!base64) return;

    try {
      await navigator.clipboard.writeText(base64);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Copy failed. Please select and copy the text manually.');
    }
  };

  const downloadText = () => {
    if (!base64) return;

    const blob = new Blob([base64], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'image-base64.txt';
    link.click();

    URL.revokeObjectURL(url);
  };

  const resetTool = () => {
    setImage(null);
    setBase64('');
    setFileName('');
    setError('');
    setCopied(false);
  };

  const styles = {
    button: {
      padding: '12px 20px',
      border: 'none',
      borderRadius: '9px',
      background: '#6841ca',
      color: '#fff',
      fontWeight: '600',
      cursor: 'pointer',
      fontSize: '14px'
    },
    secondaryButton: {
      padding: '12px 20px',
      border: '1px solid #ddd6fe',
      borderRadius: '9px',
      background: '#f5f3ff',
      color: '#5b21b6',
      fontWeight: '600',
      cursor: 'pointer',
      fontSize: '14px'
    }
  };

  return (
    <div style={{
      maxWidth: '950px',
      margin: '0 auto',
      padding: '25px',
      fontFamily: 'Arial, sans-serif',
      color: '#272044'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>
          Image to Base64
        </h2>
        <p style={{ color: '#777', margin: 0 }}>
          Convert images into Base64 encoded text instantly.
        </p>
      </div>

      <div style={{
        background: '#faf8ff',
        border: '2px dashed #c4b5fd',
        borderRadius: '14px',
        padding: '30px 20px',
        textAlign: 'center',
        marginBottom: '25px'
      }}>
        <p style={{
          color: '#6841ca',
          fontSize: '13px',
          fontWeight: '600',
          marginTop: 0
        }}>
          Today's remaining uses: {usage.totalRemaining} / 10 total
          {' | '}
          {usage.toolRemaining} / 3 for Image to Base64
        </p>

        <div style={{ fontSize: '42px', marginBottom: '12px' }}>🧩</div>

        <h3 style={{ margin: '0 0 12px' }}>Upload Your Image</h3>

        <input
          type="file"
          accept="image/*"
          onChange={handleUpload}
          style={{ maxWidth: '100%' }}
        />

        <p style={{ color: '#777', fontSize: '13px', marginBottom: 0 }}>
          Select an image from your device.
        </p>
      </div>

      {error && (
        <div role="alert" style={{
          background: '#fee2e2',
          color: '#b91c1c',
          padding: '12px',
          borderRadius: '8px',
          marginBottom: '18px'
        }}>
          {error}
        </div>
      )}

      {image && (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
            marginBottom: '25px'
          }}>
            <div style={{
              border: '1px solid #eee',
              borderRadius: '12px',
              padding: '18px',
              textAlign: 'center'
            }}>
              <h3 style={{ marginTop: 0 }}>Image Preview</h3>
              <img
                src={image}
                alt="Uploaded preview"
                style={{
                  maxWidth: '100%',
                  maxHeight: '250px',
                  objectFit: 'contain',
                  borderRadius: '8px'
                }}
              />
              <p style={{
                fontSize: '13px',
                color: '#777',
                overflowWrap: 'anywhere'
              }}>
                {fileName}
              </p>
            </div>

            <div style={{
              background: '#faf8ff',
              border: '1px solid #e9ddff',
              borderRadius: '12px',
              padding: '18px'
            }}>
              <h3 style={{ marginTop: 0 }}>Conversion Details</h3>
              <p style={{ color: '#666', fontSize: '14px' }}>
                <strong>File name:</strong> {fileName}
              </p>
              <p style={{ color: '#666', fontSize: '14px' }}>
                <strong>Base64 length:</strong> {base64.length.toLocaleString()} characters
              </p>
              <p style={{ color: '#16a34a', fontWeight: '600' }}>
                ✓ Image converted successfully!
              </p>
            </div>
          </div>

          <div style={{
            background: '#fff',
            border: '1px solid #ddd6fe',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '20px'
          }}>
            <h3 style={{ marginTop: 0 }}>Base64 Output</h3>

            <textarea
              value={base64}
              readOnly
              rows={8}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '13px',
                border: '1px solid #ddd6fe',
                borderRadius: '8px',
                fontSize: '13px',
                fontFamily: 'monospace',
                resize: 'vertical',
                background: '#fafafa',
                overflowWrap: 'anywhere'
              }}
            />

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              marginTop: '15px'
            }}>
              <button onClick={copyBase64} style={styles.button}>
                {copied ? '✓ Copied!' : 'Copy Base64'}
              </button>

              <button onClick={downloadText} style={styles.secondaryButton}>
                Download TXT
              </button>
            </div>
          </div>
        </>
      )}

      <div style={{ textAlign: 'center' }}>
        <button
          onClick={resetTool}
          style={{
            ...styles.secondaryButton,
            background: '#fee2e2',
            border: 'none',
            color: '#b91c1c'
          }}
        >
          Reset Tool
        </button>
      </div>
    </div>
  );
};

export default ImageToBase64;
