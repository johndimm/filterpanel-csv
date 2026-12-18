// Next 12 bundles a jsonwebtoken that reads buffer.SlowBuffer, which Node 25
// removed. Restore it as an alias so `next dev` / `next build` start on new
// Node versions. On Node 22 (Vercel, see "engines") this does nothing.
const buffer = require('buffer')
if (!buffer.SlowBuffer) buffer.SlowBuffer = buffer.Buffer
