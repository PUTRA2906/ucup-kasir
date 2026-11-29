import fs from 'fs'
import { parse, compileTemplate } from '@vue/compiler-sfc'
const files = process.argv.slice(2)
let bad = 0
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8')
  const { descriptor, errors } = parse(src, { filename: f })
  const errs = [...errors]
  if (descriptor.template) {
    const r = compileTemplate({ source: descriptor.template.content, filename: f, id: 'x' })
    errs.push(...r.errors)
  }
  if (errs.length) { bad++; console.log('FAIL', f); errs.forEach(e => console.log('   ', String(e.message || e))) }
  else console.log('OK  ', f)
}
process.exit(bad ? 1 : 0)
