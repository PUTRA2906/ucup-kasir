import { parse, compileTemplate, compileScript } from '@vue/compiler-sfc'
import fs from 'node:fs'
const files = process.argv.slice(2)
let bad = 0
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8')
  const { descriptor, errors } = parse(src, { filename: f })
  if (errors.length) { console.log('PARSE', f, errors.map(e=>e.message)); bad++; continue }
  try {
    const script = compileScript(descriptor, { id: f })
    const t = compileTemplate({ source: descriptor.template.content, filename: f, id: f, compilerOptions: { bindingMetadata: script.bindings } })
    if (t.errors.length) { console.log('TEMPLATE', f, t.errors.map(e=>String(e.message||e))); bad++ }
  } catch (e) { console.log('ERR', f, e.message); bad++ }
}
console.log(bad === 0 ? 'ALL OK' : `${bad} file(s) with errors`)
