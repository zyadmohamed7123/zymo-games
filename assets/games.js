const GAMES=[
{id:'snake',name:'لعبة الثعبان',emoji:'🐍',cat:'ذكاء',desc:'العاب ذكاء كلاسيكية: كل النقط وكبّر الثعبان بدون ما تخبط'},
{id:'memory',name:'لعبة الذاكرة',emoji:'🧠',cat:'ذكاء',desc:'العاب ذكاء وتركيز: طابق البطاقات المتشابهة'},
{id:'tictactoe',name:'إكس أو ضد الكمبيوتر',emoji:'❌',cat:'ذكاء',desc:'العاب ذكاء: العب إكس أو ضد ذكاء اصطناعي'},
{id:'reaction',name:'سرعة رد الفعل',emoji:'⚡',cat:'مهارة',desc:'العاب مهارة: اختبر سرعة رد فعلك بالملي ثانية'},
{id:'puzzle2048',name:'لعبة 2048',emoji:'🔢',cat:'ذكاء',desc:'العاب ذكاء أرقام: ادمج الأرقام ووصل لـ2048'},
{id:'mines',name:'كاسحة الألغام',emoji:'💣',cat:'ذكاء',desc:'العاب ذكاء: اكشف الخانات وتجنب الألغام'},
{id:'breakout',name:'كسر الطوب',emoji:'🧱',cat:'أكشن',desc:'العاب أكشن كلاسيكية: اكسر كل الطوب بالكرة'},
{id:'flappy',name:'الطائر الطائر',emoji:'🐤',cat:'أكشن',desc:'العاب أطفال وأكشن: عدّي بين المواسير'},
{id:'aim',name:'تدريب التصويب',emoji:'🎯',cat:'حرب',desc:'العاب حرب وتصويب: اضرب الأهداف بسرعة ودقة'},
{id:'math',name:'تحدي الحساب',emoji:'➗',cat:'أطفال',desc:'العاب أطفال تعليمية: حل مسائل حسابية بسرعة'},
{id:'color',name:'مطابقة الألوان',emoji:'🎨',cat:'بنات',desc:'العاب بنات وألوان: اختار اللون الصح بسرعة'},
{id:'stack',name:'برج المكعبات',emoji:'🏗️',cat:'مهارة',desc:'العاب مهارة: ابنِ أعلى برج ممكن'},
{id:'racing',name:'سباق السيارات',emoji:'🏎️',cat:'سيارات',desc:'العاب سيارات: تفادى العربيات واجمع النقط'},
{id:'penalty',name:'ضربات جزاء',emoji:'⚽',cat:'رياضة',desc:'العاب كرة قدم: سدد ضربات جزاء واهزم الحارس'}];
const $=s=>document.querySelector(s);
function score(t){$('#score').textContent=t}
function btn(t,f){const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=f;$('#game').appendChild(b);return b}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;$('#game').appendChild(c);return[c,c.getContext('2d')]}
const R={
snake(){let[c,x]=canvas(360,360);let s=[[8,8]],d=[1,0],f=[14,8],sc=0,alive=1;
const loop=setInterval(()=>{if(!alive)return;let h=[s[0][0]+d[0],s[0][1]+d[1]];
if(h[0]<0||h[1]<0||h[0]>17||h[1]>17||s.some(p=>p[0]==h[0]&&p[1]==h[1])){alive=0;score('انتهت اللعبة! النقاط: '+sc);clearInterval(loop);return}
s.unshift(h);if(h[0]==f[0]&&h[1]==f[1]){sc+=10;f=[Math.random()*18|0,Math.random()*18|0]}else s.pop();
x.fillStyle='#111';x.fillRect(0,0,360,360);x.fillStyle='red';x.fillRect(f[0]*20,f[1]*20,18,18);x.fillStyle='#22c55e';s.forEach(p=>x.fillRect(p[0]*20,p[1]*20,18,18));score('النقاط: '+sc)},140);
addEventListener('keydown',e=>{let k={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(k&&!(k[0]==-d[0]&&k[1]==-d[1]))d=k});
let tx,ty;c.ontouchstart=e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY};
c.ontouchend=e=>{let dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;d=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]};btn('العب من جديد',()=>location.reload())},
memory(){let icons=['🍎','🍌','🍇','🍓','🍍','🥝','🍑','🍒'],deck=[...icons,...icons].sort(()=>Math.random()-.5),open=[],done=0,moves=0;
deck.forEach(ic=>{let b=document.createElement('button');b.className='cell';b.textContent='؟';b.onclick=()=>{if(b.textContent!='؟'||open.length==2)return;b.textContent=ic;open.push(b);
if(open.length==2){moves++;if(open[0].textContent==open[1].textContent){done++;open=[];if(done==8)score('مبروك! خلصت في '+moves+' حركة')}else setTimeout(()=>{open.forEach(o=>o.textContent='؟');open=[]},700)}
score('الحركات: '+moves)};$('#game').appendChild(b)});score('طابق كل البطاقات')},
tictactoe(){let b=Array(9).fill(''),cells=[];
const win=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const won=p=>win.some(w=>w.every(i=>b[i]==p));
function ai(){let e=b.map((v,i)=>v?'':i).filter(v=>v!=='');
for(let p of['O','X'])for(let i of e){b[i]=p;let w=won(p);b[i]='';if(w)return i}
return e[Math.random()*e.length|0]}
for(let i=0;i<9;i++){let c=document.createElement('button');c.className='cell';c.onclick=()=>{if(b[i]||won('X')||won('O'))return;b[i]='X';c.textContent='X';
if(won('X'))return score('كسبت! 🎉');let j=ai();if(j===undefined)return score('تعادل!');
b[j]='O';cells[j].textContent='O';if(won('O'))score('الكمبيوتر كسب!')};cells.push(c);$('#game').appendChild(c);if(i%3==2)$('#game').appendChild(document.createElement('br'))}
score('انت X، العب أول حركة');btn('من جديد',()=>location.reload())},
reaction(){let b=btn('استنى اللون الأخضر...',()=>{});b.style.cssText='width:280px;height:180px;font-size:22px;background:#dc2626;color:#fff';
let t0,ready=0;setTimeout(()=>{b.style.background='#16a34a';b.textContent='اضغط دلوقتي!';t0=performance.now();ready=1},1200+Math.random()*2500);
b.onclick=()=>{if(!ready){score('بدري! استنى الأخضر');return}score('زمن رد فعلك: '+Math.round(performance.now()-t0)+' ملي ثانية');b.textContent='العب تاني';b.onclick=()=>location.reload()}},
puzzle2048(){let g=Array(16).fill(0);const add=()=>{let e=g.map((v,i)=>v?null:i).filter(v=>v!==null);if(e.length)g[e[Math.random()*e.length|0]]=Math.random()<.9?2:4};
add();add();let cells=[];for(let i=0;i<16;i++){let c=document.createElement('button');c.className='cell';cells.push(c);$('#game').appendChild(c);if(i%4==3)$('#game').appendChild(document.createElement('br'))}
const draw=()=>{cells.forEach((c,i)=>{c.textContent=g[i]||'';c.style.background=g[i]?'hsl('+(45-Math.log2(g[i])*8)+',90%,45%)':'#262c5c'});score('أعلى رقم: '+Math.max(...g))};
function move(dir){let old=g.join();for(let r=0;r<4;r++){let idx=[0,1,2,3].map(k=>dir<2?r*4+k:k*4+r);if(dir%2)idx.reverse();
let vals=idx.map(i=>g[i]).filter(v=>v);for(let k=0;k<vals.length-1;k++)if(vals[k]==vals[k+1]){vals[k]*=2;vals.splice(k+1,1)}
idx.forEach((i,k)=>g[i]=vals[k]||0)}if(g.join()!=old){add();draw()}}
addEventListener('keydown',e=>{let m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!==undefined)move(m)});
[['⬆️',2],['⬇️',3],['➡️',1],['⬅️',0]].forEach(([t,d])=>btn(t,()=>move(d)));draw()},
mines(){let N=8,M=10,mines=new Set();while(mines.size<M)mines.add(Math.random()*64|0);let opened=0;
for(let i=0;i<64;i++){let c=document.createElement('button');c.className='cell';c.style.cssText='width:40px;height:40px;font-size:16px';
c.onclick=()=>{if(c.disabled)return;c.disabled=1;if(mines.has(i)){c.textContent='💣';score('بووم! خسرت');return}
let r=i/N|0,col=i%N,n=0;for(let dr=-1;dr<2;dr++)for(let dc=-1;dc<2;dc++){let rr=r+dr,cc=col+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N&&mines.has(rr*N+cc))n++}
c.textContent=n||'·';opened++;score('فتحت '+opened+' من '+(64-M));if(opened==64-M)score('مبروك كسبت! 🎉')};
$('#game').appendChild(c);if(i%8==7)$('#game').appendChild(document.createElement('br'))}score('تجنب 10 ألغام')},
breakout(){let[c,x]=canvas(380,420),px=150,bx=190,by=300,vx=3,vy=-3,bricks=[];
for(let r=0;r<5;r++)for(let col=0;col<8;col++)bricks.push({x:col*46+6,y:r*22+30,on:1});
c.onmousemove=c.ontouchmove=e=>{let r=c.getBoundingClientRect(),cx=(e.touches?e.touches[0].clientX:e.clientX)-r.left;px=Math.max(0,Math.min(300,cx-40))};
let sc=0;(function loop(){x.fillStyle='#111';x.fillRect(0,0,380,420);x.fillStyle='#f59e0b';x.fillRect(px,400,80,12);
x.beginPath();x.arc(bx,by,8,0,7);x.fillStyle='#fff';x.fill();bx+=vx;by+=vy;
if(bx<8||bx>372)vx*=-1;if(by<8)vy*=-1;if(by>392&&bx>px&&bx<px+80)vy=-Math.abs(vy);
bricks.forEach(b=>{if(!b.on)return;x.fillStyle='#db2777';x.fillRect(b.x,b.y,42,18);
if(bx>b.x&&bx<b.x+42&&by>b.y&&by<b.y+18){b.on=0;vy*=-1;sc+=10}});
score('النقاط: '+sc);if(by>430){score('انتهت! النقاط: '+sc);return}requestAnimationFrame(loop)})();
btn('من جديد',()=>location.reload())},
flappy(){let[c,x]=canvas(360,480),y=240,v=0,pipes=[],sc=0,frame=0,dead=0;
const flap=()=>v=-8;c.onclick=flap;addEventListener('keydown',e=>{if(e.code=='Space')flap()});
(function loop(){if(dead)return;frame++;v+=.45;y+=v;if(frame%95==0)pipes.push({x:360,g:90+Math.random()*220});
x.fillStyle='#38bdf8';x.fillRect(0,0,360,480);x.fillStyle='#16a34a';
pipes=pipes.filter(p=>p.x>-60);pipes.forEach(p=>{p.x-=3;x.fillRect(p.x,0,55,p.g);x.fillRect(p.x,p.g+130,55,480);
if(p.x==60)sc++;if(75>p.x&&45<p.x+55&&(y<p.g||y>p.g+130))dead=1});
x.font='34px serif';x.fillText('🐤',45,y);score('النقاط: '+sc);
if(y>480||y<0)dead=1;if(dead){score('انتهت! النقاط: '+sc);btn('من جديد',()=>location.reload());return}requestAnimationFrame(loop)})()},
aim(){let[c,x]=canvas(380,380),tx=190,ty=190,hits=0,shots=0,t0=Date.now();
const draw=()=>{x.fillStyle='#111';x.fillRect(0,0,380,380);[30,20,10].forEach((r,i)=>{x.beginPath();x.arc(tx,ty,r,0,7);x.fillStyle=['#dc2626','#fff','#dc2626'][i];x.fill()})};
c.onclick=e=>{let r=c.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;shots++;
if(Math.hypot(mx-tx,my-ty)<30){hits++;tx=40+Math.random()*300;ty=40+Math.random()*300;draw()}
score('إصابات: '+hits+' / '+shots+' — الوقت: '+Math.round((Date.now()-t0)/1000)+' ثانية');
if(hits>=15)score('خلصت 15 هدف في '+Math.round((Date.now()-t0)/1000)+' ثانية 🎯')};draw();score('اضرب الهدف 15 مرة')},
math(){let sc=0,n=0;const q=()=>{if(n>=10){score('نتيجتك: '+sc+' من 10');btn('العب تاني',()=>location.reload());return}
let a=2+Math.random()*11|0,b=2+Math.random()*11|0,op=['+','-','×'][Math.random()*3|0];
let ans=op=='+'?a+b:op=='-'?a-b:a*b;score('سؤال '+(n+1)+': '+a+' '+op+' '+b+' = ؟');
$('#game').innerHTML='';[ans,ans+2,ans-3,ans+5].sort(()=>Math.random()-.5).forEach(v=>btn(v,()=>{if(v==ans)sc++;n++;q()}))};q()},
color(){let cols=[['أحمر','#dc2626'],['أزرق','#2563eb'],['أخضر','#16a34a'],['أصفر','#eab308'],['بنفسجي','#9333ea'],['برتقالي','#ea580c']],sc=0,n=0;
const q=()=>{if(n>=10){score('نتيجتك: '+sc+' من 10');btn('العب تاني',()=>location.reload());return}
let target=cols[Math.random()*cols.length|0],ink=cols[Math.random()*cols.length|0];
score('اضغط على اللون المكتوب، مش لون الحبر!');
$('#game').innerHTML='<div style="font-size:44px;font-weight:800;color:'+ink[1]+'">'+target[0]+'</div>';
cols.forEach(([name,hex])=>{let b=btn(name,()=>{if(name==target[0])sc++;n++;q()});b.style.background=hex;b.style.color='#fff';b.style.margin='4px'})};q()},
stack(){let[c,x]=canvas(360,460),blocks=[{x:80,w:200}],cur={x:0,w:200,dir:3},y=420,sc=0,dead=0;
c.onclick=()=>{let top=blocks[blocks.length-1],overlap=Math.min(cur.x+cur.w,top.x+top.w)-Math.max(cur.x,top.x);
if(overlap<=0){dead=1;score('وقع البرج! ارتفاعك: '+sc);btn('من جديد',()=>location.reload());return}
cur={x:Math.max(cur.x,top.x),w:overlap,dir:3+sc*.2};blocks.push({...cur});sc++;y-=26;cur.x=0;score('الارتفاع: '+sc)};
(function loop(){if(dead)return;x.fillStyle='#111';x.fillRect(0,0,360,460);
blocks.forEach((b,i)=>{x.fillStyle='hsl('+(i*28)+',85%,55%)';x.fillRect(b.x,434-i*26,b.w,24)});
cur.x+=cur.dir;if(cur.x+cur.w>360||cur.x<0)cur.dir*=-1;
x.fillStyle='#fff';x.fillRect(cur.x,434-blocks.length*26,cur.w,24);requestAnimationFrame(loop)})();
score('اضغط عشان تنزّل المكعب')},
racing(){let[c,x]=canvas(320,460),px=140,cars=[],sc=0,frame=0,dead=0;
const move=e=>{let r=c.getBoundingClientRect(),cx=(e.touches?e.touches[0].clientX:e.clientX)-r.left;px=Math.max(10,Math.min(260,cx-25))};
c.onmousemove=move;c.ontouchmove=move;
(function loop(){if(dead)return;frame++;if(frame%70==0)cars.push({x:20+Math.random()*240,y:-70});
x.fillStyle='#1f2937';x.fillRect(0,0,320,460);x.strokeStyle='#fbbf24';x.setLineDash([24,24]);
x.beginPath();x.moveTo(160,0);x.lineTo(160,460);x.stroke();
cars=cars.filter(o=>o.y<500);cars.forEach(o=>{o.y+=5;x.font='46px serif';x.fillText('🚗',o.x,o.y);
if(Math.abs(o.x-px)<42&&o.y>360&&o.y<440)dead=1;if(o.y==465)sc++});
x.font='52px serif';x.fillText('🏎️',px,440);score('عديت: '+sc+' عربية');
if(dead){score('خبطت! عديت '+sc+' عربية');btn('من جديد',()=>location.reload());return}requestAnimationFrame(loop)})()},
penalty(){let sc=0,n=0;const q=()=>{if(n>=5){score('سجلت '+sc+' من 5 ⚽');btn('العب تاني',()=>location.reload());return}
score('ضربة '+(n+1)+' من 5: اختار مكان التسديد');$('#game').innerHTML='<div style="font-size:60px">🥅🧤</div>';
['شمال فوق','يمين فوق','في النص','شمال تحت','يمين تحت'].forEach((t,i)=>btn(t,()=>{
let keeper=Math.random()*5|0;if(i==keeper)score('الحارس صدها! 🧤');else{sc++;score('جووون! ⚽')}n++;setTimeout(q,900)}))};q()}
};
if(typeof module!=='undefined')module.exports={GAMES,R};
