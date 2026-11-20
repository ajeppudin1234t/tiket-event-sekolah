import { NextResponse } from 'next/server';
import { Pool } from 'pg';
import QRCode from 'qrcode';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function POST(req: Request) {
  try {
    const { nama, kelas, email, event } = await req.json();

    if (!nama || !kelas || !email || !event) {
      return NextResponse.json({ error: 'Semua data wajib diisi!' }, { status: 400 });
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS tickets (
        id SERIAL PRIMARY KEY,
        ticket_code VARCHAR(50) UNIQUE NOT NULL,
        nama VARCHAR(120) NOT NULL,
        kelas VARCHAR(50) NOT NULL,
        email VARCHAR(120) NOT NULL,
        event_name VARCHAR(120) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const ticketCode = `TIX-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const qrPayload = JSON.stringify({ code: ticketCode, nama, kelas, event });
    const qrDataUrl = await QRCode.toDataURL(qrPayload, { width: 260, margin: 2 });

    await pool.query(
      'INSERT INTO tickets (ticket_code, nama, kelas, email, event_name) VALUES ($1, $2, $3, $4, $5)',
      [ticketCode, nama, kelas, email, event]
    );

    let emailStatus = 'Tersimpan di database (SMTP belum dikonfigurasi)';
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.gmail.com',
          port: Number(process.env.SMTP_PORT || 587),
          secure: false,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        const base64Image = qrDataUrl.split(';base64,').pop();
        await transporter.sendMail({
          from: `"Panitia Event Sekolah" <${process.env.SMTP_USER}>`,
          to: email,
          subject: `[E-Ticket] ${event} - ${ticketCode}`,
          html: `
            <h2>Pendaftaran Berhasil!</h2>
            <p>Halo <b>${nama}</b> (${kelas}), berikut adalah E-Ticket resmi Anda untuk acara <b>${event}</b>.</p>
            <p><b>Kode Tiket:</b> ${ticketCode}</p>
            <p>Tunjukkan QR Code di bawah ini kepada panitia saat registrasi ulang di lokasi:</p>
            <img src="cid:qrcode_ticket" alt="QR Code E-Ticket" />
          `,
          attachments: [
            {
              filename: `${ticketCode}.png`,
              content: base64Image,
              encoding: 'base64',
              cid: 'qrcode_ticket',
            },
          ],
        });
        emailStatus = `E-Ticket terkirim ke ${email}`;
      } catch (mailErr) {
        console.error('Mailer error:', mailErr);
        emailStatus = 'Tiket tersimpan, namun pengiriman email SMTP gagal (cek kredensial SMTP)';
      }
    }

    return NextResponse.json({
      success: true,
      ticket: { ticketCode, nama, kelas, email, event, qrDataUrl, emailStatus },
    });
  } catch (err: any) {
    console.error('Register error:', err);
    return NextResponse.json({ error: err.message || 'Terjadi kesalahan server' }, { status: 500 });
  }
}
