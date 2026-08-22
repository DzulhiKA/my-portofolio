'use client';

import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X, Loader2 } from 'lucide-react';
import styles from './ImageUpload.module.css';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  aspectRatio?: 'square' | 'video';
}

export default function ImageUpload({
  value,
  onChange,
  label = 'Upload Gambar',
  aspectRatio = 'square',
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check if image
    if (!file.type.startsWith('image/')) {
      alert('Mohon pilih file gambar (JPG, PNG, WebP, GIF)');
      return;
    }

    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Compress image using Canvas
        const canvas = document.createElement('canvas');
        const maxDim = aspectRatio === 'square' ? 500 : 900;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/webp', 0.85);
          onChange(compressedDataUrl);
        } else {
          onChange(event.target?.result as string);
        }
        setIsProcessing(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={styles.uploadContainer}>
      <label className="form-label">{label}</label>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        style={{ display: 'none' }}
      />

      <div
        className={`${styles.dropzone} ${aspectRatio === 'video' ? styles.videoAspect : styles.squareAspect}`}
        onClick={() => fileInputRef.current?.click()}
      >
        {value ? (
          <div className={styles.previewWrapper}>
            <img src={value} alt="Preview" className={styles.previewImage} />
            <div className={styles.overlay}>
              <span className={styles.changeText}>Ganti Foto</span>
              <button
                type="button"
                className={styles.removeBtn}
                onClick={handleRemove}
                title="Hapus foto"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.emptyState}>
            {isProcessing ? (
              <>
                <Loader2 size={28} className={styles.spinning} />
                <span>Memproses gambar...</span>
              </>
            ) : (
              <>
                <div className={styles.iconCircle}>
                  <Upload size={20} className={styles.uploadIcon} />
                </div>
                <span className={styles.uploadTitle}>Pilih Foto dari Komputer</span>
                <span className={styles.uploadHint}>JPG, PNG, atau WebP (Klik untuk browse)</span>
              </>
            )}
          </div>
        )}
      </div>

      <div className={styles.orUrlSection}>
        <span className={styles.orText}>atau masukkan URL online:</span>
        <input
          type="text"
          className="form-input"
          placeholder="https://images.unsplash.com/..."
          value={value.startsWith('data:') ? '(Foto lokal terunggah)' : value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}
