import {EditorState, TextSelection} from 'prosemirror-state'
import {EditorView} from 'prosemirror-view'
import {history, undo, redo} from 'prosemirror-history'
import {keymap} from 'prosemirror-keymap'
import {gapCursor} from 'prosemirror-gapcursor'
import {baseKeymap, toggleMark, setBlockType, wrapIn, lift} from 'prosemirror-commands'
import {splitListItem, liftListItem, wrapInList, sinkListItem} from 'prosemirror-schema-list'
import {createElement, Bold, Italic, Underline, Strikethrough, Undo2, Redo2, Link, Unlink, List, ListOrdered, Quote, Image, Table, RemoveFormatting} from 'lucide'
import {schema, clean, openBody, readField, updateFields} from './format.js'

const el = id => document.getElementById(id)
const {nodes, marks} = schema
const toolbar = el('arTools'), dialog = el('arInsert')
const title = el('arTitle'), desc = el('arDesc'), outline = el('arOutline')
const controls = []
let view, model, header, api, mode, timer

function status(text, error = false) {
  el('arStatus').textContent = text
  el('arStatus').classList.toggle('error', error)
}

function resize() {
  for (const field of [title, desc]) {
    field.style.height = 'auto'
    field.style.height = field.scrollHeight + 'px'
  }
}

function focusMode(on) {
  el('arWriter').classList.toggle('focused', on)
  el('arExpand').textContent = on ? 'Exit focus' : 'Focus mode'
  resize()
}
el('arExpand').onclick = () => focusMode(!el('arWriter').classList.contains('focused'))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !dialog.open && view) focusMode(false)
})
window.addEventListener('resize', () => { if (view) resize() })

function refresh() {
  const {doc} = view.state
  const count = doc.textBetween(0, doc.content.size, ' ').match(/\S+/g)?.length || 0
  el('arCount').textContent = count.toLocaleString() + (count === 1 ? ' word' : ' words')
  outline.replaceChildren(new Option('Jump to section', ''), new Option('Article title', 'title'))
  doc.forEach((node, pos) => {
    if (node.type === nodes.heading) outline.add(new Option(node.textContent, pos + 1))
  })
}
outline.onchange = () => {
  if (outline.value === 'title') {
    el('arScroll').scrollTop = 0
    title.focus()
  } else if (outline.value) {
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, +outline.value)))
    view.focus()
    view.nodeDOM(+outline.value - 1).scrollIntoView({block:'center'})
  }
  outline.selectedIndex = 0
}

function changed() {
  api.invalidate()
  status('Unpublished changes')
  clearTimeout(timer)
  timer = setTimeout(refresh, 240)
}

function serialize() {
  try {
    const content = updateFields(header, {title:title.value.trim(), description:desc.value.trim()}) + model.save(view.state.doc)
    return content
  } catch (e) {
    status(e.message, true)
    return null
  }
}

function review() {
  const content = serialize()
  if (!content) return
  focusMode(false)
  status('Preview ready. Changes are not published.')
  api.review(content)
}
el('arReview').onclick = review
for (const field of [title, desc]) field.oninput = () => {resize(); changed()}

function active(mark) {
  const {selection, storedMarks, doc} = view.state
  return selection.empty ? !!mark.isInSet(storedMarks || selection.$from.marks()) :
    doc.rangeHasMark(selection.from, selection.to, mark)
}
function inside(type) {
  const {$from} = view.state.selection
  for (let depth = $from.depth; depth; depth--) if ($from.node(depth).type === type) return true
  return false
}
function run(command) {
  view.focus()
  return command(view.state, view.dispatch, view)
}
function button(label, icon, command, pressed, caption) {
  const b = document.createElement('button')
  b.type = 'button'
  b.title = label
  b.setAttribute('aria-label',label)
  b.append(createElement(icon,{width:19,height:19,'aria-hidden':true}))
  if (caption) {
    const span = document.createElement('span')
    span.textContent = caption
    b.append(span)
  }
  b.onmousedown = e => e.preventDefault()
  b.onclick = () => run(command)
  controls.push(() => {
    b.disabled = !command(view.state)
    if (pressed) b.setAttribute('aria-pressed', pressed())
  })
  toolbar.append(b)
}
const divider = () => toolbar.append(document.createElement('i'))
button('Undo', Undo2, undo)
button('Redo', Redo2, redo)
divider()
const style = document.createElement('select')
style.setAttribute('aria-label','Paragraph style')
for (const [i, label] of ['Paragraph','Heading 2','Heading 3','Heading 4','Heading 5','Heading 6'].entries())
  style.add(new Option(label, i ? i + 1 : 0))
style.onchange = () => run(style.value === '0' ? setBlockType(nodes.paragraph) : setBlockType(nodes.heading,{level:+style.value}))
toolbar.append(style)
controls.push(() => {
  const parent = view.state.selection.$from.parent
  style.value = parent.attrs.level || 0
  style.disabled = ![nodes.paragraph,nodes.heading].includes(parent.type)
})
for (const [label,icon,mark] of [['Bold',Bold,marks.strong],['Italic',Italic,marks.em],['Underline',Underline,marks.underline],['Strikethrough',Strikethrough,marks.strike]]) {
  button(label,icon,toggleMark(mark),() => active(mark))
}
button('Clear formatting',RemoveFormatting,({selection,tr},dispatch) => {
  if (selection.empty) return false
  if (dispatch) dispatch(tr.removeMark(selection.from,selection.to))
  return true
})
divider()
for (const [label,icon,type] of [['Bullet list',List,nodes.bullet_list],['Numbered list',ListOrdered,nodes.ordered_list],['Quote',Quote,nodes.blockquote]]) {
  button(label,icon,(state,dispatch) => {
    if (inside(nodes.table)) return false
    const quote = type === nodes.blockquote
    const cmd = inside(type) ? (quote ? lift : liftListItem(nodes.list_item)) :
      (quote ? wrapIn(type) : wrapInList(type,{tight:true}))
    return cmd(state,dispatch)
  },() => inside(type))
}
divider()
function insert(kind) {
  return (state,dispatch) => {
    if (kind !== 'link') {
      const replacePicture = state.selection.node?.type === nodes.figure
      if (!state.selection.empty && !replacePicture) return false
      if (inside(nodes.table) || inside(nodes.list_item) || inside(nodes.blockquote)) return false
    }
    if (kind === 'link' && (!state.selection.$from.parent.inlineContent || !state.selection.$from.sameParent(state.selection.$to))) return false
    if (dispatch) openDialog(kind)
    return true
  }
}
button('Insert link',Link,insert('link'),() => active(marks.link))
button('Remove link',Unlink,(state,dispatch) => {
  if (!active(marks.link)) return false
  const {from,to} = linkRange()
  if (dispatch) dispatch(state.tr.removeMark(from,to,marks.link))
  return true
})
button('Insert picture',Image,insert('image'),null,'Image')
button('Insert table',Table,(state,dispatch) => {
  if (!state.selection.empty || inside(nodes.table) || inside(nodes.list_item) || inside(nodes.blockquote)) return false
  if (dispatch) {
    const row = type => nodes.row.create(null, [type.create(),type.create(),type.create()])
    const tr = state.tr.replaceSelectionWith(nodes.table.create(null,[row(nodes.header),row(nodes.cell),row(nodes.cell)]))
    const start = tr.mapping.map(state.selection.from, -1)
    const pos = tr.doc.resolve(start).parent.isTextblock ? start + 1 : start
    if (pos < tr.doc.content.size && tr.doc.nodeAt(pos)?.type === nodes.table) tr.setSelection(TextSelection.create(tr.doc,pos+3))
    dispatch(tr.scrollIntoView())
    status('Tab moves to the next cell and adds rows. Enter leaves the table.')
  }
  return true
},null,'Table')

function linkRange() {
  const {from,to,$from,empty} = view.state.selection
  let range = {from,to}
  $from.parent.forEach((node,offset) => {
    const start = $from.start() + offset
    const mark = marks.link.isInSet(node.marks)
    if (mark && start <= from && start + node.nodeSize >= from)
      range = {from:empty ? start : from,to:empty ? start+node.nodeSize : to,href:mark.attrs.href}
  })
  return range
}
function openDialog(kind) {
  mode = kind
  const image = kind === 'image'
  dialog.querySelector('form').reset()
  const replacing = view.state.selection.node?.type === nodes.figure
  dialog.querySelector('h2').textContent = image ? (replacing ? 'Replace picture and caption' : 'Insert picture') : 'Add or edit a link'
  dialog.querySelector('p').textContent = ''
  el('arFileRow').hidden = el('arCaptionRow').hidden = !image
  el('arLinkRow').hidden = image
  el('arPhoto').required = image
  el('arHref').required = !image
  el('arLabel').textContent = image ? 'Describe the picture for screen readers' : 'Link text'
  if (!image) {
    const {from,to,href} = linkRange()
    el('arText').value = view.state.doc.textBetween(from,to)
    el('arHref').value = href || ''
  }
  dialog.showModal()
}
el('arCancel').onclick = () => dialog.close()
dialog.onclose = () => view.focus()
dialog.querySelector('form').onsubmit = async event => {
  event.preventDefault()
  const label = el('arText').value.trim()
  const submit = dialog.querySelector('[type=submit]')
  const error = dialog.querySelector('p')
  if (!label) {error.textContent = 'Enter a description or link text.'; return}
  try {
    const {doc} = view.state
    let tr = view.state.tr
    if (mode === 'link') {
      const href = el('arHref').value.trim()
      if (!/^(https?:\/\/[^/]|\/(?!\/)|#|mailto:)/i.test(href) || /[\s<>"\\]/.test(href))
        throw Error('Use a website address, a local path, a section link or mailto:.')
      const {from,to} = linkRange()
      if (doc.textBetween(from,to) !== label) tr.insertText(label,from,to)
      tr.addMark(from,from+label.length,marks.link.create({href}))
    } else {
      submit.disabled = el('arCancel').disabled = true
      dialog.oncancel = e => e.preventDefault()
      error.textContent = 'Preparing picture…'
      const img = await api.toWebp(el('arPhoto').files[0])
      if (img.bytes > 200 * 1024) throw Error('Choose a smaller picture.')
      const src = '/assets/articles/editor/' + crypto.randomUUID() + '.webp'
      api.images[src] = img
      const figure = document.createElement('figure')
      figure.className = 'article-illustration'
      const photo = document.createElement('img')
      photo.setAttribute('src',src)
      Object.assign(photo,{alt:label,width:img.w,height:img.h,loading:'lazy',decoding:'async'})
      figure.append(photo)
      const caption = el('arCaption').value.trim()
      if (caption) {
        const text = document.createElement('figcaption')
        text.textContent = caption
        figure.append(text)
      }
      tr = view.state.tr
      tr.replaceSelectionWith(nodes.figure.create({html:figure.outerHTML}))
    }
    view.dispatch(tr.scrollIntoView())
    dialog.close()
  } catch (e) {error.textContent = e.message}
  finally {submit.disabled = el('arCancel').disabled = false; dialog.oncancel = null}
}

function pictures(container) {
  for (const img of container.querySelectorAll('img')) {
    const stored = api.images[img.getAttribute('src')]
    if (stored) img.src = 'data:image/webp;base64,' + stored.data
  }
}

// Cells contain inline text only. Tab moves along the grid and grows it at the end.
function moveCell(direction) {
  return (state, dispatch) => {
    const {$from} = state.selection
    if (!inside(nodes.table) || ![nodes.header,nodes.cell].includes($from.parent.type)) return false
    const table = $from.node(-2), positions = []
    const start = $from.start(-2)
    table.descendants((node, offset) => {
      if (node.type === nodes.cell || node.type === nodes.header) positions.push(start + offset + 1)
    })
    let target = positions[positions.indexOf($from.start()) + direction]
    const tr = state.tr
    if (!target && direction > 0) {
      const row = nodes.row.create(null, Array.from({length:table.firstChild.childCount}, () => nodes.cell.create()))
      tr.insert($from.end(-2), row)
      target = $from.end(-2) + 2
    }
    if (!target) return false
    if (dispatch) dispatch(tr.setSelection(TextSelection.create(tr.doc, target)).scrollIntoView())
    return true
  }
}
function leaveTable(state,dispatch) {
  if (!inside(nodes.table)) return false
  const pos = state.selection.$from.after(-2)
  const tr = state.tr.insert(pos,nodes.paragraph.create())
  if (dispatch) dispatch(tr.setSelection(TextSelection.create(tr.doc,pos+1)).scrollIntoView())
  return true
}

function load(content, read, callbacks) {
  clearTimeout(timer)
  view?.destroy()
  view = null
  api = callbacks
  el('arWriter').hidden = true
  if (!read.ok) return false
  try {
    header = content.slice(0,content.length-read.body.length)
    model = openBody(read.body)
    for (const [input,key] of [[title,'title'],[desc,'description']]) {
      const line = read.front.match(new RegExp('^'+key+':[ \\t]*(.*)$','m'))
      input.value = line ? readField(line[1].trim()) : ''
    }
    const state = EditorState.create({doc:model.doc, plugins:[
      history(),gapCursor(),keymap({Tab:moveCell(1),'Shift-Tab':moveCell(-1),Enter:leaveTable}),keymap({
        'Mod-z':undo,'Mod-y':redo,'Mod-Shift-z':redo,'Mod-b':toggleMark(marks.strong),
        'Mod-i':toggleMark(marks.em),'Mod-u':toggleMark(marks.underline),'Mod-k':insert('link'),
        Enter:splitListItem(nodes.list_item),Tab:sinkListItem(nodes.list_item),'Shift-Tab':liftListItem(nodes.list_item)
      }),keymap(baseKeymap)
    ]})
    el('arWriter').hidden = false
    view = new EditorView(el('arCanvas'),{
      state,attributes:{class:'article article--notes',role:'textbox','aria-label':'Article body','aria-multiline':'true',spellcheck:'true'},
      nodeViews:{figure(node) {
        const dom = nodes.figure.spec.toDOM(node)
        pictures(dom)
        return {dom}
      }},
      // Paste readable paragraphs without Word styles, remote pictures or active HTML.
      handleDOMEvents:{
        click(_view,event) {
          if (event.target.closest('a')) {event.preventDefault(); return true}
          return false
        },
        paste(view,event) {
          event.preventDefault()
          const text = event.clipboardData?.getData('text/plain')
          if (text) view.pasteText(text)
          else status('Use the Image button to insert a picture.')
          return true
        },
        drop:(_view,e) => {e.preventDefault(); return true}
      },
      dispatchTransaction(tr) {
        this.updateState(this.state.apply(tr))
        update()
        if (tr.docChanged) changed()
      }
    })
    el('arScroll').scrollTop = 0
    resize()
    update()
    refresh()
    status('Select text to format it. Paste adds plain text.')
    return true
  } catch (error) {
    console.warn('Visual editing unavailable',error)
    el('arWriter').hidden = true
    return false
  }
}
function update() {
  for (const sync of controls) sync()
  view.dom.classList.toggle('empty',view.state.doc.content.size === 2 && view.state.doc.firstChild.type === nodes.paragraph)
}
window.articleEditor = {load, serialize, clean, pictures, review, status}
