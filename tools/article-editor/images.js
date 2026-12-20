import {NodeSelection} from 'prosemirror-state'
import {closeHistory} from 'prosemirror-history'
import {schema} from './format.js'

const el = id => document.getElementById(id)
const prefix = 'article-illustration--'
const keys = ['Credit','Source','SourceLabel','Licence','LicenceUrl','ImageNote']
const fields = () => Object.fromEntries(keys.map(key => [key,el('ar'+key).value.trim()]))
const captionText = () => el('arCaption').value.trim().replace(/[\r\n]+/g,' ')
const dataUrl = file => 'data:image/webp;base64,' + file.data

// Parse in an inert template. Never put the original markup into the live dialog.
// Diagrams share the figure node with photographs but are not replaceable images.
function unpack(html) {
  const template = document.createElement('template')
  template.innerHTML = html
  const figure = template.content.firstElementChild
  if (template.content.childElementCount !== 1 || !figure?.matches('figure.article-illustration')) return null
  const img = figure.querySelector(':scope > img')
  const cap = figure.querySelector(':scope > figcaption')
  if (!img || figure.children.length !== (cap ? 2 : 1) || !/^\/assets\/[\w/-]+\.webp$/i.test(img.getAttribute('src'))) return null
  const classes = figure.classList
  const side = classes.contains(prefix+'left') ? 'left' : 'right'
  const layout = classes.contains(prefix+'float') ? side + (classes.contains(prefix+'portrait') ? '-small' : '') : 'full'
  const values = Object.fromEntries(keys.map(key => [key,'']))
  let caption = cap?.textContent.trim() || ''
  if (cap?.querySelector('.image-caption,.image-credit,.image-source,.image-licence,.image-note')) {
    const get = name => cap.querySelector('.image-'+name)
    caption = get('caption')?.textContent || ''
    values.Credit = get('credit')?.textContent || ''
    values.Source = get('source')?.getAttribute('href') || ''
    values.SourceLabel = get('source')?.textContent || ''
    values.Licence = get('licence')?.textContent || ''
    values.LicenceUrl = get('licence')?.getAttribute('href') || ''
    values.ImageNote = get('note')?.textContent || ''
  } else if (cap?.children.length) {
    // Existing articles use caption text, source, credit and sometimes a second licence link.
    const [source, licence] = cap.children
    if (cap.children.length > 2 || !source.matches('a') || (licence && !licence.matches('a'))) return null
    caption = cap.firstChild.nodeType === 3 ? cap.firstChild.textContent.trim() : ''
    values.Source = source.getAttribute('href') || ''
    values.SourceLabel = source.textContent
    const after = (source.nextSibling?.textContent || '').replace(/^\.\s*/, '').trim()
    if (licence) {
      values.Credit = after
      values.Licence = licence.textContent
      values.LicenceUrl = licence.getAttribute('href') || ''
      values.ImageNote = licence.nextSibling?.textContent.trim() || ''
    } else {
      values.Licence = after
      const before = caption.match(/\s+(Public domain\.|CC0\.)$/)
      if (before) {
        values.Licence = before[1]
        caption = caption.slice(0,before.index)
      }
    }
  }
  return {figure,img,layout,caption,values,original:cap?.textContent || '',src:img.getAttribute('src')}
}

function creditUrl(value) {
  if (!value) return
  let url
  try { url = new URL(value) } catch {}
  if (!url || !['http:','https:'].includes(url.protocol) || url.username || url.password)
    throw Error('Use a full http or https address for the source and licence.')
}

function writeCaption(figure, caption, values) {
  creditUrl(values.Source)
  creditUrl(values.LicenceUrl)
  if (values.LicenceUrl && !values.Licence) throw Error('Enter a label for the licence link.')
  if (values.SourceLabel && !values.Source) throw Error('Enter a source link or remove the source label.')
  const cap = document.createElement('figcaption')
  function add(field, text, href) {
    if (!text) return
    const part = document.createElement(href ? 'a' : 'span')
    part.className = 'image-'+field
    part.textContent = text
    if (href) {
      part.setAttribute('href',href)
      part.target = '_blank'
      part.rel = 'noopener'
    }
    if (cap.childNodes.length && !/^[,;.]/.test(text)) cap.append(' ')
    cap.append(part)
  }
  add('caption',caption)
  add('credit',values.Credit)
  if (values.Source) {
    add('source',values.SourceLabel || 'Source',values.Source)
    if (values.Licence) cap.append('.')
  }
  add('licence',values.Licence,values.LicenceUrl)
  add('note',values.ImageNote)
  const original = figure.querySelector('figcaption')
  if (!cap.childNodes.length) original?.remove()
  else if (original) original.replaceWith(cap)
  else figure.append(cap)
}

export function imageManager(getView, getApi, status) {
  const dialog = el('arImageDialog'), gallery = el('arGallery')
  const form = dialog.querySelector('form')
  const preview = el('arPicturePreview'), file = el('arPhoto')
  const layout = el('arLayout'), apply = el('arApplyPhoto')
  let current, selected, upload, generation = 0
  const isPicture = node => node?.type === schema.nodes.figure && /<img\b/i.test(node.attrs.html)
  const source = info => {
    const cached = getApi().images[info.src]
    return cached ? dataUrl(cached) : info.src
  }

  function refresh() {
    let count = 0
    getView().state.doc.forEach(node => { if (isPicture(node)) count++ })
    el('arManage').textContent = 'Images (' + count + ')'
  }
  el('arManage').onclick = () => {
    const grid = el('arGrid')
    grid.replaceChildren()
    const view = getView()
    view.state.doc.forEach((node,pos) => {
      if (!isPicture(node)) return
      const info = unpack(node.attrs.html)
      if (!info) return
      const button = document.createElement('button')
      const img = document.createElement('img')
      img.alt = ''
      img.src = source(info)
      const text = document.createElement('span')
      text.textContent = info.caption || info.img.alt || 'Image '+(grid.childElementCount+1)
      button.append(img,text)
      button.onclick = () => {
        gallery.close()
        select(view,pos)
      }
      grid.append(button)
    })
    if (!grid.childElementCount) grid.textContent = 'No editable pictures yet.'
    gallery.showModal()
    gallery.scrollTop = 0
  }
  el('arGalleryClose').onclick = () => gallery.close()

  function select(view,pos) {
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc,pos)).scrollIntoView())
    open()
  }
  function click(view,_pos,node,nodePos,event) {
    if (!isPicture(node) || event.target.closest('a')) return false
    select(view,nodePos)
    return true
  }
  function changedCredits() {
    const values = fields()
    return current && keys.some(key => values[key] !== current.values[key])
  }
  function checkAttribution() {
    const review = !!current && (changedCredits() || !!upload) &&
      (current.original || keys.some(key => current.values[key]))
    el('arAttribution').hidden = !review
    el('arConfirmCredit').checked = false
  }
  el('arCredits').oninput = checkAttribution
  layout.onchange = () => {
    el('arLayoutHint').textContent = layout.value === 'full'
      ? 'Fills the reading column without cropping.'
      : 'Place before a paragraph. The image stacks above the text on phones.'
  }

  function show(photo, summary) {
    if (photo) preview.src = photo
    else preview.removeAttribute('src')
    preview.hidden = !photo
    el('arPictureEmpty').hidden = !!photo
    el('arDimensions').textContent = summary
  }
  function resetPhoto() {
    generation++
    file.value = ''
    upload = null
    apply.disabled = false
    el('arImageError').textContent = ''
    el('arRestorePhoto').hidden = true
    const cached = current && getApi().images[current.src]
    show(current && source(current), current ? current.img.getAttribute('width') + ' × ' +
      current.img.getAttribute('height') + ' px' + (cached ? ' · '+Math.ceil(cached.bytes/1024)+' KB' : '') : '')
    checkAttribution()
  }
  el('arRestorePhoto').onclick = resetPhoto
  file.onchange = async () => {
    const input = file.files[0]
    if (!input) return resetPhoto()
    const id = ++generation
    apply.disabled = true
    upload = null
    el('arImageError').textContent = ''
    el('arRestorePhoto').hidden = !current
    el('arDimensions').textContent = 'Preparing image…'
    try {
      if (!/^image\/(png|jpeg|webp)$/.test(input.type)) throw Error('Choose a JPG, PNG or WebP file.')
      const result = await getApi().toWebp(input)
      if (id !== generation) return
      if (result.bytes > 200*1024) throw Error('Choose a smaller picture.')
      upload = result
      show(dataUrl(result),result.w+' × '+result.h+' px · '+Math.ceil(result.bytes/1024)+' KB · WebP')
      checkAttribution()
      apply.disabled = false
    } catch (e) {
      if (id !== generation) return
      el('arDimensions').textContent = ''
      el('arImageError').textContent = e.message
    }
  }

  function open(beside=false) {
    selected = getView().state.selection
    current = selected.node && unpack(selected.node.attrs.html)
    if (selected.node && !current) return status('This figure is a diagram or uses a custom layout.',true)
    form.reset()
    el('arBesideRow').hidden = !beside
    el('arBeside').required = beside
    layout.querySelector('[value="full"]').disabled = beside
    el('arPictureTitle').textContent = current ? 'Edit image' : 'Insert image'
    el('arChoose').textContent = current ? 'Replace picture' : 'Choose picture'
    el('arAlt').value = current?.img.alt || ''
    el('arCaption').value = current?.caption || ''
    el('arOldCredit').textContent = current?.original || ''
    for (const key of keys) el('ar'+key).value = current?.values[key] || ''
    el('arCredits').open = !!current && keys.some(key => current.values[key])
    layout.value = beside ? 'right' : current?.layout || 'full'
    layout.onchange()
    el('arRemovePhoto').hidden = !current
    file.required = !current
    apply.textContent = current ? 'Apply changes' : 'Insert image'
    resetPhoto()
    dialog.showModal()
    dialog.scrollTop = 0
  }
  function finish(node) {
    const view = getView()
    const tr = closeHistory(view.state.tr.setSelection(selected))
    if (node && el('arBeside').required) {
      const text = el('arBeside').value.trim()
      if (!text) throw Error('Enter the text to place beside the picture.')
      const paragraphs = text.split(/\n+/).filter(line=>line.trim()).map(line=>schema.nodes.paragraph.create(null,schema.text(line.trim())))
      tr.replaceWith(selected.from,selected.to,[node,...paragraphs])
    } else if (node) tr.replaceSelectionWith(node)
    else tr.deleteSelection()
    view.dispatch(tr.scrollIntoView())
    view.dispatch(closeHistory(view.state.tr))
    dialog.close()
  }
  el('arImageCancel').onclick = () => dialog.close()
  dialog.onclose = () => {
    generation++
    preview.removeAttribute('src')
    upload = current = selected = null
    getView().focus()
  }
  el('arRemovePhoto').onclick = () => {
    if (confirm('Remove this image and caption from the article? You can undo this edit.')) finish(null)
  }
  form.onsubmit = event => {
    event.preventDefault()
    if (apply.disabled) return
    try {
      const alt = el('arAlt').value.trim().replace(/[\r\n]+/g,' ')
      if (!alt) throw Error('Describe the image for screen readers.')
      if (!el('arAttribution').hidden && !el('arConfirmCredit').checked)
        throw Error('Check the credit and licence and tick the confirmation box.')
      const caption = captionText()
      const figure = current ? current.figure.cloneNode(true) : document.createElement('figure')
      const img = figure.querySelector('img') || document.createElement('img')
      if (!current) figure.append(img)
      if (!current || changedCredits() || caption !== current.caption) {
        // Keep legacy credits, punctuation and licence links intact when only
        // the first (caption) text node changes.
        const cap = figure.querySelector('figcaption')
        const first = cap?.firstChild
        if (current && !changedCredits() && first?.nodeType === 3 &&
            cap.querySelector('a') && first.textContent.startsWith(current.caption)) {
          first.textContent = caption + first.textContent.slice(current.caption.length)
        } else writeCaption(figure,caption,fields())
        // A blank line ends an HTML block in Markdown, even inside a figure.
        figure.replaceChildren(...figure.children)
      }
      if (!current || current.layout !== layout.value) {
        figure.classList.add('article-illustration')
        figure.classList.toggle(prefix+'float',layout.value !== 'full')
        figure.classList.toggle(prefix+'left',layout.value.startsWith('left'))
        figure.classList.toggle(prefix+'portrait',layout.value.endsWith('small'))
      }
      img.alt = alt
      if (upload) {
        const src = '/assets/articles/editor/'+crypto.randomUUID()+'.webp'
        figure.removeAttribute('data-sourced-image')
        figure.removeAttribute('data-illustration')
        img.removeAttribute('srcset')
        img.removeAttribute('sizes')
        img.setAttribute('src',src)
        Object.assign(img,{width:upload.w,height:upload.h,loading:'lazy',decoding:'async'})
        getApi().images[src] = upload
      } else if (!current) throw Error('Choose a picture first.')
      if (current && !upload && figure.outerHTML === current.figure.outerHTML) return dialog.close()
      finish(schema.nodes.figure.create({html:figure.outerHTML}))
    } catch (e) { el('arImageError').textContent = e.message }
  }
  return {open, click, refresh, isPicture}
}
