'use client';

import { useState } from 'react';

export default function HomePage() {
  const [form, setForm] = useState({
    nama: '',
    kelas: '',
    email: '',
    event: 'Pentas Seni & Kreativitas Sekolah 2026',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState<any>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mendaftar');
      setTicket(data.ticket);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 520, margin: '40px auto', padding: 24 }}>
      <div style={{ background: '#1e293b', borderRadius: 16, padding: 28, border: '1px solid #334155' }}>
        <span style={{ fontSize: 12, background: '#0284c7', padding: '4px 10px', borderRadius: 99, fontWeight: 600 }}>
          KELOMPOK 10 • DOKPLOY PAAS
        </span>
        <h1 style={{ fontSize: 22, marginTop: 12, marginBottom: 6 }}>Sistem Tiket Event & Seminar Sekolah</h1>
        <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 24 }}>
          Daftar sekarang untuk mendapatkan E-Ticket & QR Code otomatis.
        </p>

        {!ticket ? (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>Pilih Acara / Seminar</label>
              <select
                value={form.event}
                onChange={(e) => setForm({ ...form, event: e.target.value })}
                style={{ width: '100%', padding: 10, borderRadius: 8, background: '#0f172a', color: '#fff', border: '1px solid #334155' }}
              >
                <option>Pentas Seni & Kreativitas Sekolah 2026</option>
                <option>Seminar Teknologi & Cloud Computing SMK</option>
                <option>Turnamen Olahraga Antar Kelas</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>Nama Lengkap Peserta</label>
              <input
                required
                placeholder="Contoh: Raditia Kurniawan"
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                style={{ width: '100%', padding: 10, borderRadius: 8, background: '#0f172a', color: '#fff', border: '1px solid #334155', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>Kelas / Instansi</label>
              <input
                required
                placeholder="Contoh: XII SIJA 1"
                value={form.kelas}
                onChange={(e) => setForm({ ...form, kelas: e.target.value })}
                style={{ width: '100%', padding: 10, borderRadius: 8, background: '#0f172a', color: '#fff', border: '1px solid #334155', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>Email Aktif (Pengiriman E-Ticket)</label>
              <input
                required
                type="email"
                placeholder="nama@gmail.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={{ width: '100%', padding: 10, borderRadius: 8, background: '#0f172a', color: '#fff', border: '1px solid #334155', boxSizing: 'border-box' }}
              />
            </div>

            {error && <p style={{ color: '#f87171', fontSize: 13, margin: 0 }}>{error}</p>}

            <button
              type="submit"
              disabled={loading}
              style={{ marginTop: 8, padding: 12, borderRadius: 8, border: 'none', background: '#2563eb', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
            >
              {loading ? 'Memproses E-Ticket...' : 'Daftar & Terbitkan E-Ticket'}
            </button>
          </form>
        ) : (
          <div style={{ textAlign: 'center', background: '#0f172a', padding: 20, borderRadius: 12, border: '1px dashed #38bdf8' }}>
            <p style={{ color: '#38bdf8', fontWeight: 700, margin: '0 0 8px' }}>E-TICKET RESMI PESERTA</p>
            <h2 style={{ fontSize: 18, margin: '0 0 12px' }}>{ticket.event}</h2>
            <img src={ticket.qrDataUrl} alt="QR Code" style={{ borderRadius: 8, background: '#fff', padding: 8 }} />
            <p style={{ fontSize: 20, fontWeight: 800, letterSpacing: 2, margin: '12px 0 4px', color: '#fbbf24' }}>
              {ticket.ticketCode}
            </p>
            <p style={{ margin: '4px 0', fontSize: 14 }}>{ticket.nama} • {ticket.kelas}</p>
            <p style={{ margin: '8px 0 16px', fontSize: 12, color: '#4ade80' }}>{ticket.emailStatus}</p>
            <button
              onClick={() => setTicket(null)}
              style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #475569', background: 'transparent', color: '#cbd5e1', cursor: 'pointer' }}
            >
              Daftarkan Peserta Lain
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
