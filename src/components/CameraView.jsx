import React, { useRef, useState } from 'react';
import { Camera, ImageIcon, RotateCcw, Check, X } from 'lucide-react';

/**
 * CameraView — full screen camera / gallery picker with preview + confirm.
 * onCapture({ base64, mimeType, previewUrl })
 */
export default function CameraView({ onCapture, onBack }) {
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(null); // { url, base64, mimeType }

  const handleFileSelected = (file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64WithPrefix = e.target.result;
      const base64 = base64WithPrefix.split(',')[1];
      setPreview({ url, base64, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleConfirm = () => {
    if (!preview) return;
    onCapture({
      base64: preview.base64,
      mimeType: preview.mimeType,
      previewUrl: preview.url
    });
  };

  // ── Preview confirmed screen ──────────────────────────────────────────────
  if (preview) {
    return (
      <div style={{
        position: 'fixed', inset: 0,
        background: '#000',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: '1.5rem', padding: '2rem', zIndex: 50
      }}>
        <img
          src={preview.url}
          alt="Preview"
          style={{ maxWidth: '100%', maxHeight: '60dvh', borderRadius: 16, objectFit: 'contain' }}
        />
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)' }}>
          Use this photo?
        </p>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => setPreview(null)}
            style={{
              background: '#26211E', color: 'var(--text-light)',
              padding: '0.85rem 1.75rem', borderRadius: 50,
              fontFamily: 'var(--font-display)', fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              fontSize: '0.95rem'
            }}
          >
            <RotateCcw size={18} /> Retake
          </button>
          <button
            onClick={handleConfirm}
            className="btn-primary"
            style={{ padding: '0.85rem 1.75rem' }}
          >
            <Check size={18} /> Use this photo
          </button>
        </div>
      </div>
    );
  }

  // ── Upload screen ─────────────────────────────────────────────────────────
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: '#161412',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '2rem', padding: '2rem', zIndex: 50
    }}>
      <button
        onClick={onBack}
        style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', color: 'var(--text-muted)' }}
      >
        <X size={24} />
      </button>

      <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-light)' }}>
        Take or upload a photo
      </h2>
      <p style={{ color: 'var(--text-muted)', textAlign: 'center', maxWidth: 280 }}>
        Use a well-lit selfie facing the camera for the best results.
      </p>

      {/* Gallery upload — simulates camera access */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>
        <button
          className="btn-primary"
          style={{ width: '100%', maxWidth: 300, justifyContent: 'center', padding: '1.1rem' }}
          onClick={() => fileInputRef.current?.click()}
        >
          <Camera size={20} /> Take / Upload Photo
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="user"
          style={{ display: 'none' }}
          onChange={e => handleFileSelected(e.target.files?.[0])}
        />
        <button
          style={{
            color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem',
            fontFamily: 'var(--font-display)', fontSize: '0.9rem'
          }}
          onClick={() => {
            const inp = document.createElement('input');
            inp.type = 'file';
            inp.accept = 'image/*';
            inp.onchange = e => handleFileSelected(e.target.files?.[0]);
            inp.click();
          }}
        >
          <ImageIcon size={16} /> Choose from gallery
        </button>
      </div>
    </div>
  );
}
