const config={linkedin:'https://www.linkedin.com/in/miros-boiko/',cv:'https://drive.google.com/file/d/148bmfh72raNhzDDBW8d2uLyI73G5Y43V/view',duration:[3000,10000,3000],analytics:false}
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const pages=all('section'),bars=all('.progress button'),clock=$('#clock'),arc=$('#arc'),motion=matchMedia('(prefers-reduced-motion: reduce)')
let index=0,ms=0,last=0,paused=false,active=false,frame=0,ready=false
const fraction=(t,start,end)=>Math.max(0,Math.min(1,(t-start)/(end-start)))
const ease=t=>1-(1-t)**3
const query=new URLSearchParams(location.search)
function eventLog(event,method){
 if(!config.analytics)return
 ;(window.dataLayer??=[]).push({event,screen:index+1,source:query.get('utm_source'),campaign:query.get('utm_campaign'),elapsed_ms:Math.round(ms),method})
}
for(const key of ['cv','linkedin']){
 const a=$('#'+key);a.href=config[key];a.onclick=()=>eventLog(key+'_click')
}
// Each letter has its own pen path in glyph-relative coordinates.
const strokes={
 M:'M0 94 L37 8 L30 75 L97 4 L68 94',H:'M28 0L1 94M96 0L65 95M4 57L100 37',
 I:'M0 15L99 3M71 10L15 91M0 94L70 78',T:'M0 18L100 2M65 11L24 94',
 N:'M1 93L27 5L62 89L99 0',B:'M36 13L4 94M15 22Q100 -13 94 19Q90 35 17 51Q111 31 88 60Q59 99 5 92',
 o:'M83 11Q46 -9 14 48Q-12 104 43 90Q91 75 89 19L100 34',
 a:'M86 10Q50 -8 12 62Q-4 108 37 78L94 11Q51 95 92 85',
 e:'M1 67Q90 51 84 14Q68 -8 22 42Q-12 114 99 69',
 t:'M71 0Q-10 115 56 88M0 46L100 30',i:'M54 33L9 92L70 69M77 3L87 7',
 k:'M70 1L4 95M95 41L15 66L83 94',r:'M35 10L1 91Q49 0 96 16',
 s:'M94 14Q14 -4 52 49Q84 82 2 89',m:'M21 5L0 92L55 7L42 88L95 9L86 94',
 y:'M26 0Q-10 84 95 2Q32 125 1 88Q-9 68 97 41',j:'M66 20Q35 117 3 82L95 43M80 0L91 6',
 b:'M68 1L8 91Q92 12 91 56Q81 96 11 89',h:'M70 0L4 94Q104 4 87 59L67 90'
}
function handwriting(host,id){
 const word=host.textContent,ns='http://www.w3.org/2000/svg'
 const make=(tag,attrs,parent)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);parent.append(n);return n}
 const svg=make('svg',{'aria-hidden':'true'},host)
 const text=make('text',{x:0,y:0,fill:'currentColor',style:'font:100px Ink'},svg)
 text.textContent=word
 const b=text.getBBox(),mask=make('mask',{id:'pen'+id,maskUnits:'userSpaceOnUse',x:b.x-10,y:b.y-10,width:b.width+20,height:b.height+20},svg)
 svg.setAttribute('viewBox',[b.x-2,b.y-2,b.width+4,b.height+4].join(' '))
 host.firstChild.remove();host.setAttribute('aria-label',word)
 text.setAttribute('mask','url(#pen'+id+')')
 const paths=[]
 for(let i=0;i<word.length;i++){
  const ch=word[i];if(ch===' ')continue
  const p=text.getStartPositionOfChar(i),w=text.getEndPositionOfChar(i).x-p.x
  const top=/[A-Zbdfhklti’!j]/.test(ch)?-71:-43
  const d=(strokes[ch]||'M84 0L4 91L100 57').replace(/(-?\d+) (-?\d+)/g,(_,x,y)=>(p.x+w*x/100)+' '+(top+(Math.abs(top)+(/[jy]/.test(ch)?28:4))*y/100))
  const path=make('path',{d,fill:'none',stroke:'white','stroke-width':Math.max(27,w*.49),'stroke-linecap':'round','stroke-linejoin':'round',pathLength:1,'stroke-dasharray':1},mask)
  paths.push([path,i])
 }
 const [a,z]=host.dataset.time.split(' ').map(Number)
 return time=>{
  const progress=fraction(time,a,z)
  for(const [path,i] of paths)path.style.strokeDashoffset=1-fraction(progress*word.length,i,i+1)
  text.setAttribute('mask',progress===1?'none':'url(#pen'+id+')')
  host.style.opacity=progress===0?0:1
 }
}
function setup(page){
 const effects=[]
 page.querySelectorAll('[data-pop]').forEach(n=>{
  const [a,z]=n.dataset.pop.split(' ').map(Number)
  effects.push(t=>{const p=ease(fraction(t,a,z));n.style.visibility=t<a?'hidden':'visible';n.style.opacity=p;n.style.transform='translate('+ (n.matches('article')?-22*(1-p):0)+'px,'+14*(1-p)+'px) scale('+(1-.045*(1-p))+')'})
 })
 page.querySelectorAll('[data-count]').forEach(n=>{
  const [value,a,z]=n.dataset.count.split(' ').map(Number)
  n.style.cssText='font-variant-numeric:tabular-nums;display:inline-block;text-align:right;min-width:'+String(value).length+'ch'
  effects.push(t=>{const v=Math.floor(value*fraction(t,a,z));if(n.textContent!==String(v))n.textContent=v})
 })
 page.querySelectorAll('path[data-time]').forEach(n=>{
  const [a,z]=n.dataset.time.split(' ').map(Number);n.setAttribute('pathLength',1);n.style.strokeDasharray=1
  effects.push(t=>{n.style.strokeDashoffset=1-fraction(t,a,z);n.style.opacity=t<a?0:1})
 })
 page.querySelectorAll('.ink').forEach(n=>effects.push(handwriting(n,all('.ink').indexOf(n))))

 return effects
}
const effects=[]
function paint(){
 const time=motion.matches?10000:ms
 effects[index].forEach(fn=>fn(time))
 arc.style.strokeDashoffset=100*(1-Math.min(1,ms/config.duration[index]))
}
function sync(){
 const end=index===2,stop=paused
 clock.classList.toggle('last',end);clock.classList.toggle('paused',stop&&!end)
 clock.title=end?'Replay':motion.matches?'Next':stop?'Resume':'Pause';clock.setAttribute('aria-label',clock.title)
 active=!document.hidden&&!stop&&!end||(!document.hidden&&end&&ms<3000&&!motion.matches)
 last=performance.now();cancelAnimationFrame(frame)
 if(active)frame=requestAnimationFrame(tick)
}
function tick(t){
 ms+=Math.max(0,t-last);last=t
 if(index!==2&&ms>=config.duration[index]){show(index+1,'timer');return}
 paint()
 if(index===2&&ms>=3000)return
 frame=requestAnimationFrame(tick)
}
function show(next,method){
 if(!ready||next<0||next>2)return

 index=next;ms=0;paused=motion.matches
 pages.forEach((p,i)=>{p.hidden=i!==index;bars[i].setAttribute('aria-current',i===index)})
 const page=pages[index]
 effects[index]??=setup(page)
 paint();sync()
 if(!motion.matches&&method!=='start'&&next===1)page.animate([{opacity:.25,transform:'translateX(10%)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
 if(method==='start'||method==='replay')eventLog('story_start',method)
 else if(method!=='timer')eventLog('manual_navigation',method)
 eventLog(['intro_view','achievements_view','contact_view'][index],method)
 if(index===2)eventLog('story_complete',method)
}
bars.forEach((bar,i)=>bar.onclick=()=>show(i,'navigation'))
clock.onclick=()=>{if(!ready)return;if(index<2&&motion.matches){show(index+1,'next');return}if(index===2){eventLog('replay_click');show(0,'replay')}else{paused=!paused;if(paused)eventLog('story_pause');sync()}}
document.onkeydown=e=>{
 if(e.code==='Space'&&!e.target.closest('a,button')){e.preventDefault();clock.click()}
}
// Suppress single-finger page panning and wheel chaining in embedded browsers.
document.addEventListener('touchmove',e=>{
 if(e.touches.length===1 && e.cancelable)e.preventDefault()
},{passive:false})
document.addEventListener('wheel',e=>{
 if(!e.ctrlKey && e.cancelable)e.preventDefault()
},{passive:false})
document.onvisibilitychange=()=>{if(ready)sync()}
motion.onchange=()=>show(index,'settings')
Promise.allSettled([...['Block','Ink','Head','Inter','700 20px Inter'].map(f=>document.fonts.load(f.startsWith('700')?f:'20px '+f)),document.images[0].decode()]).then(()=>{ready=true;show(0,'start')})
