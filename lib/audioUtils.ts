// Audio generation utilities using Web Audio API

export function generateKick(audioContext: AudioContext): void {
  const oscillator = audioContext.createOscillator()
  const gainNode = audioContext.createGain()
  
  oscillator.connect(gainNode)
  gainNode.connect(audioContext.destination)
  
  oscillator.frequency.setValueAtTime(60, audioContext.currentTime)
  oscillator.frequency.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
  
  gainNode.gain.setValueAtTime(1, audioContext.currentTime)
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
  
  oscillator.start(audioContext.currentTime)
  oscillator.stop(audioContext.currentTime + 0.5)
}

export function generateSnare(audioContext: AudioContext): void {
  const oscillator = audioContext.createOscillator()
  const gainNode = audioContext.createGain()
  const noise = audioContext.createBufferSource()
  const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 0.2, audioContext.sampleRate)
  const noiseOutput = noiseBuffer.getChannelData(0)
  
  // Generate white noise
  for (let i = 0; i < noiseOutput.length; i++) {
    noiseOutput[i] = Math.random() * 2 - 1
  }
  
  noise.buffer = noiseBuffer
  noise.connect(gainNode)
  
  oscillator.type = 'triangle'
  oscillator.frequency.setValueAtTime(100, audioContext.currentTime)
  oscillator.connect(gainNode)
  
  gainNode.connect(audioContext.destination)
  
  gainNode.gain.setValueAtTime(0.7, audioContext.currentTime)
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2)
  
  oscillator.start(audioContext.currentTime)
  oscillator.stop(audioContext.currentTime + 0.2)
  noise.start(audioContext.currentTime)
  noise.stop(audioContext.currentTime + 0.2)
}

export function generateHiHat(audioContext: AudioContext): void {
  const fundamental = 40
  const ratios = [2, 3, 4.16, 5.43, 6.79, 8.21]
  
  ratios.forEach((ratio) => {
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    const bandpass = audioContext.createBiquadFilter()
    
    oscillator.connect(bandpass)
    bandpass.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    bandpass.type = 'bandpass'
    bandpass.frequency.value = 10000
    bandpass.Q.value = 0.5
    
    oscillator.type = 'square'
    oscillator.frequency.value = fundamental * ratio
    
    gainNode.gain.setValueAtTime(1 / ratios.length, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.05)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.05)
  })
}

export function generateCymbal(audioContext: AudioContext): void {
  const fundamental = 200
  const ratios = [1, 1.342, 1.231, 1.653, 1.952, 2.152, 2.520, 2.923, 3.235]
  
  ratios.forEach((ratio) => {
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    const bandpass = audioContext.createBiquadFilter()
    
    oscillator.connect(bandpass)
    bandpass.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    bandpass.type = 'bandpass'
    bandpass.frequency.value = 8000
    bandpass.Q.value = 0.5
    
    oscillator.type = 'square'
    oscillator.frequency.value = fundamental * ratio
    
    gainNode.gain.setValueAtTime(0.5 / ratios.length, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.3)
  })
}

