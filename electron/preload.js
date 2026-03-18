// Load the @senzing/electron preload script by absolute path
// (sandboxed preloads can't resolve npm packages or use node: prefix)
const path = require("path");
require(path.join(__dirname, "..", "node_modules", "@senzing", "electron", "dist", "preload", "index.js"));
