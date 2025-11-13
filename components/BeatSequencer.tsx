'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { generateKick, generateSnare, generateHiHat, generateCymbal } from '@/lib/audioUtils'
import { supabase, BeatPattern as SupabaseBeatPattern } from '@/lib/supabase'
import styles from './BeatSequencer.module.css'

const BEATS_PER_MEASURE = 16
const DRUM_TYPES = ['kick', 'snare', 'hihat', 'cymbal'] as const
type DrumType = typeof DRUM_TYPES[number]

interface BeatPattern {
  [key: string]: boolean[]
}

export default function BeatSequencer() {
  const [patterns, setPatterns] = useState<BeatPattern>({
    kick: new Array(BEATS_PER_MEASURE).fill(false),
    snare: new Array(BEATS_PER_MEASURE).fill(false),
    hihat: new Array(BEATS_PER_MEASURE).fill(false),
    cymbal: new Array(BEATS_PER_MEASURE).fill(false),
  })

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentBeat, setCurrentBeat] = useState(0)
  const [tempo, setTempo] = useState(120)
  const [savedPatterns, setSavedPatterns] = useState<SupabaseBeatPattern[]>([])
  const [patternName, setPatternName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [showLoadDialog, setShowLoadDialog] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)

  // Initialize audio context (iOS requires user interaction first)
  useEffect(() => {
    // Create audio context but don't start it yet (iOS requirement)
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
    audioContextRef.current = new AudioContextClass()
    
    // iOS requires audio context to be resumed after user interaction
    const resumeAudio = async () => {
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        try {
          await audioContextRef.current.resume()
        } catch (error) {
          console.error('Error resuming audio context:', error)
        }
      }
    }
    
    // Resume on first user interaction
    const handleFirstInteraction = () => {
      resumeAudio()
      document.removeEventListener('touchstart', handleFirstInteraction)
      document.removeEventListener('click', handleFirstInteraction)
    }
    
    document.addEventListener('touchstart', handleFirstInteraction, { once: true })
    document.addEventListener('click', handleFirstInteraction, { once: true })
    
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
      document.removeEventListener('touchstart', handleFirstInteraction)
      document.removeEventListener('click', handleFirstInteraction)
    }
  }, [])

  // Load saved patterns on mount
  useEffect(() => {
    loadSavedPatterns()
  }, [])

  // Playback logic
  useEffect(() => {
    if (isPlaying) {
      const beatDuration = (60 / tempo / 4) * 1000 // Convert to milliseconds
      
      intervalRef.current = setInterval(() => {
        setCurrentBeat((prev) => {
          const nextBeat = (prev + 1) % BEATS_PER_MEASURE
          
          // Play sounds for active beats
          if (audioContextRef.current) {
            const ctx = audioContextRef.current
            
            if (patterns.kick[prev]) {
              generateKick(ctx)
            }
            if (patterns.snare[prev]) {
              generateSnare(ctx)
            }
            if (patterns.hihat[prev]) {
              generateHiHat(ctx)
            }
            if (patterns.cymbal[prev]) {
              generateCymbal(ctx)
            }
          }
          
          return nextBeat
        })
      }, beatDuration)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isPlaying, tempo, patterns])

  const toggleBeat = useCallback((drumType: DrumType, beatIndex: number) => {
    setPatterns((prev) => {
      const newPatterns = { ...prev }
      newPatterns[drumType] = [...newPatterns[drumType]]
      newPatterns[drumType][beatIndex] = !newPatterns[drumType][beatIndex]
      return newPatterns
    })
  }, [])

  const handlePlayPause = async () => {
    // iOS requires audio context to be resumed on user interaction
    if (audioContextRef.current) {
      if (audioContextRef.current.state === 'suspended') {
        try {
          await audioContextRef.current.resume()
        } catch (error) {
          console.error('Error resuming audio context:', error)
        }
      }
    }
    setIsPlaying(!isPlaying)
  }

  const handleStop = () => {
    setIsPlaying(false)
    setCurrentBeat(0)
  }

  const handleClear = () => {
    setPatterns({
      kick: new Array(BEATS_PER_MEASURE).fill(false),
      snare: new Array(BEATS_PER_MEASURE).fill(false),
      hihat: new Array(BEATS_PER_MEASURE).fill(false),
      cymbal: new Array(BEATS_PER_MEASURE).fill(false),
    })
  }

  const loadSavedPatterns = async () => {
    try {
      const { data, error } = await supabase
        .from('beat_patterns')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setSavedPatterns(data || [])
    } catch (error) {
      console.error('Error loading patterns:', error)
    }
  }

  const handleSave = async () => {
    if (!patternName.trim()) {
      alert('Please enter a name for your pattern')
      return
    }

    setIsLoading(true)
    try {
      const patternData: Omit<SupabaseBeatPattern, 'id' | 'created_at' | 'updated_at'> = {
        name: patternName.trim(),
        kick: patterns.kick,
        snare: patterns.snare,
        hihat: patterns.hihat,
        cymbal: patterns.cymbal,
        tempo: tempo,
      }

      const { error } = await supabase
        .from('beat_patterns')
        .insert([patternData])

      if (error) throw error

      setPatternName('')
      setShowSaveDialog(false)
      await loadSavedPatterns()
      alert('Pattern saved successfully!')
    } catch (error: any) {
      console.error('Error saving pattern:', error)
      alert(`Error saving pattern: ${error.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLoad = async (pattern: SupabaseBeatPattern) => {
    setPatterns({
      kick: pattern.kick,
      snare: pattern.snare,
      hihat: pattern.hihat,
      cymbal: pattern.cymbal,
    })
    if (pattern.tempo) {
      setTempo(pattern.tempo)
    }
    setShowLoadDialog(false)
    handleStop()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this pattern?')) return

    try {
      const { error } = await supabase
        .from('beat_patterns')
        .delete()
        .eq('id', id)

      if (error) throw error

      await loadSavedPatterns()
      alert('Pattern deleted successfully!')
    } catch (error: any) {
      console.error('Error deleting pattern:', error)
      alert(`Error deleting pattern: ${error.message}`)
    }
  }

  const getDrumLabel = (drumType: DrumType): string => {
    const labels: Record<DrumType, string> = {
      kick: 'Kick',
      snare: 'Snare',
      hihat: 'Hi-Hat',
      cymbal: 'Cymbal',
    }
    return labels[drumType]
  }

  return (
    <div className={styles.container}>
      <div className={styles.controls}>
        <button 
          onClick={handlePlayPause} 
          className={`${styles.button} ${styles.playButton}`}
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <button 
          onClick={handleStop} 
          className={`${styles.button} ${styles.stopButton}`}
        >
          ⏹ Stop
        </button>
        <button 
          onClick={handleClear} 
          className={`${styles.button} ${styles.clearButton}`}
        >
          🗑 Clear
        </button>
        <button 
          onClick={() => setShowSaveDialog(true)} 
          className={`${styles.button} ${styles.saveButton}`}
        >
          💾 Save
        </button>
        <button 
          onClick={() => {
            setShowLoadDialog(true)
            loadSavedPatterns()
          }} 
          className={`${styles.button} ${styles.loadButton}`}
        >
          📂 Load
        </button>
        <div className={styles.tempoControl}>
          <label htmlFor="tempo">Tempo: {tempo} BPM</label>
          <input
            id="tempo"
            type="range"
            min="60"
            max="180"
            value={tempo}
            onChange={(e) => setTempo(Number(e.target.value))}
            className={styles.slider}
          />
        </div>
      </div>

      {/* Save Dialog */}
      {showSaveDialog && (
        <div className={styles.dialogOverlay} onClick={() => setShowSaveDialog(false)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <h3>Save Pattern</h3>
            <input
              type="text"
              placeholder="Enter pattern name..."
              value={patternName}
              onChange={(e) => setPatternName(e.target.value)}
              className={styles.input}
              onKeyPress={(e) => e.key === 'Enter' && handleSave()}
              autoFocus
            />
            <div className={styles.dialogButtons}>
              <button 
                onClick={handleSave} 
                className={`${styles.button} ${styles.saveButton}`}
                disabled={isLoading}
              >
                {isLoading ? 'Saving...' : 'Save'}
              </button>
              <button 
                onClick={() => {
                  setShowSaveDialog(false)
                  setPatternName('')
                }} 
                className={`${styles.button} ${styles.cancelButton}`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Load Dialog */}
      {showLoadDialog && (
        <div className={styles.dialogOverlay} onClick={() => setShowLoadDialog(false)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <h3>Load Pattern</h3>
            {savedPatterns.length === 0 ? (
              <p className={styles.noPatterns}>No saved patterns yet. Create one and save it!</p>
            ) : (
              <div className={styles.patternList}>
                {savedPatterns.map((pattern) => (
                  <div key={pattern.id} className={styles.patternItem}>
                    <div className={styles.patternInfo}>
                      <div className={styles.patternName}>{pattern.name}</div>
                      {pattern.tempo && (
                        <div className={styles.patternTempo}>{pattern.tempo} BPM</div>
                      )}
                      {pattern.created_at && (
                        <div className={styles.patternDate}>
                          {new Date(pattern.created_at).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    <div className={styles.patternActions}>
                      <button
                        onClick={() => handleLoad(pattern)}
                        className={`${styles.button} ${styles.loadButton}`}
                      >
                        Load
                      </button>
                      <button
                        onClick={() => pattern.id && handleDelete(pattern.id)}
                        className={`${styles.button} ${styles.deleteButton}`}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className={styles.dialogButtons}>
              <button 
                onClick={() => setShowLoadDialog(false)} 
                className={`${styles.button} ${styles.cancelButton}`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={styles.sequencer}>
        <div className={styles.beatNumbers}>
          {Array.from({ length: BEATS_PER_MEASURE }, (_, i) => (
            <div 
              key={i} 
              className={`${styles.beatNumber} ${currentBeat === i && isPlaying ? styles.active : ''}`}
            >
              {i + 1}
            </div>
          ))}
        </div>

        {DRUM_TYPES.map((drumType) => (
          <div key={drumType} className={styles.drumRow}>
            <div className={styles.drumLabel}>{getDrumLabel(drumType)}</div>
            <div className={styles.beatGrid}>
              {patterns[drumType].map((isActive, beatIndex) => (
                <button
                  key={beatIndex}
                  onClick={() => toggleBeat(drumType, beatIndex)}
                  className={`${styles.beatCell} ${
                    isActive ? styles.active : ''
                  } ${currentBeat === beatIndex && isPlaying ? styles.playing : ''}`}
                  aria-label={`${getDrumLabel(drumType)} beat ${beatIndex + 1}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
