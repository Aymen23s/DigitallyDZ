(() => {
  if (customElements.get('xyz-theme')) return
  const root = document.documentElement
  const modes = ['light','dark','system']
  const labels = {
    en:['Light','Dark','System','Theme'],
    fr:['Clair','Sombre','Système','Thème'],
    ar:['فاتح','داكن','النظام','المظهر']
  }
  const icons = [
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',
    '<rect x="2.5" y="3.5" width="19" height="14" rx="2.4"/><path d="M9 21h6m-3-3.5V21"/>'
  ].map(p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>')
  const device = matchMedia('(prefers-color-scheme:dark)')
  const key = 'appearance-v1'
  let mode = 'system'
  try { const old=localStorage.getItem(key); if(modes.includes(old)) mode=old } catch {}
  const active=new Set()
  function apply() {
    root.dataset.theme=mode==='system' ? device.matches?'dark':'light' : mode
    active.forEach(el=>el.refresh())
  }
  apply()
  device.addEventListener('change',apply)
  addEventListener('storage',e=>{if(e.key===key){mode=modes.includes(e.newValue)?e.newValue:'system';apply()}})
  class ThemePicker extends HTMLElement{
    constructor(){
      super()
      const shadow=this.attachShadow({mode:'open'})
      shadow.innerHTML='<style>'+
      ':host{display:inline-flex;position:relative;vertical-align:middle;flex:none;z-index:30;color:inherit;letter-spacing:normal}button{font:500 14px/1.25 system-ui;cursor:pointer;color:inherit;display:flex;align-items:center;justify-content:center;border:0;background:transparent;padding:0;transition:transform .2s,background .2s,color .2s;touch-action:manipulation}button:focus-visible{outline:2px solid currentColor;outline-offset:1px}button:active{transform:scale(.91)}svg{width:19px;height:19px;transition:transform .28s ease}.pick{width:38px;height:38px;border-radius:50%;background:color-mix(in srgb,currentColor 8%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,currentColor 14%,transparent)}.pick:hover,.pick[aria-expanded=true]{background:color-mix(in srgb,currentColor 18%,transparent)}.pick:hover svg{transform:rotate(14deg)}.pick svg{animation:spin .38s cubic-bezier(.2,.85,.3,1.3)}'+
      'section{position:absolute;top:calc(100% + 9px);left:var(--offset,-106px);border-radius:17px;z-index:5;background:#fff;color:#14251f;width:158px;box-sizing:border-box;padding:6px;border:1px solid #18332822;box-shadow:0 10px 36px #071f1930;animation:in .22s ease-out;transform-origin:top}section[hidden]{display:none}section.dark{background:#17221f;color:#f2fbf8;border-color:#ffffff26}section button{gap:10px;width:100%;padding:0 10px;min-height:42px;justify-content:flex-start;border-radius:11px}section button:hover{background:#87878718}section button[aria-pressed=true]{background:#53b68a29}section button[aria-pressed=true]:after{content:"✓";margin-inline-start:auto}section svg{width:17px;height:17px}'+
      '@keyframes spin{from{opacity:0;transform:rotate(-60deg) scale(.4)}}@keyframes in{from{opacity:0;transform:translateY(-6px) scale(.95)}}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;transform:none!important}}@media print{:host{display:none!important}}</style>'+
      '<button type="button" class="pick" aria-expanded="false" aria-controls="options"></button><section hidden id="options" role="group">'+icons.map(i=>'<button type="button">'+i+'<span></span></button>').join('')+'</section>'
      this.pick=shadow.querySelector('.pick')
      this.menu=shadow.querySelector('section')
      this.options=[...this.menu.children]
      this.pick.onclick=()=>this.toggle(this.menu.hidden)
      this.options.forEach((b,i)=>b.onclick=()=>{
        mode=modes[i]
        try{localStorage.setItem(key,mode)}catch{}
        apply();this.toggle(false);this.pick.focus({preventScroll:true})
      })
      this.outside=e=>{if(!e.composedPath().includes(this))this.toggle(false)}
      this.observer=new MutationObserver(()=>this.refresh())
      shadow.addEventListener('keydown',e=>{
        if(e.key==='Escape'){this.toggle(false);this.pick.focus()}
        if(['ArrowUp','ArrowDown'].includes(e.key)){
          e.preventDefault()
          if(this.menu.hidden){this.toggle(true);return}
          this.options[(this.options.indexOf(shadow.activeElement)+(e.key==='ArrowUp'?2:1))%3].focus()
        }
      })
    }
    connectedCallback(){
      active.add(this);this.refresh()
      document.addEventListener('pointerdown',this.outside,true)
      document.addEventListener('focusin',this.outside,true)
      this.observer.observe(root,{attributes:true,attributeFilter:['lang','dir']})
    }
    disconnectedCallback(){
      active.delete(this);this.observer.disconnect()
      document.removeEventListener('pointerdown',this.outside,true)
      document.removeEventListener('focusin',this.outside,true)
    }
    toggle(show){
      this.menu.hidden=!show;this.pick.setAttribute('aria-expanded',String(show))
      if(!show)return
      const rect=this.getBoundingClientRect()
      this.style.setProperty('--offset',Math.max(10-rect.left,Math.min(innerWidth-170-rect.left,rect.width-158))+'px')
      this.options[modes.indexOf(mode)].focus({preventScroll:true})
    }
    refresh(){
      const lex=labels[(this.closest('[lang]')?.lang||'en').split('-')[0]]||labels.en
      const n=modes.indexOf(mode)
      this.menu.classList.toggle('dark',root.dataset.theme==='dark')
      this.menu.setAttribute('aria-label',lex[3])
      this.pick.title=lex[3]+' · '+lex[n]
      this.pick.setAttribute('aria-label',this.pick.title)
      if(this.icon!==n){this.pick.innerHTML=icons[n];this.icon=n}
      this.options.forEach((b,i)=>{b.lastChild.textContent=lex[i];b.setAttribute('aria-pressed',String(i===n))})
    }
  }
  customElements.define('xyz-theme',ThemePicker)
})()
