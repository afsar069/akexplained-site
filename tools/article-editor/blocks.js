import {createElement, NotebookPen, GraduationCap, BookOpen, UserRound, Quote, CalendarDays, Images, Library, ListChecks} from 'lucide'
import {NodeSelection, TextSelection} from 'prosemirror-state'
import {closeHistory} from 'prosemirror-history'
import {schema, clean} from './format.js'

const types = {
  note:['Important note',NotebookPen,'Note'],
  exam:['Exam point',GraduationCap,'Point to remember'],
  definition:['Definition',BookOpen,'Explanation','Term'],
  writer:['Writer profile',UserRound,'Profile','Writer’s name'],
  quote:['Important quotation',Quote,'Quotation','Author or source'],
  timeline:['Timeline',CalendarDays],
  picture:['Image with text',Images],
  related:['Related articles',Library],
  mcq:['MCQ practice',ListChecks]
}
const el = id => document.getElementById(id)
function element(tag,text,cls) {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (cls) node.className = cls
  return node
}

export function studyBlocks(getView,images) {
  const dialog = el('blockDialog'), form = dialog.querySelector('form')
  const choices = el('blockChoices'), fields = el('blockFields'), error = el('blockError')
  let selected, kind, editing

  function field(parent,label,type,value='') {
    const wrap = element('label',label,'field'), input = element(type)
    input.required = true
    if (type==='textarea') input.rows = 3
    if (type==='select') {
      input.append(new Option('Choose a destination',''),el(kind==='mcq'?'blockQuizzes':'blockNotes').content.cloneNode(true))
    }
    input.value = value
    wrap.append(input)
    parent.append(wrap)
    return input
  }
  function addRow(item) {
    const row = element('div',null,'block-row')
    if (kind==='timeline') {
      field(row,'Date or period','input',item?.querySelector('strong')?.textContent)
      field(row,'Event','input',item?.querySelector('span')?.textContent)
    } else field(row,'Article','select',item?.querySelector('a')?.getAttribute('href'))
    const remove = element('button','Remove')
    remove.type = 'button'
    remove.onclick = () => {
      if (fields.childElementCount===1) return
      row.remove()
      preview()
    }
    row.append(remove)
    fields.append(row)
    preview()
    if (!item) row.querySelector('input,select').focus()
  }
  function createBlock(strict=false) {
    const [label,,body,heading] = types[kind]
    const block = element('aside',null,'ak-study ak-study--'+kind)
    block.append(element('strong',label,'ak-label'))
    const controls = Array.from(fields.querySelectorAll('input,textarea,select'))
    if (strict && controls.some(c=>!c.value.trim())) throw Error('Complete each field before saving.')
    if (body) {
      const text = controls.at(-1).value.trim()
      if (heading && kind!=='quote') block.append(element('strong',controls[0].value.trim(),'ak-title'))
      for (const line of text.split(/\n+/)) if (line.trim()) block.append(element('p',line.trim()))
      if (kind==='quote') block.append(element('cite',controls[0].value.trim()))
    } else if (kind==='timeline') {
      const list = element('ol')
      for (const row of fields.children) {
        const [when,what] = row.querySelectorAll('input')
        const item = element('li')
        item.append(element('strong',when.value.trim()),element('span',what.value.trim()))
        list.append(item)
      }
      block.append(list)
    } else {
      const list = element('ul'), seen = new Set()
      for (const select of controls) {
        if (!select.value) continue
        if (strict && seen.has(select.value)) throw Error('Choose each related article only once.')
        seen.add(select.value)
        const link = element('a',select.selectedOptions[0].text.trim())
        link.setAttribute('href',select.value)
        if (kind==='mcq') block.append(link)
        else {
          const item = element('li')
          item.append(link)
          list.append(item)
        }
      }
      if (kind==='related') block.append(list)
    }
    return block
  }
  function preview() {
    error.textContent = ''
    el('blockPreview').replaceChildren(createBlock())
    for (const row of fields.querySelectorAll('.block-row')) row.querySelector('button').hidden = fields.childElementCount===1
  }
  fields.oninput = preview
  el('blockPreview').onclick = e=>e.preventDefault()
  el('blockAdd').onclick = ()=>addRow()
  function configure(key,old) {
    if (key==='picture') {
      dialog.close()
      images.open(true)
      return
    }
    kind = key
    const [label,,body,heading] = types[key]
    fields.replaceChildren()
    choices.hidden = true
    el('blockHeading').textContent = label
    el('blockSave').textContent = editing ? 'Apply changes' : 'Insert block'
    el('blockRemove').hidden = !editing
    form.querySelector('footer').hidden = el('blockForm').hidden = false
    el('blockAdd').hidden = key!=='timeline' && key!=='related'
    if (body) {
      if (heading) field(fields,heading,'input',old?.querySelector('cite,.ak-title')?.textContent)
      field(fields,body,'textarea',old ? Array.from(old.querySelectorAll('p'),p=>p.textContent).join('\n') : '')
    } else if (key==='mcq') {
      field(fields,'Practice set','select',old?.querySelector('a')?.getAttribute('href'))
    } else if (old) old.querySelectorAll('li').forEach(item=>addRow(item))
    else addRow()
    preview()
    dialog.scrollTop = 0
    fields.querySelector('input,textarea,select')?.focus()
  }
  for (const [key,[label,icon]] of Object.entries(types)) {
    const button = element('button')
    button.type = 'button'
    button.append(createElement(icon,{width:22,height:22,'aria-hidden':true}),label)
    button.onclick = ()=>configure(key)
    choices.append(button)
  }
  function open(selection) {
    selected = selection
    editing = selection.node?.type === schema.nodes.study
    el('blockHeading').textContent = 'Study blocks'
    fields.replaceChildren()
    choices.hidden = false
    form.querySelector('footer').hidden = el('blockForm').hidden = true
    dialog.showModal()
    if (editing) {
      const box = element('div')
      box.innerHTML = clean(selection.node.attrs.html)
      const old = box.firstElementChild
      const key = Object.keys(types).find(k=>old?.classList.contains('ak-study--'+k))
      if (key && key!=='picture') configure(key,old)
      else dialog.close()
    }
  }
  function finish(block) {
    const view = getView()
    const tr = closeHistory(view.state.tr.setSelection(selected))
    if (!block) tr.deleteSelection()
    else {
      const node = schema.nodes.study.create({html:block.outerHTML})
      tr.replaceSelectionWith(node)
      // Leave a writing position after a final block, even in an empty document.
      if (tr.doc.lastChild===node) {
        const end = tr.doc.content.size
        tr.insert(end,schema.nodes.paragraph.create())
        tr.setSelection(TextSelection.create(tr.doc,end+1))
      }
    }
    view.dispatch(tr.scrollIntoView())
    view.dispatch(closeHistory(view.state.tr))
    dialog.close()
    view.focus()
  }
  form.onsubmit = event => {
    event.preventDefault()
    try { finish(createBlock(true)) }
    catch(e) { error.textContent = e.message }
  }
  el('blockCancel').onclick = ()=>dialog.close()
  el('blockRemove').onclick = ()=>{if (confirm('Remove this study block?')) finish(null)}
  return {
    command(state,dispatch) {
      const s = state.selection
      if (s.node?.type !== schema.nodes.study && (!s.empty || s.$from.depth>1 || s.$from.parent.type===schema.nodes.code_block)) return false
      if (dispatch) open(s)
      return true
    },
    click(view,pos,node,nodePos,event) {
      if (node.type!==schema.nodes.study) return false
      event.preventDefault()
      open(NodeSelection.create(view.state.doc,nodePos))
      return true
    }
  }
}
