// 可选的维护工具。编辑分文件版之后用 node all-files/build.mjs 同步两个离线入口。
import { readFileSync, writeFileSync } from 'node:fs'

const path = name => new URL(name, import.meta.url)
const readText = name => readFileSync(path(name), 'utf8').replace(/\r\n/g, '\n').trimEnd()
const mime = { mp3: 'audio/mpeg', ttf: 'font/ttf', png: 'image/png' }

const page = readText('index.html')
  .replace('<link rel="stylesheet" href="./css.css">', () => '<style>\n' + readText('css.css') + '\n  </style>')
  .replace('<script src="./js.js"></script>', () => '<script>\n' + readText('js.js') + '\n</script>')
  .replace(/\.\/([\w-]+\.(mp3|ttf|png))/g, (_, name, ext) => {
    return 'data:' + mime[ext] + ';base64,' + readFileSync(path(name)).toString('base64')
  })

if (page.includes('src="./') || page.includes('href="./') || page.includes('url(./')) {
  throw Error('离线版仍引用本地文件，请检查引用路径。')
}
for (const file of ['index-single.html', '../index.html']) {
  writeFileSync(path(file), page + '\n')
}
