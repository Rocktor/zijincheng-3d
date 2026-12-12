import {readdirSync, readFileSync, existsSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'

// Works in both the development project and the flat Pages checkout.
if(existsSync('dist/app.js'))process.chdir('dist')
const names=readdirSync('.').filter(file=>/\.js$/.test(file)&&file!=='palace.js').sort()
const hash=createHash('sha256')
for(const file of names)hash.update(file).update('\0').update(readFileSync(file)).update('\0')
const signature='// Auto-generated with esbuild 0.25.12 from '+names.length+' modules. SHA-256 '+hash.digest('hex')
if(process.argv.includes('--check')){
  if(!readFileSync('palace.js','utf8').startsWith(signature+'\n'))throw Error('Source changed. Rebuild palace.js before publishing.')
}else{
  const args=['--yes','esbuild@0.25.12','app.js','--bundle','--format=esm','--target=es2020','--minify','--charset=utf8','--log-level=warning']
  const data=execFileSync(process.platform==='win32'?'npx.cmd':'npx',args,{encoding:'utf8',maxBuffer:2048000})
  if(data.length<100000)throw Error('Incomplete runtime')
  writeFileSync('palace.js',signature+'\n'+data)
}
console.log('Runtime matches',names.length,'source modules.')
