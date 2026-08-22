'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { isSupabaseConfigured, getSupabase } from '@/lib/supabase';
import { Lock, Mail, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import styles from './login.module.css';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    if (!configured) {
      // Demo / Local fallback jika Supabase belum disetup
      if (password.length > 0) {
        localStorage.setItem('portfolio_admin_logged_in', 'true');
        localStorage.setItem('portfolio_admin_email', email || 'admin@demo.local');
        router.push('/admin');
        return;
      }
    }

    try {
      const client = getSupabase();
      if (!client) throw new Error('Supabase client tidak dapat dihubungi');

      const { data, error } = await client.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg('Email atau password salah. Pastikan user sudah dibuat di Supabase Authentication.');
      } else if (data.session) {
        localStorage.setItem('portfolio_admin_logged_in', 'true');
        localStorage.setItem('portfolio_admin_email', data.session.user.email || email);
        router.push('/admin');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal login. Cek koneksi Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={`card ${styles.loginCard}`}>
        <div className={styles.header}>
          <div className={styles.iconCircle}>
            <ShieldCheck size={28} className={styles.icon} />
          </div>
          <h2>Admin Login</h2>
          <p>
            Masuk dengan akun yang telah didaftarkan pada <strong>Supabase Authentication</strong>.
          </p>
        </div>

        {!configured && (
          <div className={styles.infoAlert}>
            <AlertCircle size={18} />
            <div>
              <strong>Mode Standalone:</strong>
              <p>
                Supabase belum terhubung di <code>.env.local</code>. Anda bisa mengisi password apa saja untuk mencoba panel admin.
              </p>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className={styles.errorAlert}>
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className={styles.form}>
          <div className="form-group">
            <label className="form-label">Email Admin</label>
            <div className={styles.inputWrapper}>
              <Mail size={16} className={styles.inputIcon} />
              <input
                type="email"
                required
                className={`form-input ${styles.inputWithIcon}`}
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className={styles.inputWrapper}>
              <Lock size={16} className={styles.inputIcon} />
              <input
                type="password"
                required
                className={`form-input ${styles.inputWithIcon}`}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`btn btn-primary ${styles.submitBtn}`}
          >
            {loading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
