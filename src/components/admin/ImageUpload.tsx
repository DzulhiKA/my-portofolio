'use client';

import React, { useRef, useState } from 'react';
import { Upload, X, Loader2, Crop, ImagePlus } from 'lucide-react';
import styles from './ImageUpload.module.css';
import ImageCropModal from './ImageCropModal';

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
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [cropSrc, setCropSrc] = useState<string>('');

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
      const dataUrl = event.target?.result as string;
      setCropSrc(dataUrl);
      setIsCropModalOpen(true);
      setIsProcessing(false);
    };
    reader.onerror = () => {
      alert('Gagal membaca file gambar');
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleCropComplete = (croppedDataUrl: string) => {
    onChange(croppedDataUrl);
    // Reset file input so same file can be re-selected if needed
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleOpenCropForCurrentValue = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!value) return;
    setCropSrc(value);
    setIsCropModalOpen(true);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleTriggerSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    fileInputRef.current?.click();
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
        onClick={value ? undefined : () => fileInputRef.current?.click()}
      >
        {value ? (
          <div className={styles.previewWrapper}>
            <img src={value} alt="Preview" className={styles.previewImage} />
            <div className={styles.overlay}>
              <div className={styles.overlayActions}>
                <button
                  type="button"
                  className={styles.actionBtn}
                  onClick={handleTriggerSelect}
                  title="Ganti Foto"
                >
                  <ImagePlus size={14} /> Ganti
                </button>
                <button
                  type="button"
                  className={styles.actionBtn}
                  onClick={handleOpenCropForCurrentValue}
                  title="Sesuaikan / Potong Foto"
                >
                  <Crop size={14} /> Potong / Sesuaikan
                </button>
              </div>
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
                <span>Membaca gambar...</span>
              </>
            ) : (
              <>
                <div className={styles.iconCircle}>
                  <Upload size={20} className={styles.uploadIcon} />
                </div>
                <span className={styles.uploadTitle}>Pilih Foto & Sesuaikan</span>
                <span className={styles.uploadHint}>Klik untuk pilih, potong & sesuaikan</span>
              </>
            )}
          </div>
        )}
      </div>

      <div className={styles.orUrlSection}>
        <span className={styles.orText}>atau masukkan URL gambar online:</span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            className="form-input"
            style={{ flex: 1 }}
            placeholder="https://images.unsplash.com/..."
            value={value.startsWith('data:') ? '(Foto lokal terunggah & disesuaikan)' : value}
            onChange={(e) => onChange(e.target.value)}
          />
          {value && !value.startsWith('data:') && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleOpenCropForCurrentValue}
              title="Potong foto dari URL ini"
            >
              <Crop size={14} /> Sesuaikan
            </button>
          )}
        </div>
      </div>

      {/* Image Crop and Adjustment Modal */}
      <ImageCropModal
        isOpen={isCropModalOpen}
        imageSrc={cropSrc}
        defaultAspect={aspectRatio}
        onCropComplete={handleCropComplete}
        onClose={() => {
          setIsCropModalOpen(false);
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        }}
      />
    </div>
  );
}
