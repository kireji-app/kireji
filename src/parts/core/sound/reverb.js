const revWet = Sound.context.createGain()
revWet.gain.value = GAIN
revWet.connect(Sound.output)

const reverbIn = Sound.context.createConvolver()
const length = Math.floor(Sound.context.sampleRate * DURATION)
reverbIn.buffer = Sound.context.createBuffer(2, length, Sound.context.sampleRate)
for (let channel = 0; channel < 2; channel++) {
 const channelData = reverbIn.buffer.getChannelData(channel)
 for (let i = 0; i < length; i++)
  channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, DECAY)
}
reverbIn.connect(revWet)

return reverbIn