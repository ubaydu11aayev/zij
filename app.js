const NOTES={
sirius:'Tungi osmondagi eng yorqin yulduz. Arabcha nomi — Shi’ro. Masofasi 8,6 yorug‘lik yili.',
arcturus:'Yunoncha «ayiq qo‘riqchisi». Yetti qaroqchi dumining egri chizig‘ini davom ettirsangiz, unga yetasiz.',
vega:'Arabcha «an-nasr al-voqi’», «qo‘nayotgan burgut» iborasidan. Masofasi 25 yorug‘lik yili.',
capella:'Lotincha «echkicha». Aslida bir-biriga yaqin yulduzlar tizimi.',
rigel:'Arabcha «rijl» — «oyoq». Orionning oyog‘ida turadi.',
procyon:'Yunoncha «itdan oldingi»: shimolda Siriusdan oldin chiqadi.',
betelgeuse:'Arabcha «yad al-javzo», «Javzoning qo‘li» iborasidan. Qizil o‘ta gigant.',
altair:'Arabcha «an-nasr at-toir» — «uchayotgan burgut». Masofasi 17 yorug‘lik yili.',
aldebaran:'Arabcha «ad-dabaron» — «ortidan boruvchi»: Hulkarga ergashib yuradi.',
spica:'Lotincha «boshoq». Sunbula burjining eng yorqin yulduzi.',
antares:'Yunoncha «Aresga raqib»: qizg‘ish rangi Marsga o‘xshaydi.',
pollux:'Yunon afsonasidagi egizaklardan biri. Kastordan biroz yorqinroq.',
fomalhaut:'Arabcha «fam al-hut» — «baliq og‘zi».',
deneb:'Arabcha «zanab» — «dum». Oqqushning dumida turadi.',
regulus:'Lotincha «kichik shoh». Arabcha nomi — «qalb al-asad», ya’ni «sher yuragi».',
castor:'Egizaklarning ikkinchisi. Aslida olti yulduzdan iborat tizim.',
polaris:'Shimol tomonni ko‘rsatadi va osmonda deyarli qimirlamaydi. Balandligi joyning kengligiga yaqin.'};
const $=id=>document.getElementById(id),canvas=$('chart'),ctx=canvas.getContext('2d');
const byId=Object.fromEntries(STARS.map(s=>[s.id,s]));
let selected='polaris',spots=[];
const now=new Date(Date.now()+5*36e5);
if(now.getUTCHours()<6)now.setUTCDate(now.getUTCDate()-1); // tong otmagan bo'lsa, kechagi kecha
const today=now.toISOString().slice(0,10);
$('day').value=today;
const DIRS=['shimol','shimoli-sharq','sharq','janubi-sharq','janub','janubi-g‘arb','g‘arb','shimoli-g‘arb'];
const list=$('list');
for(const id in NOTES){
  const li=document.createElement('li'),b=document.createElement('button'),n=document.createElement('b'),t=document.createElement('span');
  b.type='button';b.dataset.id=id;n.textContent=byId[id].name;t.textContent=NOTES[id];b.append(n,t);li.append(b);list.append(li);
  b.onclick=()=>{selected=id;draw();$('osmon').scrollIntoView()};
}
function draw(){
  const min=+$('time').value,lst=siderealDeg(momentOf($('day').value||today,min));
  const clock=String(Math.floor(min/60)%24).padStart(2,'0')+':'+String(min%60).padStart(2,'0');
  $('clock').textContent=clock;$('time').setAttribute('aria-valuetext',clock);
  const size=canvas.clientWidth,dpr=devicePixelRatio||1;
  canvas.width=canvas.height=Math.round(size*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const c=size/2,R=c-36,pos={};
  for(const s of STARS){const h=horizontal(s,lst),p=project(h);pos[s.id]={...h,x:c+p.x*R,y:c+p.y*R}}
  ctx.fillStyle='#0f2761';ctx.beginPath();ctx.arc(c,c,R,0,7);ctx.fill();
  ctx.lineWidth=1;ctx.strokeStyle='#36569f';
  for(const k of [1/3,2/3]){ctx.beginPath();ctx.arc(c,c,R*k,0,7);ctx.stroke()}
  ctx.strokeStyle='#7fd6d0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(c,c,R,0,7);ctx.stroke();
  ctx.fillStyle='#f4f7fb';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 17px "Alegreya Sans",Candara,sans-serif';
  for(const [t,x,y] of [['Sh',c,12],['J',c,size-11],['Shq',14,c],['G‘',size-12,c]])ctx.fillText(t,x,y);
  ctx.save();ctx.beginPath();ctx.arc(c,c,R-1,0,7);ctx.clip();
  ctx.strokeStyle='#7fd6d0';ctx.lineWidth=1.2;
  const labels=[];
  for(const f of FIGURES){
    for(const path of f.paths)for(let i=1;i<path.length;i++){
      const a=pos[path[i-1]],b=pos[path[i]];if(a.alt<0||b.alt<0)continue;
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    }
    const pts=[...new Set(f.paths.flat())].map(i=>pos[i]);
    if(size>430&&pts.every(p=>p.alt>4))labels.push([f.name,pts.reduce((a,p)=>a+p.x,0)/pts.length,Math.max(...pts.map(p=>p.y))+17]);
  }
  spots=[];
  for(const s of STARS){
    const p=pos[s.id];if(p.alt<0)continue;
    ctx.fillStyle=['betelgeuse','antares','aldebaran','arcturus'].includes(s.id)?'#ffc09a':'#fff';
    ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1.3,4.6-s.mag*1.1)*Math.max(.7,size/700),0,7);ctx.fill();
    if(NOTES[s.id])spots.push({id:s.id,x:p.x,y:p.y});
  }
  ctx.font='500 15px "Alegreya Sans",Candara,sans-serif';ctx.fillStyle='#a9e6e1';for(const l of labels)ctx.fillText(...l);
  const p=pos[selected],s=byId[selected];
  if(p.alt>=0){
    ctx.strokeStyle=ctx.fillStyle='#f6d98b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,12,0,7);ctx.stroke();
    ctx.font='700 17px "Alegreya Sans",Candara,sans-serif';const left=p.x>c;ctx.textAlign=left?'right':'left';ctx.fillText(s.name,p.x+(left?-18:18),p.y);
  }
  ctx.restore();
  $('sname').textContent=s.name;$('snote').textContent=NOTES[selected];
  $('spos').textContent=p.alt>=0?`Ufqdan ${Math.round(p.alt)}° balandda, ${DIRS[Math.round(p.az/45)%8]} tomonda.`:'Bu paytda ufq ostida. Soatni yoki kechani o‘zgartirib ko‘ring.';
  for(const b of list.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.id===selected);
}
canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect(),d=s=>Math.hypot(s.x-e.clientX+r.left,s.y-e.clientY+r.top);
  const near=spots.sort((a,b)=>d(a)-d(b))[0];if(near&&d(near)<30){selected=near.id;draw()}
};
$('day').oninput=$('time').oninput=draw;
new ResizeObserver(draw).observe(canvas);
document.fonts?.ready.then(draw);
