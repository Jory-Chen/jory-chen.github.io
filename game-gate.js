// The menu and standalone pages use the same tab-scoped key. No password is saved.
;(() => {
  'use strict'
  const payload = document.getElementById('game-payload')
  const {salt,iv,scope} = payload.dataset
  const section = document.getElementById('game')
  const nav = document.querySelector('nav a[href="#game"]')
  const toggle = document.getElementById('game-toggle')
  const cacheName = 'jory-game-session:' + salt
  const bytes = value => Uint8Array.from(atob(value),ch=>ch.charCodeAt(0))
  const encode = value => new TextEncoder().encode(value)
  function stored(){try{return sessionStorage.getItem(cacheName)}catch{return null}}
  function remember(value){
    try{
      if(value) sessionStorage.setItem(cacheName,value)
      else sessionStorage.removeItem(cacheName)
    }catch{}
  }
  const style = document.createElement('style')
  style.textContent = `#game-toggle{color:inherit;font:inherit;letter-spacing:inherit;display:inline-flex;align-items:center;gap:13px;min-height:46px}
#game-toggle svg{color:#8cdbef;width:20px;height:20px}
#game-toggle:hover,#game-toggle:focus-visible{color:#8cdbef}
#game-toggle[aria-expanded=true] path{d:path("M7 10V7a5 5 0 0 1 10 0")}
#game-toggle[aria-expanded=true] svg{opacity:.72}
.game-package[aria-busy=true]{cursor:progress}
.game-package:focus-visible{outline:2px solid #8cdbef;outline-offset:5px}
.game-package:hover .maker-visit svg{transform:translateY(2px)}
.game-package .game-copy{min-width:0}
.game-package [data-info]{font-size:13px}
@media(max-width:490px){
  #game .game-package{display:grid;grid-template-columns:46px 1fr;align-items:start}
  .game-package .maker-visit{grid-column:2;justify-self:start;font-size:14px}
}
#game-prompt{box-sizing:border-box;position:fixed;inset:0;margin:auto;padding:clamp(22px,6vw,32px);width:min(calc(100vw - 36px),394px);max-width:none;max-height:92dvh;color:#eff6fa;background:#0b131b;border:1px solid #2a3f4b;border-radius:15px;box-shadow:0 24px 90px #0008;font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,"Microsoft YaHei",sans-serif;color-scheme:dark}
#game-prompt *{box-sizing:border-box}
#game-prompt::backdrop{background:#010407bd;backdrop-filter:blur(9px)}
#game-prompt form{margin:0}
#game-prompt .gate-head{display:flex;align-items:center;gap:11px;margin:0 0 24px}
#game-prompt .gate-head>svg{color:#8cdbef;flex:none}
#game-prompt h2{font:550 23px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;letter-spacing:.045em;margin:0}
#game-prompt button{background:none;border:0;padding:0;color:inherit;cursor:pointer;font:inherit}
#game-prompt .gate-cancel{display:grid;place-items:center;margin:-6px -7px -6px auto;width:40px;height:40px;border-radius:50%;color:#b9cbd5}
#game-prompt .gate-cancel:hover{background:#1b2c39;color:white}
#game-prompt label{display:block;font-size:14px;color:#c9d6dd;margin-bottom:8px}
#game-prompt input{width:100%;height:48px;border-radius:7px;border:1px solid #43596b;padding:0 13px;background:#060d14;color:#f2fbff;font:20px/1.2 system-ui;letter-spacing:.2em}
#game-prompt input:focus{border-color:#8cdbef;outline:2px solid #8cdbef2e;outline-offset:1px}
#game-prompt input[aria-invalid=true]{border-color:#ffad99}
#game-prompt .gate-notes{display:flex;flex-wrap:wrap;align-items:baseline;gap:5px 12px;margin:10px 0 19px;font-size:13px}
#gate-hint{display:inline-flex;gap:8px;align-items:baseline;color:#a7bac7}
#gate-hint strong{color:#8cdbef;font-size:14px;font-weight:500}
#game-prompt .gate-message{color:#ffbba9}
#game-prompt .gate-message:not(:empty){flex-basis:100%}
#game-prompt .gate-submit{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:46px;border-radius:7px;background:#8cdbef;color:#041219;font-size:15px;font-weight:600}
#game-prompt .gate-submit:hover{background:#aee9f8}
#game-prompt .gate-submit:disabled{opacity:.68;cursor:progress}
#game-prompt button:focus-visible{outline:2px solid #a4eaff;outline-offset:3px}
@media(max-width:380px){nav a[href="#game"]{letter-spacing:-.03em}}`
  document.head.append(style)
  const dialog = document.createElement('dialog')
  dialog.id='game-prompt'
  dialog.setAttribute('aria-labelledby','gate-title')
  dialog.innerHTML = `<form autocomplete="off" novalidate>
    <div class="gate-head"><svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><rect x="4.5" y="10" width="15" height="11.5" rx="2.6"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/><line x1="12" y1="15" x2="12" y2="17"/></svg><h2 id="gate-title">GAME</h2>
      <button type="button" class="gate-cancel"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M5 5l14 14M5 19 19 5"/></svg></button>
    </div>
    <label for="gate-input"></label>
    <input id="gate-input" type="password" inputmode="numeric" autocomplete="off" required aria-describedby="gate-hint gate-feedback" autofocus>
    <div class="gate-notes">
      <span id="gate-hint"><span></span> <strong></strong></span>
      <span role="status" aria-live="polite" id="gate-feedback" class="gate-message"></span>
    </div>
    <button class="gate-submit" type="submit"></button>
  </form>`
  document.body.append(dialog)
  const form=dialog.querySelector('form'), input=form.querySelector('input')
  const submit=form.querySelector('.gate-submit'), cancel=form.querySelector('.gate-cancel')
  const notice=form.querySelector('.gate-message')
  const navHome=()=>{location.href=location.protocol==='file:'?'./index.html#game':'./#game'}
  let menu=null, revision=0, activeKey=null
  const chinese=()=>document.documentElement.lang.startsWith('zh')
  const t=(en,zh)=>chinese()?zh:en
  function redraw(){
    if(!section)return
    section.querySelectorAll('a').forEach(a=>a.remove())
    toggle.setAttribute('aria-expanded',String(!!menu))
    toggle.title=menu?t('Lock GAME','重新锁定 GAME'):t('Unlock GAME','解锁 GAME')
    toggle.setAttribute('aria-label',toggle.title)
    if(menu){
      nav.removeAttribute('aria-haspopup')
      toggle.removeAttribute('aria-haspopup')
      const template=document.createElement('template')
      template.innerHTML=menu[+chinese()]
      section.append(template.content)
      section.querySelectorAll('[data-package]').forEach(bindDownload)
    }else{
      nav.setAttribute('aria-haspopup','dialog')
      toggle.setAttribute('aria-haspopup','dialog')
    }
  }
  function bindDownload(link){
    const info=link.querySelector('[data-info]')
    const details=info.textContent
    link.onkeydown=e=>{
      if(e.key===' '){e.preventDefault();link.click()}
    }
    link.onclick=async e=>{
      e.preventDefault()
      if(!activeKey||link.hasAttribute('aria-busy'))return
      const start=revision
      const current=()=>link.isConnected&&menu&&activeKey&&start===revision
      const {package:path,file,size}=link.dataset
      link.setAttribute('aria-busy','true')
      info.textContent=t('Preparing download…','正在准备下载…')
      try{
        const key=await crypto.subtle.importKey('raw',bytes(activeKey),'AES-GCM',false,['decrypt'])
        const r=await fetch('./'+path,{credentials:'omit',referrerPolicy:'no-referrer'})
        if(!r.ok)throw Error('download')
        const reader=r.body.getReader()
        const pkg=new Uint8Array(Number(size)+28)
        let pos=0,percent=0
        while(true){
          const {value,done}=await reader.read()
          if(done)break
          if(!current()){await reader.cancel();return}
          pkg.set(value,pos)
          pos+=value.length
          const amount=Math.floor(100*pos/pkg.length)
          if(amount!==percent){
            percent=amount
            info.textContent=t('Downloading ','正在下载 ')+percent+'%'
          }
        }
        if(!current())return
        if(pos!==pkg.byteLength)throw Error('size')
        const zip=await crypto.subtle.decrypt({name:'AES-GCM',iv:pkg.subarray(0,12),additionalData:encode(path)},key,pkg.subarray(12))
        if(!current())return
        const save=document.createElement('a')
        const url=URL.createObjectURL(new Blob([zip],{type:'application/zip'}))
        save.href=url
        save.download=file
        document.body.append(save)
        save.click()
        save.remove()
        setTimeout(()=>URL.revokeObjectURL(url),60000)
        info.textContent=t('Extract the ZIP and run the EXE on Windows.','请在 Windows 上解压 ZIP，双击 EXE 运行。')
      }catch{
        if(current())info.textContent=t('Download failed. Click to retry.','下载未完成，点击重试。')
      }finally{
        link.removeAttribute('aria-busy')
        setTimeout(()=>{if(current()&&!link.hasAttribute('aria-busy'))info.textContent=details},12000)
      }
    }
  }
  function lock(){
    revision++
    menu=null
    activeKey=null
    remember(null)
    redraw()
  }
  function busy(on){
    input.readOnly=on
    submit.disabled=on
    submit.textContent=on?t('Checking…','正在验证…'):t('Unlock','解锁')
  }
  function clear(){
    input.value=''
    input.removeAttribute('aria-invalid')
    notice.textContent=''
    busy(false)
  }
  function ask(){
    if(dialog.open)return
    revision++
    clear()
    form.querySelector('label').textContent=t('Password','访问密码')
    form.querySelector('#gate-hint span').textContent=t('Password hint','密码提示')
    form.querySelector('#gate-hint strong').textContent=t('John','约翰')
    cancel.setAttribute('aria-label',section?t('Close','关闭'):t('Back to homepage','返回主页'))
    dialog.showModal()
    input.focus()
  }
  function dismiss(){
    revision++
    clear()
    dialog.close()
    if(!section)navHome()
  }
  cancel.onclick=dismiss
  dialog.oncancel=e=>{e.preventDefault();dismiss()}
  dialog.onclick=e=>{
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
  }
  input.oninput=()=>{notice.textContent='';input.removeAttribute('aria-invalid')}
  async function derive(password){
    const source=await crypto.subtle.importKey('raw',encode(password),'PBKDF2',false,['deriveBits'])
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(salt),iterations:600000},source,256)
    return btoa(String.fromCharCode(...new Uint8Array(bits)))
  }
  async function unseal(value){
    const key=await crypto.subtle.importKey('raw',bytes(value),'AES-GCM',false,['decrypt'])
    const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(iv),additionalData:encode(scope)},key,bytes(payload.textContent.trim()))
    return new TextDecoder().decode(data)
  }
  function loadPage(html){
    const page=new DOMParser().parseFromString(html,'text/html')
    const script=page.querySelector('script')
    const body=script.textContent
    script.remove()
    // Only the authenticated local document and its single embedded script are mounted.
    document.documentElement.replaceWith(document.adoptNode(page.documentElement))
    const boot=document.createElement('script')
    boot.textContent=body
    document.body.append(boot)
  }
  function reveal(value,content,interactive){
    if(section)menu=JSON.parse(content)
    activeKey=value
    remember(value)
    clear()
    if(dialog.open)dialog.close()
    if(!section){loadPage(content);return}
    redraw()
    if(interactive){
      if(location.hash!=='#game')location.hash='game'
      section.scrollIntoView({block:'start'})
      section.querySelector('a')?.focus({preventScroll:true})
    }
  }
  form.onsubmit=async e=>{
    e.preventDefault()
    if(submit.disabled)return
    if(!input.value){
      notice.textContent=t('Enter the password.','请输入访问密码。')
      input.setAttribute('aria-invalid','true')
      input.focus()
      return
    }
    const request=++revision
    busy(true)
    let value,content
    try{
      value=await derive(input.value)
      content=await unseal(value)
    }catch(error){
      if(request!==revision)return
      clear()
      notice.textContent=error.name==='OperationError'?t('Incorrect password. Try again.','密码不正确，请重试。'):t('Use a modern browser over HTTPS.','请使用支持 HTTPS 的新版浏览器。')
      input.setAttribute('aria-invalid','true')
      input.focus()
      return
    }
    if(request===revision&&dialog.open)reveal(value,content,true)
  }
  async function restore(){
    const value=stored(),request=++revision
    if(value){
      try{
        const content=await unseal(value)
        if(request===revision&&stored()===value)reveal(value,content,false)
        return
      }catch{if(request!==revision)return;lock()}
    }
    if(!section)ask()
  }
  if(section){
    redraw()
    new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
    nav.addEventListener('click',event=>{
      if(!menu&&!event.ctrlKey&&!event.altKey&&!event.shiftKey&&!event.metaKey){event.preventDefault();ask()}
    })
    toggle.onclick=()=>{if(menu)lock();else ask()}
  }else{
    let language=new URLSearchParams(location.search).get('lang')
    try{language=language||localStorage.getItem('jory-locale')}catch{}
    document.documentElement.lang=language==='zh-CN'?'zh-CN':'en'
  }
  window.addEventListener('pagehide',e=>{
    revision++
    clear()
    if(!e.persisted)return
    if(section){menu=null;redraw();dialog.close()}
    else document.documentElement.style.visibility='hidden'
  })
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return
    if(section)restore()
    else if(!activeKey||stored()!==activeKey)location.reload()
    else document.documentElement.style.visibility=''
  })
  restore()
})()
