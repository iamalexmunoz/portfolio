/** Layout raíz del Studio de Sanity (la web tiene el suyo en app/(site)/[lang]). */
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  )
}
