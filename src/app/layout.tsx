export const metadata = {
  title: 'E-Ticket Event & Seminar Sekolah',
  description: 'Platform Pendaftaran & E-Ticket Otomatis Sekolah - Kelompok 10',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#0f172a', color: '#f8fafc' }}>
        {children}
      </body>
    </html>
  );
}
