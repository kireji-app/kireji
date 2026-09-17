return /* css */`
body:has(#${thisGLTFGame.domains.join("_")}) {

 &.paused {

  :is(warning-, title-bar, task-bar) {
   z-index: 3000;
   
  }

  &.modern :is(title-bar, task-bar) {
   background-color: var(--bg-mode);
  }
 }

 &:not(.paused) {
  :is(warning-, title-bar, task-bar) {
   visibility: hidden;
  }
 }
}

#${thisGLTFGame.domains.join("_")} {
 touch-action: none;
 ${thisGLTFGame.camera.manifest.smoothCanvas ? "" : `
 image-rendering: pixelated;
 image-rendering: crisp-edges;`}

 body.vintage &>* {
  --d1px: 1px !important;
 }

 body.modern &>* {
  --d1px: min(var(--design-pixel), 2px);
 }

 >#onscreen-canvas {
  position: fixed;
  left: 0;
  top: 0;
  width: 100% !important;
  height: 100% !important;
 }

 world- {
  position: absolute;
  left: 50%;
  top: 50%;
  will-change: transform;
  transform:
   rotate(var(--angle))
   /* */
   translate(calc(var(--d1px) * (var(--x) + var(--map-left))), calc(var(--d1px) * (var(--z) + var(--map-top))))
   /* */
   scale(var(--design-scale));
  transform-origin: 0 0;
  pointer-events: none;
 }

 ui-,
 world- {
  pointer-events: none;
 }

 world->svg,
 ui-:after {
  shape-rendering: crispEdges;
  /* DISABLE * /
  display: none;
  /**/
 }

 world->svg path {
  fill: url(#checkerboard);
  fill-opacity: 50%;
  stroke: red;
  stroke-width: 0.5px;
 }

 world->svg path.current {
  fill-opacity: 100%;
 }

 world->svg #checkerboard {
  fill: var(--bg-mode);
 }

 ui- {
  position: absolute;
  pointer-events: none;
  width: var(--ui-width);
  height: var(--ui-height);
  left: var(--ui-left);
  top: var(--ui-top);
 }

 ui- span:not(.char) {
  display: flex;
  flex-flow: row wrap;
  margin: 0;
  padding: 0;
 }

 .char {
  --cx: 0;
  --cz: 0;
  background-image: var(--abstract-parts--font-png);
  background-size: calc(var(--design-scale) * 128px);
  width: var(--d8px);
  height: var(--d16px);
  background-position: calc(var(--d-8px) * var(--cx)) calc(var(--d-16px) * var(--cz));
  filter: brightness(0);
 }

 body.dark & .char {
  filter: invert(1);
 }

 body:not(.paused) & #pause-menu,
 body.paused & #hud {
  visibility: hidden;
  pointer-events: none;
 }

 body:not(.paused) & {
  height: unset !important;
  width: unset !important;
  position: fixed;
  top: 0;
  bottom: 0;
  right: 0;
  left: 0;
  z-index: 1000;
 }

 :is(#pause-menu, #hud) {
  position: absolute;
  top: 0;
  left: 0;
  width: var(--app-width);
  height: var(--app-height);
 }

 #pause-menu {
  z-index: 2000;
  display: flex;
  flex-flow: column nowrap;
  align-items: center;
  justify-content: center;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(5, 1fr);
  grid-auto-flow: column;
  padding: calc(var(--d16px) + var(--ui-top)) calc(var(--d16px) + var(--ui-left));
  /* Gap must be a in diophantine solution to 4a + 5b = 148
     where b is the final button height. */
  gap: var(--d7px);
  font-family: var(--system-ui);
 }

 @container design (aspect-ratio <=1 / 1) {

  #pause-menu {
   grid-template-columns: 1fr;
   grid-template-rows: 5fr repeat(5, 1fr);
   grid-auto-flow: column;
  }
 }

 @container design (aspect-ratio >1 / 1) {

  #pause-menu>h1 {
   grid-column: 2;
   grid-row: span 5;
   text-align: right;
  }
 }

 #pause-menu>h1 {
  font-size: calc(var(--d1px) * 30);
  padding: 0;
  margin: 0;
  line-height: 1;
  text-align: center;
  align-self: center;
  font-style: oblique;
  font-family: var(--system-ui-mono);
 }

 #pause-menu button {
  font-size: inherit;
  line-height: 1;
  align-self: center;
  height: 100%;
 }


 body.modern & #pause-menu button:hover {
  background-color: var(--accent);
  color: var(--bg);
  opacity: 100%;
 }

 body.modern & #pause-menu button.down {
  background-color: var(--accent-mode);
  color: var(--bg-mode);
 }

 body.modern & #pause-menu button[disabled] {
  pointer-events: none;
  background-color: var(--bg-mode);
  color: var(--bg-un-mode);
 }

 #pause-menu button:empty {
  visibility: hidden;
 }

 body.vintage & #pause-menu {
  background: var(--bg-checker-dpx);
 }

 &,
 body.modern & #pause-menu {
  background: #7777;
 }

 body.dark &,
 body.dark.modern & #pause-menu {
  background: #0007;
 }

 body.light.vintage & #pause-menu {
  --bg-checker-dpx-color: var(--bg-un-mode-er);
 }

 body.vintage & #pause-menu button {
  box-shadow: var(--deep-outset-dpx);
  background-color: var(--bg);
 }

 body.modern & #pause-menu button {
  border-radius: calc(var(--d1px) * 12);
  background-color: var(--accent-mode-est);
  font-size: min(var(--d1px) * 11, 13px);
  opacity: 50%
 }

 body.vintage & #pause-menu button.down {
  box-shadow: var(--deep-inset-dpx);
 }

 #hud {
  --app-width: 100%;
  --app-height: 100%;
  z-index: 1250;
 }

 #reticle {
  position: absolute;
  --reticle-radius: 2px;
  width: calc(var(--reticle-radius) * 2);
  height: calc(var(--reticle-radius) * 2);
  left: calc(50% - var(--reticle-radius));
  top: calc(50% - var(--reticle-radius));
  border-radius: var(--reticle-radius);
  z-index: 1050;
  background-color: #fffa;
 }

 #reticle .label {
  position: absolute;
  width: 8em;
  font-family: var(--system-ui-mono);
  top: 125%;
  left: 125%;
  border-radius: var(--reticle-radius);
  text-align: center;
  background-color: var(--bg);
  color: var(--fg);
  opacity: 0;
 }

 #reticle .label.blinked {
  animation: blinkAndHide 0.75s ease-in-out forwards;
 }

 body.paused & #pause-menu.played {
  opacity: 0;
  animation: fadeIn 1.25s ease-in forwards;
  pointer-events: none;
 }

 #onscreen-canvas:not(.loading) {
  opacity: 0;
  animation: fadeIn 0.75s ease-in forwards;
  pointer-events: none;
 }
}

@keyframes blinkAndHide {

 25% {
  opacity: 1.0;
 }

 50% {
  opacity: 0.2;
 }

 75% {
  opacity: 1.0;
 }

 100% {
  opacity: 0;
  visibility: hidden;
 }
}

@keyframes fadeIn {

 99% {
  opacity: 1;
  pointer-events: none;
 }

 100% {
  opacity: 1;
  pointer-events: all;
 }
}
 `