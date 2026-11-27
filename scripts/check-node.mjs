// Fails fast with a clear message when the wrong Node version is active.
const major = Number(process.versions.node.split('.')[0])
if (major < 26) {
  console.error(`\nThis project needs Node 26 (you have ${process.versions.node}).\nRun:  nvm use   (or: nvm install 26)\n`)
  process.exit(1)
}
