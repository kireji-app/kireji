return /* html */`<canvas id="onscreen-canvas">
 Your browser does not support the HTML canvas tag.
</canvas>
${Debug.arm === Debug.showDebug ? thisGLTFGame.levels.arm["part.html"] : ""}
<section id=hud>${thisGLTFGame["hud.html"]}</section>
<section id=pause-menu>${thisGLTFGame["pause-menu.html"]}</section>`