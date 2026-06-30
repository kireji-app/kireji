define(Sound, {
 Wave: {
  value: class Wave {

   #deltaStartTime = null
   #deltaEndTime = null

   play(startTime) {

    if (this.oscillator) {

     if (startTime === undefined)
      return

     this.stop(false)
    }

    // Across plays, these maintain the state the user set them in most recently.
    this.tone ??= 69
    this.type ??= 'triangle'
    this.decay ??= 0.03
    this.attack ??= 0.02
    this.volume ??= 0.5
    this.release ??= 0.1
    this.sustain ??= 0.3
    this.duration ??= 1
    this.startTime = startTime ?? Sound.now

    let
     endTime,
     skipAttack = false,
     skipDecay = false

    // Define the play window.
    if (!startTime && this.#deltaStartTime !== null) {

     // We are unpausing.
     const elapsedTime = this.duration - (this.#deltaEndTime - this.#deltaStartTime)
     skipAttack = elapsedTime >= this.attack
     skipDecay = elapsedTime >= this.attack + this.decay
     endTime = Sound.now + this.#deltaEndTime
     this.startTime += this.#deltaStartTime
    } else {

     // We are starting anew.
     endTime = this.startTime + this.duration
    }

    // The play window is too short or already passed.
    if (endTime - Sound.now < 0.01)
     return

    // Implement the volume envelope.
    this.envelope = Sound.context.createGain()
    this.envelope.connect(Sound.output)
    if (skipAttack) {
     if (skipDecay) {
      this.envelope.gain.setValueAtTime(this.sustain, Sound.now)
     } else {
      this.envelope.gain.setValueAtTime(this.volume, Sound.now)
      this.envelope.gain.linearRampToValueAtTime(this.sustain, Sound.now + this.decay)
      // TODO: Lerp the decay time.
     }
    } else {
     // TODO: Lerp the attack time.
     this.envelope.gain.setValueAtTime(0, Sound.now)
     this.envelope.gain.setValueAtTime(0, this.startTime)
     this.envelope.gain.linearRampToValueAtTime(this.volume, this.startTime + this.attack)
     this.envelope.gain.linearRampToValueAtTime(this.sustain, this.startTime + this.attack + this.decay)
    }
    // TODO: Lerp the release time.
    this.envelope.gain.setValueAtTime(this.sustain, endTime - this.release)
    this.envelope.gain.linearRampToValueAtTime(0, endTime)

    // Synthesize the sound.
    this.oscillator = Sound.context.createOscillator()
    this.oscillator.connect(this.envelope)
    this.oscillator.type = this.type
    this.oscillator.frequency.value = Sound.toneToFrequency(this.tone)
    this.oscillator.start(this.startTime)
    this.oscillator.stop(endTime + 0.01)
    this.oscillator.onended = () => this.stop(false)
   }

   stop(pause = true) {

    if (!this.oscillator)
     return

    this.#deltaStartTime = pause ? Math.max(0, this.startTime - Sound.now) : null
    this.#deltaEndTime = pause ? (this.startTime + this.duration) - Sound.now : null

    this.envelope.disconnect()
    delete this.envelope

    const oscillator = this.oscillator
    delete this.oscillator

    oscillator.onended = null
    try { oscillator.stop() } catch { }
   }
  }
 }
})