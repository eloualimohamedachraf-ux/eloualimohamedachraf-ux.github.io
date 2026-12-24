(()=>{
const canvas=document.querySelector('#world'), ctx=canvas.getContext('2d'),pause=document.querySelector('#pause')
const {PI,sin,cos,sqrt}=Math,rad=PI/180,tau=2*PI,R=263
let seed=125,rand=()=> (seed=seed*16807%2147483647)/2147483647
let motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,drag,lon=-7,lat=22,clock=0,last=0
const points=[],sky=[],ports=[[-6.91,32.88],[-74,40.7],[-46,-23],[31,30],[55,25],[13,52],[77,28],[18,-34],[-.1,51],[36,-1],[-99,19],[104,1],[139,35],[2,6],[-118,34],[37,56]]
function sphere(l,b){return [sin(l*rad)*cos(b*rad),sin(b*rad),cos(l*rad)*cos(b*rad)]}
for(let i=0;i<land.length;i+=2)points.push([...sphere(land[i]/10,land[i+1]),rand()])
for(let i=0;i<490;i++){const a=rand()*tau,r=R+rand()*160;sky.push([cos(a)*r,sin(a)*r,rand(),a])}
let ca,sa,cb,sb
function project([x,y,z]){
 const v=x*sa+z*ca
 return [(x*ca-z*sa)*R,(v*sb-y*cb)*R,y*sb+v*cb]
}
function circle(x,y,r,fill){
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=fill;ctx.fill()
}
function glow(x,y,r,c){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#1dffcc00');circle(x,y,r,g)
}
function ring(x,y,r,color,w=1){
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
}
const grid=[]
for(let l=-180;l<180;l+=15)grid.push(Array.from({length:91},(_,i)=>sphere(l,2*i-90)))
for(let b=-75;b<=75;b+=15)grid.push(Array.from({length:181},(_,i)=>sphere(2*i-180,b)))
const routes=[[0,1],[0,2],[0,4],[0,5],[0,7],[0,8],[0,13],[5,4],[1,8],[1,10],[1,2],[4,6],[9,7],[3,9],[5,15],[6,11],[11,12],[12,15],[12,14],[10,14],[2,7],[8,3],[4,9],[13,2],[6,15]]
const stops=ports.map(p=>sphere(...p))
const paths=routes.map(([j,k],i)=>{
 let start=stops[j],end=stops[k]
 let span=Math.hypot(...end.map((v,n)=>v-start[n]))
 return Array.from({length:80},(_,n)=>{
 let u=n/79,pt=start.map((v,k)=>v*(1-u)+end[k]*u),s=(1+span*(.15+.045*(i%4))*sin(u*PI))/Math.hypot(...pt)
 return pt.map(a=>a*s)
 })
})
function stroke(points,color,width,route=false){
 ctx.beginPath();let draw=false
 for(let v of points){
  let [x,y,z]=project(v)
  if(z>=0||route&&x*x+y*y>R*R){if(draw)ctx.lineTo(x,y);else ctx.moveTo(x,y);draw=true}
  else draw=false
 }
 ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
}
function render(){
 ca=cos(lon*rad);sa=sin(lon*rad);cb=cos(lat*rad);sb=sin(lat*rad)
 ctx.setTransform(canvas.width/800,0,0,canvas.width/800,canvas.width/2,canvas.height/2)
 ctx.clearRect(-400,-400,800,800)
 for(const [x,y,c,a] of sky){
  ctx.globalAlpha=c*(.52+.35*sin(clock+a*42))*Math.min(1,(420-Math.hypot(x,y))/58)
  ctx.fillStyle='#7cffe1';ctx.fillRect(x,y,c*2.7,c*2.7)
 }
 ctx.globalAlpha=1
 const halo=ctx.createRadialGradient(0,0,246,0,0,366)
 halo.addColorStop(0,'#36f1b960');halo.addColorStop(.26,'#0bdfad23');halo.addColorStop(1,'#12a78400')
 circle(0,0,366,halo)
 ring(0,0,303,'#5cefca25');ctx.setLineDash([3,10]);ring(0,0,342,'#57ffd035');ctx.setLineDash([])
 ctx.save();ctx.rotate(clock*.018)
 for(let i=0;i<180;i++){
  ctx.rotate(tau/180);ctx.fillStyle=i%15?'#4effca35':'#9bffeb98';ctx.fillRect(0,-310,1,i%15?3:10)
 }
 ctx.restore()
 const g=ctx.createRadialGradient(70,60,10,0,0,R)
 for(const [pos,color] of [[0,'#020c12'],[.58,'#04171b'],[.88,'#052725'],[.96,'#094039'],[1,'#146357']])g.addColorStop(pos,color)
 circle(0,0,R,g)
 for(const row of grid)stroke(row,'#38dfc030',.8)
 ctx.fillStyle='#66ffda'
 for(let i=0;i<points.length;i++){
  const a=points[i],v=a[0]*sa+a[2]*ca,z=a[1]*sb+v*cb
  if(z<0)continue
  const x=(a[0]*ca-a[2]*sa)*R,y=(v*sb-a[1]*cb)*R
  const size=(1.25+a[3]*1.18)*(.6+.48*z)
  ctx.globalAlpha=.38+a[3]*.58
  ctx.fillRect(x-size/2,y-size/2,size,size)
 }
 ctx.globalAlpha=1
 ring(0,0,R,'#64ffdb99',1.6);ring(0,0,R+5,'#64ffdb40',1)
 for(let i=0;i<paths.length;i++){
  let path=paths[i]
  stroke(path,i<7?'#88ffe2b0':'#45eac180',i<7?1.45:1.05,true)
  let n=Math.floor((clock*(.14+i%5*.04)+i*.341)%1*79)
  let [x,y,z]=project(path[n])
  if(z>0||x*x+y*y>R*R){glow(x,y,9,'#26ffbcbc');circle(x,y,2.1,'#efffff')}
 }
 stops.forEach((pt,i)=>{
  let [x,y,z]=project(pt)
  if(z<0)return
  glow(x,y,i?18:35,'#00ffbbd9');ring(x,y,i?7:12,'#70ffdbbb')
  if(!i)ring(x,y,14+clock*10%18,'rgba(68,255,201,'+(1-(clock*10%18)/18)+')',2)
  circle(x,y,i?3.2:5.5,'#dafff5')
 })
 for(let j=0;j<2;j++){
  ctx.save();ctx.rotate(j?.6:-.42)
  let a=clock*(j?-.12:.17)+(j?3.9:1)
  ctx.beginPath();ctx.ellipse(0,0,378,151,0,0,PI);ctx.strokeStyle='#81ffe04f';ctx.lineWidth=1.2;ctx.stroke()
  ctx.beginPath();ctx.ellipse(0,0,378,151,0,PI,PI+.68);ctx.stroke()
  ctx.beginPath();ctx.ellipse(0,0,378,151,0,-.68,0);ctx.stroke()
  a=(a%tau+tau)%tau
  if(a<PI+.68||a>tau-.68){let x=378*cos(a),y=151*sin(a);glow(x,y,19,'#4dffcc');circle(x,y,3.6,'white')}
  ctx.restore()
 }
}
function size(){canvas.width=canvas.height=Math.min(1450,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)));render()}
new ResizeObserver(size).observe(canvas)
new IntersectionObserver(es=>{visible=es[0].isIntersecting}).observe(canvas)
function tick(now){
 if(now-last>39){
 let dt=Math.min(.08,(now-last)/1000);last=now
 if(motion&&visible&&!drag){clock+=dt;lon+=dt*1.4;render()}
 }
 requestAnimationFrame(tick)
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,lon,lat]}
const clamp=n=>Math.max(-65,Math.min(65,n))
canvas.onpointermove=e=>{if(drag){lon=drag[2]-(e.clientX-drag[0])*150/canvas.clientWidth;lat=clamp(drag[3]+(e.clientY-drag[1])*.23);render()}}
canvas.onlostpointercapture=()=>drag=null
canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();lon+=e.key=='ArrowLeft'?8:e.key=='ArrowRight'?-8:0;lat=clamp(lat+(e.key=='ArrowUp'?-7:e.key=='ArrowDown'?7:0));render()}}
function sync(){
 const fr=document.documentElement.lang==='fr'
 pause.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor">'+(motion?'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>':'<path d="M7 4v16l13-8z"/>')+'</svg>'
 pause.setAttribute('aria-label',motion?'Pause':fr?'Reprendre':'Play')
 canvas.setAttribute('aria-label',fr?'Globe en 3D. Faites glisser ou utilisez les flèches.':'3D globe. Drag or use arrow keys.')
}
pause.onclick=()=>{motion=!motion;sync()}
document.addEventListener('language',sync);size();sync();requestAnimationFrame(tick)
})()
