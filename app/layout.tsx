import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Beat Maker',
  description: 'Create beats with kick, snare, hi-hat, and cymbal',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

