import { useSharedStore } from '../stores/sharedStore'

export type SoundName = 'whistle' | 'coins' | 'camera' | 'cheer' | 'boo' | 'fanfare' | 'click' | 'ping'

let ctx: AudioContext | null = null

const getContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!ctx) ctx = new Ctor()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

const masterGain = (ac: AudioContext, volume: number): GainNode => {
  const g = ac.createGain()
  g.gain.value = volume
  g.connect(ac.destination)
  return g
}

const tone = (ac: AudioContext, out: AudioNode, freq: number, start: number, dur: number, type: OscillatorType, peak = 0.4) => {
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(peak, start + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(g).connect(out)
  osc.start(start)
  osc.stop(start + dur + 0.02)
  return osc
}

const noiseBuffer = (ac: AudioContext, seconds: number): AudioBuffer => {
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * seconds), ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return buffer
}

const noise = (
  ac: AudioContext,
  out: AudioNode,
  start: number,
  dur: number,
  filterFreq: number,
  peak: number,
  type: BiquadFilterType = 'bandpass',
) => {
  const src = ac.createBufferSource()
  src.buffer = noiseBuffer(ac, dur)
  const filter = ac.createBiquadFilter()
  filter.type = type
  filter.frequency.value = filterFreq
  filter.Q.value = 0.8
  const g = ac.createGain()
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(peak, start + dur * 0.25)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  src.connect(filter).connect(g).connect(out)
  src.start(start)
  src.stop(start + dur)
}

const SOUNDS: Record<SoundName, (ac: AudioContext, out: AudioNode, t: number) => void> = {
  whistle: (ac, out, t) => {
    // Apito: tom agudo com trinado
    const osc = tone(ac, out, 2900, t, 0.55, 'sine', 0.35)
    const lfo = ac.createOscillator()
    const lfoGain = ac.createGain()
    lfo.frequency.value = 28
    lfoGain.gain.value = 160
    lfo.connect(lfoGain).connect(osc.frequency)
    lfo.start(t)
    lfo.stop(t + 0.56)
  },
  coins: (ac, out, t) => {
    ;[1568, 2093, 2637].forEach((f, i) => tone(ac, out, f, t + i * 0.07, 0.25, 'triangle', 0.25))
  },
  camera: (ac, out, t) => {
    noise(ac, out, t, 0.08, 4000, 0.5, 'highpass')
    noise(ac, out, t + 0.1, 0.12, 2500, 0.35, 'highpass')
  },
  cheer: (ac, out, t) => {
    noise(ac, out, t, 1.6, 1200, 0.45)
    noise(ac, out, t + 0.2, 1.3, 2200, 0.25)
  },
  boo: (ac, out, t) => {
    const osc = tone(ac, out, 180, t, 1.1, 'sawtooth', 0.15)
    osc.frequency.linearRampToValueAtTime(120, t + 1.1)
    noise(ac, out, t, 1.1, 300, 0.25, 'lowpass')
  },
  fanfare: (ac, out, t) => {
    ;[523, 659, 784, 1047].forEach((f, i) => tone(ac, out, f, t + i * 0.11, i === 3 ? 0.5 : 0.18, 'square', 0.12))
  },
  click: (ac, out, t) => {
    tone(ac, out, 900, t, 0.05, 'square', 0.08)
  },
  // Notificação discreta do celular: dois toques suaves, bem mais baixos que o resto.
  ping: (ac, out, t) => {
    tone(ac, out, 1318, t, 0.14, 'sine', 0.1)
    tone(ac, out, 1760, t + 0.1, 0.22, 'sine', 0.08)
  },
}

export const playSound = (name: SoundName): void => {
  const { soundEnabled, volume } = useSharedStore.getState()
  if (!soundEnabled || volume <= 0) return
  try {
    const ac = getContext()
    if (!ac) return
    SOUNDS[name](ac, masterGain(ac, volume), ac.currentTime + 0.01)
  } catch {
    // Áudio é opcional: navegadores sem Web Audio simplesmente ficam em silêncio.
  }
}
