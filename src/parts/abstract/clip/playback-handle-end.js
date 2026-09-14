const playbackEndBehaviors = {
 autoplay() {
  if ("next" in thisClip)
   thisClip.next()
  else
   thisClip[".."].toggleRID()
 },
 autoplayInto() {
  throw __error('autoPlayInto not implemented yet')
 },
 loop() {
  thisClip.toggleRID()
 }
}

playbackEndBehaviors[thisClip.endOfPlaybackBehavior]()