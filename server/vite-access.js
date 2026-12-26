import { readFile } from 'node:fs/promises'
import { handleAccessApi } from './access-api.js'
import { protectRequest, isAccessApi, isServerOnlyPath } from './protect.js'
import { webRequest, sendResponse } from './node-adapter.js'
import { accessRedirect, jsonResponse, securityHeaders } from './pages.js'
import { isLocalDevelopmentRequest } from './local-development-access.js'

const stylesPath = new URL('../src/styles.css',import.meta.url)

export function accessProtectionPlugin() {
  let development=false
  const configure = (server,allowLocalAccess=false) => {
    server.middlewares.use(async (req,res,next) => {
      try {
        const request = await webRequest(req)
        const path = new URL(request.url).pathname
        const local=isLocalDevelopmentRequest(request,{development:allowLocalAccess&&development,remoteAddress:req.socket.remoteAddress})
        if (local) {
          if (path==='/login'||path==='/login/') return sendResponse(res,accessRedirect(request,'/'))
          if (isAccessApi(path)&&request.method==='GET'&&new URL(request.url).searchParams.get('action')==='status') {
            return sendResponse(res,jsonResponse({authorized:true,admin:false,localDevelopment:true}))
          }
          // Admin routes, management APIs and private files keep their normal checks.
          if (!isAccessApi(path)&&!isServerOnlyPath(path)&&!path.startsWith('/auth/')&&path!=='/admin'&&!path.startsWith('/admin/')) {
            for (const [key,value] of Object.entries(securityHeaders)) res.setHeader(key,value)
            return next()
          }
        }
        if (path === '/auth/site.css') {
          return sendResponse(res,new Response(await readFile(stylesPath,'utf8'),{headers:{...securityHeaders,'Content-Type':'text/css; charset=utf-8'}}))
        }
        if (isAccessApi(path)) return sendResponse(res,await handleAccessApi(request,{clientIp:req.socket.remoteAddress || 'local'}))
        const blocked = await protectRequest(request)
        if (blocked) return sendResponse(res,blocked)
        for (const [key,value] of Object.entries(securityHeaders)) res.setHeader(key,value)
        next()
      } catch { await sendResponse(res,jsonResponse({error:'Сервис доступа временно недоступен'},503)) }
    })
  }
  return {
    name:'csca-server-access',
    configResolved(config) { development=config.command==='serve'&&config.mode==='development'&&!config.isProduction },
    configureServer:(server)=>configure(server,true),
    configurePreviewServer:(server)=>configure(server,false),
    async generateBundle() {
      this.emitFile({type:'asset',fileName:'auth/site.css',source:await readFile(stylesPath,'utf8')})
    },
  }
}
