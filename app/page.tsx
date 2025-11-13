'use client'

import BeatSequencer from '@/components/BeatSequencer'

export default function Home() {
  return (
    <main style={{ width: '100%', maxWidth: '1200px' }}>
      <h1 style={{ 
        textAlign: 'center', 
        fontSize: '3rem', 
        marginBottom: '2rem',
        textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
      }}>
        🥁 Beat Maker
      </h1>
      <BeatSequencer />
    </main>
  )
}

