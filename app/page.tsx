'use client'

import BeatSequencer from '@/components/BeatSequencer'

export default function Home() {
  return (
    <main style={{ 
      width: '100%', 
      maxWidth: '1200px',
      padding: '0 0.5rem'
    }}>
      <h1 style={{ 
        textAlign: 'center', 
        fontSize: 'clamp(2rem, 5vw, 3rem)', 
        marginBottom: 'clamp(1rem, 3vw, 2rem)',
        textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
        paddingTop: '0.5rem'
      }}>
        🥁 Beat Maker
      </h1>
      <BeatSequencer />
    </main>
  )
}

