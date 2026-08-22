'use client';

import React from 'react';
import styles from './LoadingScreen.module.css';

interface LoadingScreenProps {
  message?: string;
}

export default function LoadingScreen({ message = 'Memuat Konten Portofolio...' }: LoadingScreenProps) {
  return (
    <div className={styles.loadingContainer}>
      <div className={styles.loaderWrapper}>
        <div className={styles.pulseOuter} />
        <div className={styles.spinnerCore}>
          <div className={styles.innerOrb} />
        </div>
      </div>
      <div className={styles.textWrapper}>
        <span className={styles.gradientText}>{message}</span>
        <div className={styles.progressBar}>
          <div className={styles.progressShimmer} />
        </div>
      </div>
    </div>
  );
}
