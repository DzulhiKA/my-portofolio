'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Crop,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  ZoomIn,
  ZoomOut,
  RotateCcw as ResetIcon,
  Check,
  X,
  Loader2,
  Maximize2,
} from 'lucide-react';
import styles from './ImageCropModal.module.css';

export type AspectRatioOption = '1:1' | '16:9' | '4:3' | '3:4' | 'free';

interface ImageCropModalProps {
  isOpen: boolean;
  imageSrc: string;
  defaultAspect?: 'square' | 'video' | 'custom';
  onCropComplete: (croppedDataUrl: string) => void;
  onClose: () => void;
}

export default function ImageCropModal({
  isOpen,
  imageSrc,
  defaultAspect = 'square',
  onCropComplete,
  onClose,
}: ImageCropModalProps) {
  const [selectedRatio, setSelectedRatio] = useState<AspectRatioOption>(
    defaultAspect === 'video' ? '16:9' : '1:1'
  );
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [imgNaturalSize, setImgNaturalSize] = useState<{ width: number; height: number }>({
    width: 1,
    height: 1,
  });

  const cropBoxRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // Initialize or reset settings whenever modal opens or imageSrc changes
  useEffect(() => {
    if (isOpen) {
      setSelectedRatio(defaultAspect === 'video' ? '16:9' : '1:1');
      setZoom(1);
      setRotation(0);
      setFlipH(false);
      setPan({ x: 0, y: 0 });
    }
  }, [isOpen, defaultAspect, imageSrc]);

  // Load natural dimensions
  useEffect(() => {
    if (!imageSrc) return;
    const img = new Image();
    img.onload = () => {
      setImgNaturalSize({
        width: img.naturalWidth || 800,
        height: img.naturalHeight || 600,
      });
    };
    img.src = imageSrc;
  }, [imageSrc]);

  // Reset transforms
  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setPan({ x: 0, y: 0 });
  };

  // Calculate box dimensions based on chosen aspect ratio
  const getCropDimensions = useCallback(() => {
    const maxWidth = 380;
    const maxHeight = 300;

    switch (selectedRatio) {
      case '1:1':
        return { width: 280, height: 280 };
      case '16:9':
        return { width: 356, height: 200 };
      case '4:3':
        return { width: 320, height: 240 };
      case '3:4':
        return { width: 225, height: 300 };
      case 'free': {
        const aspect = imgNaturalSize.width / imgNaturalSize.height;
        if (aspect >= 1) {
          const w = Math.min(maxWidth, 360);
          return { width: w, height: Math.round(w / aspect) };
        } else {
          const h = Math.min(maxHeight, 300);
          return { width: Math.round(h * aspect), height: h };
        }
      }
      default:
        return { width: 280, height: 280 };
    }
  }, [selectedRatio, imgNaturalSize]);

  const { width: cropWidth, height: cropHeight } = getCropDimensions();

  // Calculate base size of the image to cover crop box
  const baseScale = Math.max(
    cropWidth / (imgNaturalSize.width || 1),
    cropHeight / (imgNaturalSize.height || 1)
  );
  const baseWidth = (imgNaturalSize.width || 1) * baseScale;
  const baseHeight = (imgNaturalSize.height || 1) * baseScale;

  // Mouse & Touch Pan Handling
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - pan.x,
        y: e.touches[0].clientY - pan.y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    setPan({
      x: e.touches[0].clientX - dragStart.x,
      y: e.touches[0].clientY - dragStart.y,
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((prev) => Math.min(3.5, Math.max(0.5, parseFloat((prev + delta).toFixed(2)))));
  };

  // Rotate handlers
  const handleRotateLeft = () => setRotation((prev) => (prev - 90 + 360) % 360);
  const handleRotateRight = () => setRotation((prev) => (prev + 90) % 360);
  const handleFlipHorizontal = () => setFlipH((prev) => !prev);

  // Apply Crop and Render to Canvas
  const handleApplyCrop = async () => {
    if (!imageSrc) return;
    setIsProcessing(true);

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Gagal memuat gambar'));
        img.src = imageSrc;
      });

      // Output canvas dimensions
      let outWidth = 800;
      let outHeight = 800;

      switch (selectedRatio) {
        case '1:1':
          outWidth = 800;
          outHeight = 800;
          break;
        case '16:9':
          outWidth = 1280;
          outHeight = 720;
          break;
        case '4:3':
          outWidth = 960;
          outHeight = 720;
          break;
        case '3:4':
          outWidth = 720;
          outHeight = 960;
          break;
        case 'free':
          outWidth = cropWidth * 2;
          outHeight = cropHeight * 2;
          break;
      }

      const canvas = document.createElement('canvas');
      canvas.width = outWidth;
      canvas.height = outHeight;
      const ctx = canvas.getContext('2d');

      if (!ctx) throw new Error('Canvas 2D context tidak tersedia');

      const s = outWidth / cropWidth;

      ctx.save();
      // Translate to center of canvas + scaled pan
      ctx.translate(outWidth / 2 + pan.x * s, outHeight / 2 + pan.y * s);
      // Scale (including zoom and horizontal flip)
      ctx.scale(flipH ? -zoom : zoom, zoom);
      // Rotate
      ctx.rotate((rotation * Math.PI) / 180);
      // Draw centered image
      const drawW = baseWidth * s;
      const drawH = baseHeight * s;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      // Export as clean compressed WebP
      const croppedDataUrl = canvas.toDataURL('image/webp', 0.88);
      onCropComplete(croppedDataUrl);
      onClose();
    } catch (err) {
      console.error('Crop error:', err);
      alert('Gagal memproses crop foto. Menggunakan foto asli.');
      onCropComplete(imageSrc);
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerTitleWrapper}>
            <Crop size={20} className={styles.headerIcon} />
            <h3 className={styles.modalTitle}>Sesuaikan & Potong Foto</h3>
          </div>
          <button type="button" className={styles.closeButton} onClick={onClose} title="Tutup">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.modalBody}>
          {/* Crop Viewport */}
          <div
            className={styles.stageWrapper}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onWheel={handleWheel}
          >
            <div
              ref={cropBoxRef}
              className={`${styles.cropBox} ${isDragging ? styles.isDragging : ''}`}
              style={{ width: `${cropWidth}px`, height: `${cropHeight}px` }}
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
            >
              {/* Scaled & Panned Image */}
              <div
                className={styles.imageTransformContainer}
                style={{
                  width: `${baseWidth}px`,
                  height: `${baseHeight}px`,
                  left: `${cropWidth / 2 - baseWidth / 2}px`,
                  top: `${cropHeight / 2 - baseHeight / 2}px`,
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${flipH ? -zoom : zoom}, ${zoom}) rotate(${rotation}deg)`,
                }}
              >
                <img
                  ref={imgRef}
                  src={imageSrc}
                  alt="Crop Preview"
                  className={styles.cropImage}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>

              {/* Rule of Thirds Grid Overlay */}
              <div className={styles.gridOverlay}>
                <div className={styles.gridCell} />
                <div className={styles.gridCell} />
                <div className={styles.gridCell} />
                <div className={styles.gridCell} />
                <div className={styles.gridCell} />
                <div className={styles.gridCell} />
                <div className={styles.gridCell} />
                <div className={styles.gridCell} />
                <div className={styles.gridCell} />
              </div>
            </div>

            <span className={styles.dragHint}>
              💡 Geser foto untuk posisi, scroll untuk zoom
            </span>
          </div>

          {/* Aspect Ratio Options */}
          <div className={styles.ratioSection}>
            <span className={styles.sectionLabel}>Pilihan Rasio / Bentuk</span>
            <div className={styles.ratioButtons}>
              <button
                type="button"
                className={`${styles.ratioBtn} ${selectedRatio === '1:1' ? styles.ratioBtnActive : ''}`}
                onClick={() => setSelectedRatio('1:1')}
              >
                1:1 (Persegi / Avatar)
              </button>
              <button
                type="button"
                className={`${styles.ratioBtn} ${selectedRatio === '16:9' ? styles.ratioBtnActive : ''}`}
                onClick={() => setSelectedRatio('16:9')}
              >
                16:9 (Cover / Landscape)
              </button>
              <button
                type="button"
                className={`${styles.ratioBtn} ${selectedRatio === '4:3' ? styles.ratioBtnActive : ''}`}
                onClick={() => setSelectedRatio('4:3')}
              >
                4:3 (Standar)
              </button>
              <button
                type="button"
                className={`${styles.ratioBtn} ${selectedRatio === '3:4' ? styles.ratioBtnActive : ''}`}
                onClick={() => setSelectedRatio('3:4')}
              >
                3:4 (Portrait)
              </button>
              <button
                type="button"
                className={`${styles.ratioBtn} ${selectedRatio === 'free' ? styles.ratioBtnActive : ''}`}
                onClick={() => setSelectedRatio('free')}
              >
                Asli / Bebas
              </button>
            </div>
          </div>

          {/* Zoom and Transform Controls */}
          <div className={styles.controlsGrid}>
            <div className={styles.zoomControl}>
              <span className={styles.sectionLabel}>Perbesaran (Zoom)</span>
              <div className={styles.zoomSliderRow}>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => setZoom((prev) => Math.max(0.5, parseFloat((prev - 0.1).toFixed(2))))}
                  title="Zoom Out"
                >
                  <ZoomOut size={16} />
                </button>
                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.05"
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className={styles.rangeSlider}
                />
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => setZoom((prev) => Math.min(3.5, parseFloat((prev + 0.1).toFixed(2))))}
                  title="Zoom In"
                >
                  <ZoomIn size={16} />
                </button>
                <span className={styles.zoomValue}>{Math.round(zoom * 100)}%</span>
              </div>
            </div>

            <div className={styles.toolButtons}>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={handleRotateLeft}
                title="Putar Kiri (-90°)"
              >
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={handleRotateRight}
                title="Putar Kanan (+90°)"
              >
                <RotateCw size={16} />
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={handleFlipHorizontal}
                title="Balik Horizontal"
              >
                <FlipHorizontal size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button type="button" className={styles.resetBtn} onClick={handleReset}>
            <ResetIcon size={14} /> Reset Pengaturan
          </button>
          <div className={styles.footerActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Batal
            </button>
            <button
              type="button"
              className={styles.applyBtn}
              onClick={handleApplyCrop}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 size={16} className={styles.spinning} />
                  Memproses...
                </>
              ) : (
                <>
                  <Check size={16} /> Terapkan & Simpan Foto
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
