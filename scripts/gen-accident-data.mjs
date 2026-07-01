import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const html = fs.readFileSync(path.join(__dirname, '../../maps.html'), 'utf8')
const start = html.indexOf('const rawAccidentData = {')
const end = html.indexOf('function parseWKT', start)
const block = html.slice(start, end).trim()

const out = `function parseWKT(wkt) {
  const coordsStr = wkt.replace('MULTILINESTRING ', '').trim()
  const lines = []
  const regex = /\\(([^()]+)\\)/g
  let m
  while ((m = regex.exec(coordsStr)) !== null) {
    lines.push(m[1].split(',').map((p) => p.trim().split(' ').map(Number)))
  }
  return lines
}

${block}

export const accidentGeoJSON = {
  type: 'FeatureCollection',
  features: rawAccidentData.records.map((r) => ({
    type: 'Feature',
    geometry: { type: 'MultiLineString', coordinates: parseWKT(r[1]) },
  })),
}
`

fs.mkdirSync(path.join(__dirname, '../src/data'), { recursive: true })
fs.writeFileSync(path.join(__dirname, '../src/data/accidentData.js'), out)
console.log('accidentData.js written', out.length, 'bytes')
