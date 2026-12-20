import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'

const result = await build({
  entryPoints:['editor.js'], outfile:'../../assets/article-editor.js',
  bundle:true, minify:true, metafile:true, alias:{'markdown-it':'./markdown.js'},
  banner:{js:'/*! AK Explained article editor. See article-editor-licenses.txt for third-party notices. */'}
})
const packages = new Set(Object.keys(result.metafile.inputs).filter(file => file.startsWith('node_modules/')).map(file => file.split('/')[1]))
const notices = Array.from(packages).sort().map(name => {
  const dir = 'node_modules/' + name
  return name + ' ' + JSON.parse(readFileSync(dir+'/package.json')).version + '\n' + readFileSync(dir+'/LICENSE','utf8')
})
writeFileSync('../../assets/article-editor-licenses.txt',notices.join('\n\n'))
