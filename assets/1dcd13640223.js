const $=q=>document.querySelector(q), menu=$('#menu'), nav=$('nav')
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
if($('#path-text'))$('#path-text').textContent=location.pathname
if($('#gallery')){
 if(new URLSearchParams(location.search).get('type')==='serif')document.documentElement.dataset.type='serif'
 const gallery=$('#gallery'), art=$('#art'), dialog=$('dialog'), play=$('#play'),variant=$('#variant')
 const buttons=[...document.querySelectorAll('.thumbs button')],motion=matchMedia('(prefers-reduced-motion: reduce)')
 const en=document.documentElement.lang==='en'
 const canvas=$('canvas'),intro=$('.intro')
 let ctx
 try{ctx=canvas.getContext('2d')}catch{}
 let w=0,h=0,tx=0,ty=0,x=0,y=0,time=0,last=0,tone=0,visible=false,raf=0
 const sin=Math.sin,cos=Math.cos
 let index=0,auto=!motion.matches,timer,alternate=false
 const track=$('.track'),stage=$('.stage'),left=$('.left'),right=$('.right')
 const src=n=>buttons[(n+5)%5].querySelector('img').src
 function sides(n){
  const get=k=>alternate&&(k+5)%5===1?'assets/Thk1W5g.png':src(k)
  left.style.backgroundImage='url("'+get(n-1)+'")'
  right.style.backgroundImage='url("'+get(n+1)+'")'
 }
 sides(0)
 let columns=[],grad
 // Static light field, computed once. Camera movement is applied separately by depth.
 let still=motion.matches
 const freeze=$('#still')
 $('.jump').onclick=e=>{e.preventDefault();stage.scrollIntoView({block:'center'});$('#zoom').focus({preventScroll:true})}
 function mark(){
  freeze.setAttribute('aria-pressed',String(still))
  freeze.title=(en?(still?'Resume motion':'Pause motion'):(still?'光の動きを再開':'光の動きを停止'))
  freeze.setAttribute('aria-label',freeze.title)
 }
 mark()
 freeze.onclick=()=>{still=!still;mark();sync()}
 if(motion.matches)freeze.hidden=true
 const shade=()=>document.body.classList.toggle('past',scrollY>42)
 window.addEventListener('scroll',shade,{passive:true});shade()
 let seed=2867
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const table=Float32Array.from({length:65536},random)
 function noise(u,v){
  const i=Math.floor(u),j=Math.floor(v),a=(i&255)+((j&255)<<8),b=((i+1)&255)+((j&255)<<8)
  let x=u-i,y=v-j;x=x*x*(3-2*x);y=y*y*(3-2*y)
  return (table[a]*(1-x)+table[b]*x)*(1-y)+(table[(a+256)&65535]*(1-x)+table[(b+256)&65535]*x)*y
 }
 function fb(u,v){
  return noise(u,v)*.45+noise(u*2.17,v*2.17)*.25+noise(u*4.4,v*4.4)*.15+noise(u*9,v*9)*.09+noise(u*20,v*20)*.06
 }
 function surface(n){
  const c=document.createElement('canvas');c.width=c.height=n
  const gc=c.getContext('2d'),im=gc.createImageData(n,n)
  return {c,gc,im,data:im.data,finish(){gc.putImageData(im,0,0);return c}}
 }
 function eclipse(n){
  const tile=surface(n),d=tile.data
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
   const u=(i/n-.5)*6.4,v=(j/n-.5)*6.4,r=Math.sqrt(u*u+v*v),edge=r-1
   if(r>3.2)continue
   const a=Math.atan2(v,u),rad=Math.abs(edge),nx=u/(r+.00001),ny=v/(r+.00001)
   const l=nx*-.96-ny*.28,arc=Math.max(0,Math.min(1,(l+.76)*1.05)),pink=Math.max(0,ny*.74+nx*.78)
   const warp=fb(u*3+42,v*3+56),f=fb(u*5+warp*2,v*5-warp*2)
   const fil=fb(nx*33+rad*1.7+f,ny*33+rad*1.7+f)
   const f2=fb(u*54+f*6,v*54+f*6)
   const energy=(arc*.88+.026)*(.58+fil*.82)
   const mist=Math.pow(Math.max(0,(f*.66+warp*.34)*1.68),3)
   let light=0,core=0
   if(edge>0){
    const beams=Math.pow(fil*1.6,3)*.36
    light=(.10+mist*.65+beams)*Math.exp(-edge*1.86)*energy+mist*.052
    light+=energy*(1.12*Math.exp(-edge*18)+1.5*Math.exp(-edge*68))*(.23+f2*1.45)
    core=energy*(Math.exp(-edge*170)*2.4+Math.exp(-edge*23)*f2*f2)
   }else{
    light=energy*(.45*Math.exp(-rad*36)+.045*Math.exp(-rad*4))+.018*mist
    core=energy*Math.exp(-rad*205)*2.3
   }
   const glow=Math.exp(-((u+.84)**2+(v+.54)**2)*4.9)
   const mag=pink*pink*(.09+mist*.55)*Math.exp(-rad*2.6)*(edge>0?1:.1)
   const grain=(random()-.5)*(7+18*light)
   const edgeFade=Math.min(1,(3.2-r)*1.35)
   d[k]=(light*13+mag*142+core*190+glow*7+grain)*edgeFade
   d[k+1]=(light*146+mag*14+core*230+glow*31+grain)*edgeFade
   d[k+2]=(light*211+mag*136+core*235+glow*42+grain)*edgeFade
   d[k+3]=255
  }
  return tile.finish()
 }
 // Convex fractured basalt: intersect random planes along view rays, then shade the height field.
 function stone(n,phase){
  const tile=surface(n),d=tile.data,z=new Float32Array(n*n).fill(-2)
  const planes=Array.from({length:18},(_,i)=>{
   const a=i*2.39996,b=.05+random()*.93
   return [cos(a),sin(a),b,.55+random()*.36]
  })
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const u=i/n*2-1,v=j/n*2-1
   const r=u*u+v*v
   if(r>.98)continue
   const a=fb(u*4+phase,v*4)
   let h=Math.sqrt(1-r)*.85
   for(const p of planes)h=Math.min(h,(p[3]-u*p[0]-v*p[1])/p[2])
   h+=(a-.48)*.33
   if(h>0)z[j*n+i]=h+.095*fb(17*u,17*v+phase)+.024*random()
  }
  for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
   const k=i+j*n,h=z[k];if(h<0)continue
   const dx=(z[k-1]-z[k+1])*n*.25,dy=(z[k-n]-z[k+n])*n*.25
   const ax=dx/Math.sqrt(dx*dx+dy*dy+1),ay=dy/Math.sqrt(dx*dx+dy*dy+1)
   const rim=Math.pow(Math.max(0,-ax),3)*Math.pow(1-i/n,2)
   const top=Math.max(0,-ay)*.5+random()*.15
   const diffuse=2+top*(13+h*11)
   d[4*k]=diffuse+15*rim;d[4*k+1]=diffuse*1.24+162*rim;d[4*k+2]=diffuse*1.8+213*rim
   d[4*k+3]=255
  }
  return tile.finish()
 }
 const dust=Array.from({length:1200},()=>[random()*6.284,.72+2.95*random(),random(),random(),random()])
 const bodies=[[3.62,1.66,.56,.78],[4.31,1.94,.21,.33],[5.56,1.56,.38,.55],[.3,1.94,.69,.98],[.88,1.38,.19,.21],[2.57,1.31,.18,.51],[3.17,2.66,.4,.9],[5.88,2.95,.26,.25],[1.37,1.74,.33,.51],[.61,2.91,1.14,1.5],[3.79,2.58,.94,1.38],[4.92,1.31,.09,.2],[2.15,1.08,.13,.25],[5.81,.96,.08,.27]]
 for(let i=0;i<60;i++)bodies.push([random()*6.28,1.04+random()*2.6,.015+random()**3*.095,random()*.55])
 let field,rocks=[],offset=0,scrollPos=0
 const view=$('.intro')
 let baking=false
 function bake(){
  baking=true
  const resolution=w<720?940:1550
  function fallback(){
   field=eclipse(resolution)
   rocks=Array.from({length:8},(_,i)=>stone(i<4?184:92,random()*300))
   intro.classList.add('ready');draw()
  }
  if(!window.OffscreenCanvas||!window.Worker){fallback();return}
  const code="let seed=2867;const sin=Math.sin,cos=Math.cos;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const table=Float32Array.from({length:65536},random);"+
   [noise,fb,surface,eclipse,stone].map(f=>f.toString()).join('\n').replace("document.createElement('canvas')","new OffscreenCanvas(n,n)")+
   ";onmessage=e=>{let maps=[eclipse(e.data),...Array.from({length:8},(_,i)=>stone(i<4?184:92,random()*300))].map(c=>c.transferToImageBitmap());postMessage(maps,maps)}"
  const link=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
  try{
   const worker=new Worker(link)
   const end=()=>{worker.terminate();URL.revokeObjectURL(link)}
   worker.onmessage=e=>{field=e.data[0];rocks=e.data.slice(1);end();intro.classList.add('ready');draw()}
   worker.onerror=()=>{end();fallback()}
   worker.postMessage(resolution)
  }catch{URL.revokeObjectURL(link);fallback()}
 }
 function size(){
  if(!ctx)return
  const d=Math.min(devicePixelRatio,1.6,1920/intro.offsetWidth)
  w=intro.offsetWidth;h=intro.offsetHeight
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.scale(d,d)
  if(!baking)bake()
  draw()
 }
 function flare(x,y,r,color,alpha){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'rgba('+color+','+alpha+')');g.addColorStop(.28,'rgba('+color+','+alpha*.35+')');g.addColorStop(1,'rgba('+color+',0)')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function draw(){
  if(!ctx||!w||!h||!field)return
  const narrow=w<720,t=time*.00035
  const R=Math.min(w*(narrow?.239:.207),h*(narrow?.224:.268))*(1+scrollPos*.32+.008*sin(t))
  const ox=w*(narrow?.51:.526)+x*R*.12,oy=h*(narrow?.394:.453)+y*R*.095+scrollPos*h*.14
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
  ctx.fillStyle='#02040a';ctx.fillRect(0,0,w,h)
  ctx.globalCompositeOperation='lighter'
  ctx.save();ctx.translate(ox,oy);ctx.rotate(.035*sin(t*.52)+x*.055)
  ctx.drawImage(field,-3.2*R,-3.2*R,6.4*R,6.4*R);ctx.restore()
  for(const [a,r,z,b,k] of dust){
   const angle=a+t*(.009+z*.018),D=(r+scrollPos*z)*R
   const px=ox+cos(angle)*D*(1+.62*b)+x*R*z*.28,py=oy+sin(angle)*D+y*R*z*.28
   if(px<0||py<0||px>w||py>h)continue
   const size=.42+1.8*z**5
   ctx.globalAlpha=(.37+.26*sin(t*2+a*8+r*43))*(r<1?.14:1)
   ctx.fillStyle=k>.85?'#ff92ce':k<.4?'#80d9ff':'#efffff'
   ctx.fillRect(px,py,size,size)
  }
  ctx.globalAlpha=1
  const a=3.71+.07*sin(t*.44)+x*.07
  const lx=ox+cos(a)*R,ly=oy+sin(a)*R
  flare(lx,ly,R*.67,'24,148,255',.55)
  flare(lx,ly,R*.27,'47,226,255',.93)
  flare(lx,ly,R*.095,'255,255,255',1)
  ctx.save();ctx.translate(lx,ly);ctx.scale(1,.009)
  flare(0,0,R*2.7,'64,182,255',.48);flare(0,0,R*.71,'244,255,255',1)
  ctx.restore()
  ctx.globalCompositeOperation='source-over'
  bodies.forEach(([angle,r,s,z],i)=>{
   const a=angle+sin(t*.33+i)*.038+scrollPos*.065*z
   const D=R*(r+.025*sin(i+t)+scrollPos*z*.9)
   const px=ox+cos(a)*D*(narrow?1:1.19)+x*R*z*.54,py=oy+sin(a)*D+y*R*z*.45
   const size=R*s*(1+scrollPos*z*.32)
   if(px+size<0||py+size<0||px-size>w||py-size>h)return
   ctx.save();ctx.translate(px,py);ctx.rotate(a+.17*sin(t*.42+i)+scrollPos*z*.26)
   ctx.drawImage(rocks[i%8],-size*.5,-size*.55,size,size*1.1);ctx.restore()
  })
 }
 function follow(){
  if(!visible||motion.matches||document.hidden)return
  offset=Math.min(1,Math.max(0,-intro.getBoundingClientRect().top/h));sync()
 }
 window.addEventListener('scroll',follow,{passive:true})



 function sync(){
  const active=ctx&&visible&&!document.hidden&&!motion.matches&&!dialog.open&&(!still)
  if(!active){cancelAnimationFrame(raf);raf=last=0}
  else if(!raf)raf=requestAnimationFrame(loop)
 }
 function loop(now){
  raf=0
  const dt=last?Math.min(now-last,50):16.7
  if(dt>=15){
   if(!still)time+=dt
   last=now
   const ease=1-Math.exp(-dt/260)
   scrollPos+=(offset-scrollPos)*.22;x+=(tx-x)*ease;y+=(ty-y)*ease;draw()
  }
  sync()
 }
 intro.onpointermove=e=>{tx=e.clientX/w-.5;ty=(e.clientY-intro.getBoundingClientRect().top)/h-.5;sync()}
 intro.onpointerleave=()=>{tx=ty=0;sync()}
 if(ctx){
  new ResizeObserver(size).observe(intro)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;follow();sync()}).observe(intro)
 }else intro.classList.add('static')
 let drag=0,running,oldIndex=0,fill,down=null,suppress=false
 const svg=content=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+content+'</svg>'
 const scaleBar=$('.thumbs')
 const ticks=buttons.map((b,n)=>{
  b.insertAdjacentHTML('beforeend','<span aria-hidden="true" class="teeth">'+'<i></i>'.repeat(7)+'</span><b aria-hidden="true">0'+(n+1)+'</b>')
  b.title=b.getAttribute('aria-label')
  return [...b.querySelectorAll('i')]
 })
 let point=null,scrub=false
 const locate=e=>Math.max(0,Math.min(4,Math.floor((e.clientX-scaleBar.getBoundingClientRect().left)*5/scaleBar.clientWidth)))
 scaleBar.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0){point=null;return}
  scrub=false;point=e.clientX
 }
 scaleBar.onpointermove=e=>{
  if(point===null||!e.isPrimary)return
  if(Math.abs(e.clientX-point)>6){
   scaleBar.setPointerCapture(e.pointerId);scrub=true
   if(locate(e)!==index)show(locate(e))
  }
 }
 scaleBar.onpointerup=scaleBar.onpointercancel=()=>{point=null;setTimeout(()=>scrub=false,50)}
 scaleBar.addEventListener('click',e=>{if(scrub&&e.detail){e.preventDefault();e.stopPropagation()}},true)
 function progress(){
  sync();fill?.cancel()
  for(const row of ticks)for(const tick of row)tick.classList.remove('lit')
  const animations=[]
  fill={cancel:()=>animations.forEach(a=>a.cancel()),pause:()=>animations.forEach(a=>a.pause())}
  if(inGallery&&auto&&!motion.matches&&!document.hidden){
   ticks[index].forEach((tick,k)=>animations.push(tick.animate([{color:'#91ffff',backgroundColor:'#91ffff',boxShadow:'0 0 6px #67f5ff80'}],{duration:340,delay:k*1100,fill:'forwards'})))
  }
  play.innerHTML=svg(auto?'<path d="M9 5v14m6-14v14" stroke-width="2.4"/>':'<path d="M20 10a8 8 0 1 0-2 7.6M20 4v6h-6"/>')
  play.title=auto?(en?'Pause slideshow':'自動送りを停止'):(en?'Resume slideshow':'自動送りを再開')
  play.setAttribute('aria-label',play.title)
 }


 function change(url,i,n){
  const offset=(n-oldIndex+5)%5
  const sign=offset===1?1:offset===4?-1:0
  const pitch=right.getBoundingClientRect().left-track.getBoundingClientRect().left
  const delta=sign*pitch+drag
  running?.cancel()
  if(!motion.matches){
   if(!scrub&&(sign||drag))running=track.animate([{transform:'translateX('+delta+'px)'},{transform:'translateX(0px)'}],{duration:560,easing:'cubic-bezier(.2,.82,.18,1)'})
   else if(!scrub)running=art.animate([{opacity:.35},{opacity:1}],260)
  }
  art.src=url;sides(n);tone=oldIndex=n;grad=null;draw()
  drag=0;track.style.transform=''
 }
 function cancelDrag(){
  if(!down)return
  down=null;drag=0;track.style.transform=''
  schedule()
 }
 stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0){cancelDrag();return}
  suppress=false;down={id:e.pointerId,x:e.clientX,y:e.clientY}
  clearInterval(timer);fill?.pause()
 })
 document.addEventListener('pointerdown',e=>{if(!e.isPrimary)cancelDrag()},true)
 window.addEventListener('pointermove',e=>{
  if(!down||down.id!==e.pointerId)return
  const dx=e.clientX-down.x,dy=e.clientY-down.y
  if(!suppress&&Math.abs(dy)>Math.max(7,Math.abs(dx))){cancelDrag();return}
  if(!suppress&&Math.abs(dx)<7)return
  if(!suppress){running?.cancel();stage.setPointerCapture(e.pointerId)}
  suppress=true
  drag=Math.sign(dx)*Math.min(track.clientWidth,Math.abs(dx))
  if(!motion.matches)track.style.transform='translateX('+drag+'px)'
 })
 window.addEventListener('pointerup',e=>{
  if(!down||down.id!==e.pointerId)return
  down=null
  if(suppress)show(index-(Math.abs(drag)>40?Math.sign(drag):0))
  else schedule()
 })
 window.addEventListener('pointercancel',cancelDrag)
 window.addEventListener('blur',cancelDrag)
 stage.addEventListener('click',e=>{if(suppress&&e.detail){e.stopPropagation();e.preventDefault()}},true)
 left.onclick=()=>show(index-1);right.onclick=()=>show(index+1)

 stage.addEventListener('touchmove',e=>{
  if(!down||!e.cancelable||e.touches.length!==1)return
  const t=e.touches[0]
  if(Math.abs(t.clientX-down.x)>Math.abs(t.clientY-down.y))e.preventDefault()
 },{passive:false})

 for(const id of ['prev','next','expand']){
  $('#'+id).innerHTML='<svg width="34" height="22" viewBox="0 0 34 22" fill="none" stroke="currentColor" stroke-width="1.4"><path d="'+(id==='expand'?'M7 9V2h7m6 0h7v7M7 13v7h7m6 0h7v-7':'M1 11h31M23 2l9 9-9 9')+'"/></svg>'
 }
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');io.unobserve(e.target)}}),{threshold:.08})
 document.querySelectorAll('#about,#sdgs,#contact,#cta').forEach(e=>io.observe(e))

 let inGallery=false
 new IntersectionObserver(([e])=>{inGallery=e.isIntersecting&&e.intersectionRatio>=.27;schedule()},{threshold:.28}).observe(stage)
 function schedule(){
  clearInterval(timer)

  play.setAttribute('aria-pressed',String(auto))
  gallery.classList.toggle('running',auto);progress()

  if(inGallery&&auto&&!document.hidden&&!dialog.open)timer=setInterval(()=>show(index+1,false),8000)
 }
 function show(i,manual=true){
  if(manual)auto=false
  index=(i+buttons.length)%buttons.length
  const img=buttons[index].firstElementChild
  const alt=index===1&&alternate
  const url=alt?'assets/Thk1W5g.png':img.src
  change(url,i,index)
  art.alt=alt?img.alt.replace('C language','Cgengokyo'):img.alt
  variant.hidden=index!==1
  variant.innerHTML=svg('<path d="m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5"/>')+(alt?'C language':'Cgengokyo')
  variant.setAttribute('aria-label',(en?'Switch lettering to ':'別表記に切替 ')+variant.textContent)
  buttons.forEach((b,n)=>b.setAttribute('aria-pressed',n===index))
  $('output').firstChild.data='0'+(index+1)+' '
  schedule()
 }
 buttons.forEach((b,i)=>b.onclick=()=>show(i))
 variant.onclick=()=>{alternate=!alternate;show(index)}
 $('#prev').onclick=()=>show(index-1)
 $('#next').onclick=()=>show(index+1)
 play.onclick=()=>{auto=!auto;schedule()}
 gallery.onkeydown=e=>{
  if(!stage.contains(e.target)&&!e.target.closest(".deck")&&e.target!==variant)return
  if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return
  const to={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:4}[e.key]
  if(to!==undefined){e.preventDefault();show(to);if(e.target.closest('.thumbs'))buttons[index].focus();else if(e.target.hidden)$('#next').focus()}
 }
 $('#zoom').onclick=$('#expand').onclick=()=>{
  const big=$('dialog img')
  big.src=art.src;big.alt=art.alt
  auto=false;dialog.showModal();schedule()
  $('.viewer').classList.remove('large');$('#scale').setAttribute('aria-pressed','false')
  $('.viewer').scrollTo(0,0);$('#close').focus()
 }
 $('#scale').onclick=()=>{
  const large=$('.viewer').classList.toggle('large')
  $('#scale').setAttribute('aria-pressed',large)
  $('.viewer').scrollLeft=large?($('.viewer').scrollWidth-$('.viewer').clientWidth)/2:0
 }
 $('#close').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.onclose=sync
 motion.onchange=()=>{still=motion.matches;freeze.hidden=motion.matches;mark();if(motion.matches){auto=false;running?.cancel()}schedule()}
 document.addEventListener('visibilitychange',schedule)
 schedule()
}
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('/official-sites/sw-cgengokyo.js',{scope:'/official-sites/',updateViaCache:'none'}).catch(console.warn)
}
menu.addEventListener('click',()=>{if(nav.classList.contains('open'))nav.querySelector('a').focus()})
document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&e.target!==menu)toggle(false)})
window.addEventListener('online',()=>{const map=$('iframe');if(map)map.src=map.src})
