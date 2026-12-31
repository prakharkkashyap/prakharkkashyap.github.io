const clock = document.querySelector('time');
const localTime = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',timeStyle:'short'});
function updateClock(){ clock.textContent = localTime.format(new Date())+' IST'; }
updateClock();
setInterval(updateClock, 10000);

// Each line is one cross-section of the same traveling wave.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const toggle = document.querySelector('figcaption button');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduce.matches, visible = true, elapsed = 0, last = 0, frame;
let target = 0, drift = 0, width, height;
function draw(){
  ctx.clearRect(0,0,width,height);
  const t = elapsed * 0.00046;
  const lines = width < 480 ? 56 : 88;
  const packets = [];
  for(let i=0; i<=lines; i++){
    const v=i/lines, phase = v*3.6 + .34*Math.sin(t);
    const packet = (i*.343 + elapsed*.000063)%1;
    ctx.beginPath();
    for(let j=0; j<=180; j++){
      const u=j/180, taper=Math.pow(Math.sin(Math.PI*u),.72);
      const x=width*(.02+.96*u);
      const y=height*(.16+.65*(.59-.23*u + (v-.5)*(.1+.33*taper)
        + taper*(.29*Math.sin(u*7.4+phase+.37*drift)
        + .105*Math.sin(12*u-phase*.77+t*.48) + drift*.09)));
      ctx.lineTo(x,y);
      if(i%13===4 && j===Math.round(packet*180)) packets.push([x,y]);
    }
    ctx.strokeStyle='rgba(31,52,235,'+(.46+.52*v)+')';
    ctx.lineWidth=width<480?.85:1.1;
    ctx.stroke();
  }
  ctx.fillStyle='#ff5c2d';
  for(const [x,y] of packets){
    ctx.beginPath();ctx.arc(x,y,width<480?3.6:5,0,Math.PI*2);ctx.fill();
  }
}
function animate(now){
  if(now-last>=32){
    elapsed+=Math.min(now-last,60);
    last=now;
    drift+=(target-drift)*.09;
    draw();
  }
  frame=requestAnimationFrame(animate);
}
function sync(){
  cancelAnimationFrame(frame);
  const label=playing?'Pause animation':'Play animation';
  toggle.textContent=playing?'Ⅱ':'▶';
  toggle.title=label;
  toggle.setAttribute('aria-label',label);
  if(playing && visible && !document.hidden) frame=requestAnimationFrame(animate);
}
new ResizeObserver(()=>{
  width=canvas.clientWidth; height=canvas.clientHeight;
  const scale=Math.min(devicePixelRatio,2);
  canvas.width=width*scale; canvas.height=height*scale;
  ctx.setTransform(scale,0,0,scale,0,0);
  draw();
}).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
canvas.onpointermove=e=>{target=2*e.offsetY/height-1};
canvas.onpointerleave=()=>{target=0};
toggle.hidden=false;
toggle.onclick=()=>{playing=!playing;sync()};
reduce.onchange=()=>{playing=!reduce.matches;sync()};
document.addEventListener('visibilitychange',sync);
sync();
