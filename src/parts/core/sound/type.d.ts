declare interface ISound
 extends IFacet {

 // Components.
 /** The current time, according to the native audio scheduler. */
 readonly now: number
 /** The ultimate output channel for all audio. */
 readonly output: AudioDestinationNode
 /** Converts a given MIDI tone number to the corresponding frequency in Hz. */
 readonly toneToFrequency(TONE: number): number
 /** Creates a reverb convolver, connects it to the output and returns it. */
 readonly reverb(DURATION: number = 3.5, DECAY: number = 2.0, GAIN: number = 0.44): ConvolverNode

 // Properties.
 readonly context: AudioContext
 /** The `Wave` class creates a synth wave of the given paremeters which can be used and reused to play notes. */
 readonly Wave: typeof SoundWave = SoundWave
}

declare class SoundWave
 extends Instrument {
 constructor(config: Instrument)
 /** The start time for the note to play. */
 readonly start: number = Sound.context.currentTime
 /** The number of seconds the note should play for. */
 readonly duration: number = 1
 /** The MIDI note number (69 is A4 [440hz]). */
 readonly tone: number = 69
 /** The type of wave that should be generated. */
 readonly type: OscillatorType = 'square'
 /** The ramp up time for the volume of the note. */
 readonly attack: number = 0.02
 /** The volume of the note at its attack. */
 readonly volume: number = 0.5
 /** The transition time to reach the sustain volume from the attack volume. */
 readonly decay: number = 0.05
 /** The volume the note will maintain after its attack decays. */
 readonly sustain: number = 0.7
 /** How long it should take for the note to fade off as it approaches its full duration. */
 readonly release: number = 0.1
 /** The frequency (in Hz) of the note. */
 readonly frequency: number

 /** The gain node that will control the note's dynamics. */
 readonly envelope: GainNode
 /** The oscillator node that will sythesize the note. */
 readonly oscillator: OscillatorNode

 /** Pauses the note so that it can be played again later. */
 readonly pause(): void
 /** Plays the note, if it is not already playing. */
 readonly play(): void
}

declare const Sound: ISound
type Sound = T