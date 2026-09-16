define(thisGLTFGame, {
 loading: { value: false, writable: true },
 loadedLevel: { value: null, writable: true },
 depthTexture: { value: null, writable: true },
 disabledSound: { value: null, writable: true },
 uniformBuffer: { value: null, writable: true },
 onscreenContext: { value: null, writable: true },
 offscreenContext: { value: null, writable: true },
 currentTurnSpeed: { value: 0, writable: true },
 msaaColorTexture: { value: null, writable: true },
 canvasSizeChanged: { value: true, writable: true },
 renderPassDefinitions: { value: [] },
})