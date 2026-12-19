import type { MeadowCue } from '~/scene/controls'
import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

// Slowly vary the colour of stereo noise to suggest wind moving through grass.
function breeze(ctx: AudioContext, output: GainNode) {
  const buffer = ctx.createBuffer(2, 6 * 24000, 24000)
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  }

  const wind = new AudioBufferSourceNode(ctx, { buffer, loop: true })
  const bassCut = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 130 })
  const softness = new BiquadFilterNode(ctx, { frequency: 560, Q: -4 })
  const gust = new OscillatorNode(ctx, { frequency: 0.09 })
  gust.connect(new GainNode(ctx, { gain: 170 })).connect(softness.frequency)
  wind.connect(bassCut).connect(softness).connect(output)
  gust.start()
  wind.start()
  return softness.frequency
}

function chirp(ctx: AudioContext, output: GainNode, night: boolean) {
  const pan = new StereoPannerNode(ctx, { pan: Math.random() * 1.2 - 0.6 })
  pan.connect(output)
  const pitch = (night ? 3200 : 1700) * (1 + Math.random() * 0.25)
  const count = night ? 5 : 2 + Math.floor(Math.random() * 2)
  let start = ctx.currentTime + 0.02

  for (let i = 0; i < count; i++) {
    const duration = night ? 0.035 : 0.1 + Math.random() * 0.09
    const end = start + duration
    const tone = new OscillatorNode(ctx)
    const envelope = new GainNode(ctx, { gain: 0 })
    tone.frequency.setValueAtTime(pitch, start)
    tone.frequency.exponentialRampToValueAtTime(pitch * (night ? 1.04 : 1.35), start + duration * 0.6)
    tone.frequency.exponentialRampToValueAtTime(pitch * (night ? 1 : 0.9 + Math.random() * 0.4), end)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(night ? 0.025 : 0.065, start + duration * 0.22)
    envelope.gain.exponentialRampToValueAtTime(0.0001, end)
    tone.connect(envelope).connect(pan)
    tone.start(start)
    tone.stop(end)
    start = end + (night ? 0.021 : 0.05 + Math.random() * 0.1)
  }
}

export function useMeadowSound(isNight: Ref<boolean>) {
  const enabled = ref(true)
  let ctx: AudioContext | undefined
  let volume: GainNode | undefined
  let cutoff: AudioParam
  let timer: number | undefined

  function call() {
    if (ctx?.state !== 'running' || !volume || !enabled.value || document.hidden) return
    chirp(ctx, volume, isNight.value)
    const interval = isNight.value ? 2500 : 6000
    timer = window.setTimeout(call, interval * (1 + Math.random()))
  }

  // A browser may keep the context suspended until the first user gesture.
  function unlock() {
    if (enabled.value && !document.hidden && ctx?.state === 'suspended') {
      void ctx.resume().catch(() => { /* Retry on the next interaction. */ })
    }
  }

  function sync() {
    if (!ctx) return
    window.clearTimeout(timer)
    if (!enabled.value || document.hidden) {
      if (ctx.state === 'running') {
        volume?.gain.setTargetAtTime(0, ctx.currentTime, 0.04)
        timer = window.setTimeout(() => ctx?.suspend(), 300)
      }
      return
    }
    if (ctx.state !== 'running') return unlock()
    if (!volume) {
      volume = new GainNode(ctx, { gain: 0 })
      volume.connect(ctx.destination)
      cutoff = breeze(ctx, volume)
    }
    cutoff.setTargetAtTime(isNight.value ? 410 : 560, ctx.currentTime, 0.5)
    volume.gain.setTargetAtTime(0.065, ctx.currentTime, 0.25)
    timer = window.setTimeout(call, 1500)
  }

  function toggle() {
    if (!ctx) return
    enabled.value = !enabled.value
    sync()
  }

  onMounted(() => {
    if (!window.AudioContext) {
      enabled.value = false
      return
    }
    ctx = new AudioContext()
    ctx.onstatechange = () => {
      if (ctx?.state === 'running') sync()
    }
    if (ctx.state === 'running') sync()
    window.addEventListener('click', unlock)
    window.addEventListener('keydown', unlock)
    document.addEventListener('visibilitychange', sync)
  })
  watch(isNight, sync)
  onBeforeUnmount(() => {
    if (!ctx) return
    window.clearTimeout(timer)
    window.removeEventListener('click', unlock)
    window.removeEventListener('keydown', unlock)
    document.removeEventListener('visibilitychange', sync)
    ctx.onstatechange = null
    void ctx.close()
  })

  // Short noise transients and the case resonance share the ambient sound switch.
  function play(cue:MeadowCue){
    if(ctx?.state !== 'running' || !volume || !enabled.value || document.hidden)return
    const start=ctx.currentTime
    if(cue==='brush'){
      cutoff.setTargetAtTime(isNight.value?890:1240,start,.055)
      cutoff.setTargetAtTime(isNight.value?410:560,start+.07,.22)
      return
    }
    const drive=cue==='drive'
    const key=cue==='key'
    const pitch=drive?420:cue==='mouse'?3100:key?1800:680
    const duration=drive?.25:.069
    const samples=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate)
    const noise=samples.getChannelData(0)
    for(let i=0;i<noise.length;i++) {
      const t=i/ctx.sampleRate
      noise[i]=(Math.random()*2-1)*(Math.exp(-t*102)+
        (drive?.36+.3*Math.sin(157*t):0)+(t>duration-.03?.67*Math.exp(-(t-duration+.03)*197):0))
    }
    const source=new AudioBufferSourceNode(ctx,{buffer:samples})
    const filter=new BiquadFilterNode(ctx,{type:'bandpass',frequency:pitch*(1+Math.random()*.09),Q:1})
    const gain=new GainNode(ctx,{gain:drive?1.38:1.65})
    source.connect(filter).connect(gain).connect(volume)
    source.start(start)
    if(cue==='power'){
      const note=new OscillatorNode(ctx,{frequency:583})
      const envelope=new GainNode(ctx,{gain:.125})
      envelope.gain.exponentialRampToValueAtTime(.0001,start+.29)
      note.connect(envelope).connect(volume)
      note.start(start)
      note.stop(start+.3)
    }
  }
  return { enabled, toggle, play }
}
