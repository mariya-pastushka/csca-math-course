import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isLocalDevelopmentRequest } from '../server/local-development-access.js'
import { accessProtectionPlugin } from '../server/vite-access.js'

const request=(host='localhost',headers={})=>new Request('http://'+host+':5175/week-4',{headers})
const local={development:true,remoteAddress:'127.0.0.1',environment:{}}

test('Only direct loopback development requests receive local access',()=>{
  assert.ok(isLocalDevelopmentRequest(request(),local))
  assert.ok(isLocalDevelopmentRequest(request('127.0.0.1'),local))
  assert.ok(isLocalDevelopmentRequest(request('[::1]'),{...local,remoteAddress:'::1'}))
  for(const host of ['site.vercel.app','192.168.1.5','localhost.evil.test'])assert.equal(isLocalDevelopmentRequest(request(host),local),false)
  assert.equal(isLocalDevelopmentRequest(request(),{...local,remoteAddress:'192.168.1.5'}),false)
  assert.equal(isLocalDevelopmentRequest(request(),{...local,development:false}),false)
  assert.equal(isLocalDevelopmentRequest(request(),{...local,environment:{NODE_ENV:'production'}}),false)
  assert.equal(isLocalDevelopmentRequest(request(),{...local,environment:{VERCEL:'1'}}),false)
  assert.equal(isLocalDevelopmentRequest(request('localhost',{'x-forwarded-host':'site.example'}),local),false)
})

async function run(path,{preview=false,mode='development'}={}) {
  let middleware
  const plugin=accessProtectionPlugin()
  plugin.configResolved({command:'serve',mode,isProduction:mode==='production'})
  const server={middlewares:{use(fn){middleware=fn}}}
  if(preview)plugin.configurePreviewServer(server)
  else plugin.configureServer(server)
  const headers={}
  let body,passed=false
  const res={statusCode:200,setHeader(key,value){headers[key.toLowerCase()]=value},end(value){body=value?.toString()||''}}
  await middleware({method:'GET',url:path,headers:{host:'localhost:5175'},socket:{remoteAddress:'127.0.0.1'}},res,()=>{passed=true})
  return {status:res.statusCode,headers,body,passed}
}

test('Local course pages and the normal client session check work without a password',async()=>{
  for(const path of ['/','/course','/week-4','/week-4/quadratic-basics/lecture','/src/main.jsx'])assert.equal((await run(path)).passed,true)
  const status=await run('/api/access?action=status')
  assert.deepEqual(JSON.parse(status.body),{authorized:true,admin:false,localDevelopment:true})
  assert.ok(status.headers['cache-control'].includes('no-store'))
  const login=await run('/login')
  assert.equal(login.status,303)
  assert.equal(login.headers.location,'http://localhost:5175/')
})

test('Local convenience does not grant admin access or reveal private files',async()=>{
  const admin=await run('/admin')
  assert.equal(admin.status,303)
  assert.equal(admin.headers.location,'http://localhost:5175/admin/login')
  assert.equal((await run('/api/access?action=settings')).status,401)
  const styles=await run('/auth/site.css')
  assert.equal(styles.status,200)
  assert.ok(styles.headers['content-type'].includes('text/css')&&styles.body.includes('.access-page'))
  for(const path of ['/.env.local','/server/config.js','/scripts/check-access.mjs','/package.json','/@fs/private.txt'])assert.equal((await run(path)).status,404)
})

test('Production mode and preview continue to require the normal site password',async()=>{
  for(const options of [{mode:'production'},{preview:true}]){
    const page=await run('/week-4',options)
    assert.equal(page.status,303)
    assert.equal(page.headers.location,'http://localhost:5175/login')
    const status=await run('/api/access?action=status',options)
    assert.equal(JSON.parse(status.body).authorized,false)
  }
})
