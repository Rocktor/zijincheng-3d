// Run by bundle.mjs before the runtime's source signature is calculated.
// The generated module is self-contained, including its geometry helpers.
// A stale Pages worker cannot seed a newer scene: both sides check its tag.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'

const entry='hill-worker.js',cache='hill-cache.js',file='assets/hill.js'
const token='@hill-build-id@'
const hash=source=>createHash('sha256').update(source).digest('hex').slice(0,16)
const body=readFileSync(cache,'utf8')
const re=/assets\/hill\.js\?v=([a-f0-9]{16})/
const old=body.match(re)?.[1]
if(!old)throw Error('Missing rockery worker stamp in '+cache)
if(process.argv.includes('--check')){
  if(!existsSync(file))throw Error('Missing '+file+'. Run npm run build.')
  const data=readFileSync(file,'utf8')
  if(!data.includes(old)||hash(data.replace(old,token))!==old)
    throw Error('Rockery worker is stale. Run npm run build.')
}else{
  const args=['--yes','esbuild@0.25.12',entry,'--bundle','--format=esm','--target=es2020','--minify','--charset=utf8','--log-level=warning']
  const code=execFileSync(process.platform==='win32'?'npx.cmd':'npx',args,{encoding:'utf8',maxBuffer:512000})
  if(code.split(token).length!==2)throw Error('Missing rockery worker content tag')
  const id=hash(code)
  writeFileSync(file,code.replace(token,id))
  if(id!==old)writeFileSync(cache,body.replace(re,'assets/hill.js?v='+id))
}
