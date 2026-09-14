#!/usr/bin/env node

const startTime = Date.now()
eval(`${require("fs").readFileSync(require("path").join(__dirname, "lib/scope.js"), "utf-8")};
${require("fs").readFileSync(require("path").join(__dirname, "lib/pack.js"), "utf-8")};`)