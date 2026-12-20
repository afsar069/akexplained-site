import {Schema} from 'prosemirror-model'
import {schema as basic, MarkdownParser, MarkdownSerializer, defaultMarkdownParser, defaultMarkdownSerializer} from 'prosemirror-markdown'
import purify from 'dompurify'

export const clean = html => purify.sanitize(html, {
  ALLOWED_TAGS: 'aside cite p br em i strong b u s del h2 h3 h4 h5 h6 blockquote a ul ol li hr pre code table thead tbody tr td th figure figcaption picture img source span sup sub'.split(' '),
  ALLOWED_ATTR: 'href title class alt src srcset loading width height decoding start media sizes type'.split(' '),
  ALLOW_DATA_ATTR: false
})

const cell = tag => ({
  content: 'inline*', isolating: true,
  attrs: {align: {default: ''}},
  toDOM: node => [tag, {style: node.attrs.align}, 0]
})

export const schema = new Schema({
  nodes: basic.spec.nodes.append({
    table: {group:'block', content:'row+', isolating:true, toDOM: () => ['table', ['tbody', 0]]},
    row: {content:'header+ | cell+', toDOM: () => ['tr', 0]},
    header: cell('th'), cell: cell('td'),
    study: {
      group:'block', atom:true, attrs:{html:{}},
      toDOM(node) {
        const box = document.createElement('div')
        box.className = 'writer-study'
        box.innerHTML = clean(node.attrs.html)
        return box
      }
    },
    figure: {
      group:'block', atom:true, attrs:{html:{}},
      toDOM(node) {
        const box = document.createElement('div')
        box.className = 'writer-picture'
        box.innerHTML = clean(node.attrs.html)
        return box
      }
    }
  }),
  marks: basic.spec.marks.append({
    underline: {toDOM: () => ['u', 0]},
    strike: {toDOM: () => ['s', 0]}
  })
})

const cellRule = block => ({block, getAttrs: token => ({align: token.attrGet('style') || ''})})
const rules = {
  ...defaultMarkdownParser.tokens,
  table: {block:'table'}, tr: {block:'row'}, thead: {ignore:true}, tbody: {ignore:true},
  th: cellRule('header'), td: cellRule('cell'),
  s: {mark:'strike'}, u: {mark:'underline'},
  study_block: {node:'study',getAttrs: token => ({html:token.content.trimEnd()})},
  html_block: {node:'figure', getAttrs(token) {
    if (!/^<figure\b[^>]*>[\s\S]*<\/figure>\s*$/i.test(token.content)) throw Error('Unsupported HTML block')
    return {html: token.content.trimEnd()}
  }}
}

const parser = new MarkdownParser(schema, {
  parse(text, env) {
    const tokens = window.markdownit({html:true}).parse(text, env)
    if (env.references) throw Error('Reference links require source editing')
    env.blocks = tokens.filter(t => t.level === 0 && t.map && t.nesting >= 0)
    for (const token of tokens) {
      if (token.type === 'html_block' && /^<aside class="ak-study ak-study--[a-z]+">[\s\S]*<\/aside>\s*$/.test(token.content))
        token.type = 'study_block'
      for (const child of token.children || []) {
        if (child.type !== 'html_inline') continue
        const tag = /^<(\/?)(u|strong|em|s)>$/i.exec(child.content)
        if (!tag) throw Error('Unsupported inline markup')
        child.type = tag[2].toLowerCase() + (tag[1] ? '_close' : '_open')
      }
    }
    return tokens
  }
}, rules)

function table(state, node) {
  node.forEach((row, _, index) => {
    const cells = [], dividers = []
    row.forEach(cell => {
      const p = schema.nodes.paragraph.create(null, cell.content)
      const text = writer.serialize(schema.nodes.doc.create(null, p))
      if (text.includes('\n')) throw Error('Keep each table cell on a single line.')
      cells.push(text.replace(/\|/g, '\\|'))
      const a = cell.attrs.align
      dividers.push(a.endsWith('center') ? ':---:' : a.endsWith('right') ? '---:' : a.endsWith('left') ? ':---' : '---')
    })
    state.write('| ' + cells.join(' | ') + ' |\n')
    if (!index) state.write('|' + dividers.join('|') + '|\n')
  })
  state.closeBlock(node)
}

const htmlMark = tag => ({open:'<' + tag + '>', close:'</' + tag + '>', mixable:true})
const makeWriter = extra => new MarkdownSerializer({
  ...defaultMarkdownSerializer.nodes,
  text(state, node, parent, index) {
    // Markdown also accepts 1) as a list marker. Escape it only in literal text.
    const prefix = index === 0 && /^( {0,3}\d{1,9})\)(?=\s|$)/.exec(node.text)
    if (!prefix) return defaultMarkdownSerializer.nodes.text(state, node, parent, index)
    state.text(prefix[1] + '\\)', false)
    state.text(node.text.slice(prefix[0].length))
  },
  table,
  study(state, node) { state.write(node.attrs.html); state.closeBlock(node) },
  figure(state, node) { state.write(node.attrs.html); state.closeBlock(node) }
}, {
  ...defaultMarkdownSerializer.marks,
  underline: htmlMark('u'), strike: htmlMark('s'), ...extra
}, {escapeExtraCharacters:/[<&]/g})

const writer = makeWriter({})
// Asterisks next to punctuation or inside words can be ambiguous in Markdown.
const fallback = makeWriter({strong:htmlMark('strong'), em:htmlMark('em')})

function writeBlock(node) {
  if (node.type === schema.nodes.paragraph && !node.content.size) return ''
  const doc = schema.nodes.doc.create(null, node)
  for (const codec of [writer, fallback]) {
    const text = codec.serialize(doc).trimEnd()
    if (equivalent(parser.parse(text), doc)) return text
  }
  throw Error('Check the formatting near “' + node.textContent.slice(0, 45) + '”. Clear formatting or undo the last change.')
}

// Ignore only spacing that Markdown collapses and list compactness.
function equivalent(a, b) {
  if (a.eq(b)) return true
  function normalize(doc) {
    return JSON.stringify(doc.toJSON(), (key, value) => {
      if (key === 'tight') return undefined
      if (key === 'text') return value.replace(/\s+/g, ' ').trim()
      return value
    })
  }
  return normalize(a) === normalize(b)
}

export function openBody(body) {
  const env = {}
  const doc = parser.parse(body, env)
  doc.check()
  const lines = body.split('\n')
  const cache = new WeakMap()
  if (body.trim() && env.blocks.length !== doc.childCount) throw Error('Unrecognised section')
  doc.forEach((node, _, index) => {
    if (!env.blocks[index]) return
    const [start, end] = env.blocks[index].map
    cache.set(node, lines.slice(start, end).join('\n').trimEnd())
  })
  return {doc, save(current) {
    if (doc.eq(current)) return body
    // Retain even the original blank lines when editing within existing blocks.
    let aligned = env.blocks.length === current.childCount && current.childCount === doc.childCount
    if (aligned) current.forEach((node, _, i) => { if (node.type !== doc.child(i).type) aligned = false })
    if (aligned) {
      const output = lines.slice()
      for (let i = current.childCount - 1; i >= 0; i--) {
        const node = current.child(i)
        if (node.eq(doc.child(i))) continue
        const [start,end] = env.blocks[i].map
        let stop = end
        while (stop > start && !lines[stop-1]?.trim()) stop--
        if (!cache.has(node)) cache.set(node, writeBlock(node))
        output.splice(start,stop-start,cache.get(node))
      }
      return output.join('\n')
    }
    const parts = []
    current.forEach(node => {
      if (!cache.has(node)) cache.set(node, writeBlock(node))
      if (cache.get(node)) parts.push(cache.get(node))
    })
    return '\n\n' + parts.join('\n\n') + '\n'
  }}
}

export function readField(value) {
  if (value.startsWith('"')) return JSON.parse(value)
  if (value.startsWith("'")) return value.slice(1,-1).replaceAll("''", "'")
  if (/^[>|]/.test(value)) throw Error('Multiline metadata')
  return value
}

export function updateFields(header, values) {
  for (const [key, value] of Object.entries(values)) {
    const pattern = new RegExp('^' + key + ':[ \\t]*(.*)$', 'm')
    const match = pattern.exec(header)
    if (match && readField(match[1].trim()) === value) continue
    const line = key + ': ' + JSON.stringify(value)
    header = match ? header.replace(pattern, () => line) : header.replace(/\n---$/, () => '\n' + line + '\n---')
  }
  return header
}
