import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {openBody, readField, updateFields, schema} from './format.js'
const require = createRequire(import.meta.url)
global.window = {markdownit:require('../../assets/markdown-it-14.3.3.js')}
const articles = require('../../_data/notesIndex.js')()
const blank = openBody('')
let tables = 0, pictures = 0, blocks = 0
for (const {url} of articles) {
  const file = readFileSync('../..' + url + 'index.md','utf8')
  const pos = file.indexOf('\n---',3)+4
  const header = file.slice(0,pos), body = file.slice(pos)
  for (const key of ['title','description']) {
    const value = readField(header.match(new RegExp('^'+key+': *(.*)$','m'))[1].trim())
    assert.equal(updateFields(header,{[key]:value}),header)
  }
  const {doc,save} = openBody(body)
  assert.equal(save(doc),body)
  let changed = false
  doc.forEach((node,offset) => {
    if (node.type.name === 'figure') pictures++
    else {
      // Force a fresh serialization, bypassing the original source cache.
      blank.save(schema.nodes.doc.create(null,node))
      blocks++
    }
    if (node.type.name === 'table') tables++
    if (changed || !node.isTextblock || !node.textContent) return
    const next = doc.replace(offset+1,offset+1,schema.nodes.paragraph.create(null,schema.text('Test ')).slice(0,5))
    const result = save(next)
    assert(openBody(result).doc.eq(next),url)
    changed = true
  })
  assert(changed,url)
}
console.log({articles:articles.length,tables,pictures,blocks})
const samples = [
  '| A | B |\n|---|---|\n| Value | *Second* |',
  '- One\n- Two', '1. One\n2. Two', '> First line', '## Heading',
  'Hello **bold** and *italic* and <u>underlined</u> and <s>removed</s>.'
]
for (const sample of samples) {
  const {doc,save} = openBody(sample)
  let pos
  doc.descendants((node,offset)=>{if (node.isText && pos==null) pos = offset})
  const inserted = schema.nodes.paragraph.create(null,schema.text('Test <tag> & ')).slice(0)
  const result = doc.replace(pos,pos,inserted)
  assert(openBody(save(result)).doc.eq(result),sample)
}

// A literal numbered question must not turn into a Markdown list on reload.
for (const question of ['1)', '1) What is poetry?', '23) कविता क्या है?', '1. First', 'Year (2026)']) {
  const doc = schema.nodes.doc.create(null,schema.nodes.paragraph.create(null,schema.text(question)))
  assert(openBody(blank.save(doc)).doc.eq(doc),question)
}
const list = openBody('1) First\n2) Second').doc
assert.equal(list.firstChild.type.name, 'ordered_list')
assert(openBody(blank.save(list)).doc.eq(list))
