// ZyMo Games 3B — original board/card/word/quiz games. No external libraries.
window.R = window.R || {};
(function(){
'use strict';
const R = window.R;
const G = () => document.getElementById('game');
const SC = t => { const e=document.getElementById('score'); if(e) e.textContent=t; };
const rnd = n => Math.random()*n|0;
const shuffle = a => { for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];} return a; };
const choice = a => a[rnd(a.length)];
let timers=[];
function later(fn,ms){ const id=setTimeout(fn,ms); timers.push(id); return id; }
function every(fn,ms){ const id=setInterval(fn,ms); timers.push(id); return id; }
function reset(){ timers.forEach(id=>{clearTimeout(id);clearInterval(id);}); timers=[]; G().innerHTML=''; }
function h(tag,cls,txt,parent){ const e=document.createElement(tag); if(cls)e.className=cls; if(txt!=null)e.textContent=txt; (parent||G()).appendChild(e); return e; }
function btn(txt,fn,parent,cls){ const b=h('button','z3btn '+(cls||''),txt,parent); b.type='button'; b.onclick=fn; return b; }
function row(parent,cls){ return h('div','z3row '+(cls||''),null,parent); }
function msg(t,parent){ return h('p','z3msg',t,parent); }
function bar(buttons){ const r=row(); buttons.forEach(([t,f])=>btn(t,f,r)); return r; }
function fmtTime(s){ return (s/60|0)+':'+String(s%60).padStart(2,'0'); }
if(!document.getElementById('z3style')){
  const st=document.createElement('style'); st.id='z3style';
  st.textContent = `
  .z3row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:10px 0}
  .z3btn{background:#f59e0b;color:#111;border:0;border-radius:14px;padding:12px 18px;cursor:pointer;font-size:16px;font-weight:700;min-height:48px;font-family:inherit}
  .z3btn:active{transform:scale(.97)} .z3btn.alt{background:#262c5c;color:#fff} .z3btn:disabled{opacity:.45;cursor:default}
  .z3msg{font-size:17px;line-height:1.7;margin:10px auto;max-width:640px}
  .z3board{display:grid;gap:2px;justify-content:center;margin:12px auto;direction:ltr;max-width:96vw}
  .z3sq{border:0;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;font-family:inherit;position:relative;border-radius:4px;min-height:0}
  .z3sq.sel{outline:3px solid #f59e0b;outline-offset:-3px} .z3sq.hint::after{content:'';position:absolute;width:26%;height:26%;border-radius:50%;background:rgba(22,163,74,.75)}
  .z3sq.last{box-shadow:inset 0 0 0 3px rgba(245,158,11,.8)}
  .z3hand{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px auto;max-width:760px;direction:ltr}
  .z3card{width:52px;height:74px;border-radius:8px;background:#fff;color:#111;border:2px solid #94a3b8;font-size:17px;font-weight:800;cursor:pointer;padding:2px;line-height:1.15;font-family:inherit;position:relative}
  .z3card.red{color:#dc2626} .z3card.back{background:repeating-linear-gradient(45deg,#7c3aed,#7c3aed 6px,#5b21b6 6px,#5b21b6 12px);color:transparent}
  .z3card.sel{outline:3px solid #f59e0b;transform:translateY(-8px)} .z3card:disabled{opacity:.55}
  .z3pile{min-width:52px;min-height:74px;border:2px dashed #4b528f;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#9aa1d6;font-size:13px;padding:2px}
  .z3cols{display:flex;gap:6px;justify-content:center;align-items:flex-start;direction:ltr;overflow-x:auto;padding:6px 2px}
  .z3col{display:flex;flex-direction:column;min-width:52px}
  .z3col .z3card{margin-top:-46px} .z3col .z3card:first-child{margin-top:0}
  .z3opt{display:block;width:min(520px,92vw);margin:8px auto;text-align:right;background:#262c5c;color:#fff;border:2px solid #3b4378;border-radius:14px;padding:14px 16px;font-size:17px;cursor:pointer;min-height:52px;font-family:inherit}
  .z3opt.ok{background:#14532d;border-color:#22c55e} .z3opt.bad{background:#7f1d1d;border-color:#ef4444} .z3opt:disabled{cursor:default}
  .z3prog{height:12px;background:#262c5c;border-radius:8px;overflow:hidden;max-width:560px;margin:8px auto}
  .z3prog>i{display:block;height:100%;background:#f59e0b;transition:width .3s}
  .z3input{font-size:20px;padding:12px;border-radius:12px;border:2px solid #3b4378;background:#171b38;color:#fff;text-align:center;width:min(340px,90vw);font-family:inherit}
  .z3key{min-width:44px;height:52px;border-radius:10px;border:0;background:#262c5c;color:#fff;font-size:19px;cursor:pointer;font-family:inherit;padding:0 6px}
  .z3key.ok{background:#16a34a} .z3key.mid{background:#ca8a04} .z3key.no{background:#1e293b;color:#64748b}
  .z3tile{width:46px;height:46px;border-radius:8px;border:0;font-size:22px;font-weight:800;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center}
  .z3die{width:56px;height:56px;border-radius:12px;background:#fff;color:#111;font-size:34px;display:inline-flex;align-items:center;justify-content:center;margin:4px;border:3px solid #94a3b8;cursor:pointer;font-family:inherit}
  .z3die.held{border-color:#f59e0b;background:#fef3c7}
  table.z3tbl{margin:10px auto;border-collapse:collapse;font-size:15px} .z3tbl td,.z3tbl th{border:1px solid #3b4378;padding:7px 12px}
  .z3tbl button{background:none;border:0;color:#fbbf24;font:inherit;cursor:pointer;font-weight:700}
  @media(max-width:600px){.z3card{width:44px;height:64px;font-size:15px}.z3col{min-width:44px}.z3col .z3card{margin-top:-40px}.z3pile{min-width:44px;min-height:64px}}`;
  document.head.appendChild(st);
}
/* ---------- shared playing-card helpers ---------- */
const SUITS=['♠','♥','♦','♣'], RANKS=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function deck52(){ const d=[]; for(let s=0;s<4;s++) for(let r=1;r<=13;r++) d.push({r,s,up:true}); return shuffle(d); }
function cardEl(c,fn,parent){ const b=h('button','z3card'+((c.s===1||c.s===2)?' red':'')+(c.up?'':' back'),c.up?RANKS[c.r]+SUITS[c.s]:'🂠',parent); if(fn)b.onclick=fn; return b; }
const isRed=c=>c.s===1||c.s===2;

/* ================= CHESS (own engine: legal moves, castling, en passant, promotion, check/mate) ================= */
const CH_VAL={p:100,n:320,b:330,r:500,q:900,k:20000};
const CH_GLYPH={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
function chStart(){ const b=Array(64).fill('');
  const back='rnbqkbnr'; for(let i=0;i<8;i++){ b[i]=back[i]; b[8+i]='p'; b[48+i]='P'; b[56+i]=back[i].toUpperCase(); }
  return {b,turn:'w',castle:{K:1,Q:1,k:1,q:1},ep:-1,half:0}; }
const chColor=p=>p?(p===p.toUpperCase()?'w':'b'):null;
function chAttacked(b,sq,by){ const r=sq>>3,c=sq&7;
  const pr=by==='w'?r+1:r-1; for(const dc of[-1,1]){ const cc=c+dc; if(pr>=0&&pr<8&&cc>=0&&cc<8&&b[pr*8+cc]===(by==='w'?'P':'p'))return true; }
  for(const[dr,dc]of[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]){ const rr=r+dr,cc=c+dc; if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===(by==='w'?'N':'n'))return true; }
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){ if(!dr&&!dc)continue; const rr=r+dr,cc=c+dc; if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===(by==='w'?'K':'k'))return true; }
  const slide=(dirs,types)=>{ for(const[dr,dc]of dirs){ let rr=r+dr,cc=c+dc; while(rr>=0&&rr<8&&cc>=0&&cc<8){ const p=b[rr*8+cc]; if(p){ if(chColor(p)===by&&types.includes(p.toLowerCase()))return true; break; } rr+=dr;cc+=dc; } } return false; };
  return slide([[1,0],[-1,0],[0,1],[0,-1]],'rq')||slide([[1,1],[1,-1],[-1,1],[-1,-1]],'bq'); }
function chPseudo(st,color){ const b=st.b,moves=[];
  for(let i=0;i<64;i++){ const p=b[i]; if(!p||chColor(p)!==color)continue; const r=i>>3,c=i&7,t=p.toLowerCase();
    const add=(to,extra)=>moves.push(Object.assign({from:i,to},extra||{}));
    if(t==='p'){ const dir=color==='w'?-1:1, start=color==='w'?6:1, last=color==='w'?0:7;
      const one=(r+dir)*8+c;
      if(r+dir>=0&&r+dir<8&&!b[one]){ if(r+dir===last)for(const pr of['q','r','b','n'])add(one,{promo:pr}); else add(one);
        const two=(r+2*dir)*8+c; if(r===start&&!b[two])add(two,{dbl:1}); }
      for(const dc of[-1,1]){ const cc=c+dc,rr=r+dir; if(cc<0||cc>7||rr<0||rr>7)continue; const to=rr*8+cc;
        if(b[to]&&chColor(b[to])!==color){ if(rr===last)for(const pr of['q','r','b','n'])add(to,{promo:pr}); else add(to); }
        else if(to===st.ep)add(to,{epCap:1}); }
    } else if(t==='n'||t==='k'){ const ds=t==='n'?[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
      for(const[dr,dc]of ds){ const rr=r+dr,cc=c+dc; if(rr<0||rr>7||cc<0||cc>7)continue; const to=rr*8+cc; if(!b[to]||chColor(b[to])!==color)add(to); }
      if(t==='k'){ const home=color==='w'?60:4, enemy=color==='w'?'b':'w';
        if(i===home&&!chAttacked(b,home,enemy)){
          const ks=color==='w'?'K':'k', qs=color==='w'?'Q':'q';
          if(st.castle[ks]&&!b[home+1]&&!b[home+2]&&b[home+3]===(color==='w'?'R':'r')&&!chAttacked(b,home+1,enemy)&&!chAttacked(b,home+2,enemy))add(home+2,{castle:'K'});
          if(st.castle[qs]&&!b[home-1]&&!b[home-2]&&!b[home-3]&&b[home-4]===(color==='w'?'R':'r')&&!chAttacked(b,home-1,enemy)&&!chAttacked(b,home-2,enemy))add(home-2,{castle:'Q'}); } }
    } else { const dirs=t==='r'?[[1,0],[-1,0],[0,1],[0,-1]]:t==='b'?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
      for(const[dr,dc]of dirs){ let rr=r+dr,cc=c+dc; while(rr>=0&&rr<8&&cc>=0&&cc<8){ const to=rr*8+cc;
        if(!b[to])add(to); else{ if(chColor(b[to])!==color)add(to); break; } rr+=dr;cc+=dc; } } }
  } return moves; }
function chApply(st,m){ const b=st.b.slice(), p=b[m.from], color=chColor(p);
  const castle=Object.assign({},st.castle); let half=(p.toLowerCase()==='p'||b[m.to]||m.epCap)?0:st.half+1;
  b[m.from]=''; if(m.epCap)b[m.to+(color==='w'?8:-8)]='';
  b[m.to]=m.promo?(color==='w'?m.promo.toUpperCase():m.promo):p;
  if(m.castle==='K'){ const home=color==='w'?60:4; b[home+1]=b[home+3]; b[home+3]=''; }
  if(m.castle==='Q'){ const home=color==='w'?60:4; b[home-1]=b[home-4]; b[home-4]=''; }
  if(p==='K'){castle.K=castle.Q=0;} if(p==='k'){castle.k=castle.q=0;}
  const rookSq={63:'K',56:'Q',7:'k',0:'q'};
  if(rookSq[m.from])castle[rookSq[m.from]]=0; if(rookSq[m.to])castle[rookSq[m.to]]=0;
  return {b,turn:color==='w'?'b':'w',castle,ep:m.dbl?(m.from+m.to)/2:-1,half}; }
function chLegal(st,color){ color=color||st.turn;
  return chPseudo(st,color).filter(m=>{ const ns=chApply(Object.assign({},st,{turn:color}),m);
    const k=ns.b.indexOf(color==='w'?'K':'k'); return !chAttacked(ns.b,k,color==='w'?'b':'w'); }); }
function chEval(st){ let s=0; for(let i=0;i<64;i++){ const p=st.b[i]; if(!p)continue; const t=p.toLowerCase(),r=i>>3,c=i&7;
    let v=CH_VAL[t]; if(t==='p')v+=(p==='P'?(6-r):(r-1))*8;
    if(t==='n'||t==='b')v+=(3.5-Math.abs(3.5-c))+(3.5-Math.abs(3.5-r))*2;
    if(t==='q')v+=2; s+=chColor(p)==='w'?v:-v; } return s; }
function chSearch(st,depth,alpha,beta){ const moves=chLegal(st);
  if(!moves.length){ const k=st.b.indexOf(st.turn==='w'?'K':'k');
    return chAttacked(st.b,k,st.turn==='w'?'b':'w')?(st.turn==='w'?-99999-depth:99999+depth):0; }
  if(st.half>=100)return 0;
  if(depth===0)return chEval(st);
  moves.sort((a,b2)=>((st.b[b2.to]?CH_VAL[st.b[b2.to].toLowerCase()]:0)-(st.b[a.to]?CH_VAL[st.b[a.to].toLowerCase()]:0)));
  if(st.turn==='w'){ let best=-1e9; for(const m of moves){ best=Math.max(best,chSearch(chApply(st,m),depth-1,alpha,beta)); alpha=Math.max(alpha,best); if(beta<=alpha)break; } return best; }
  let best=1e9; for(const m of moves){ best=Math.min(best,chSearch(chApply(st,m),depth-1,alpha,beta)); beta=Math.min(beta,best); if(beta<=alpha)break; } return best; }
function chessGame(){
  let st,sel=-1,legal=[],mode='ai-w',depth=2,history=[],lastMove=null,over=false,thinking=false;
  const names={w:'الأبيض',b:'الأسود'};
  function aiColor(){ return mode==='ai-w'?'b':mode==='ai-b'?'w':null; }
  function status(){ const moves=chLegal(st), k=st.b.indexOf(st.turn==='w'?'K':'k');
    const inCheck=chAttacked(st.b,k,st.turn==='w'?'b':'w');
    if(!moves.length){ over=true; return inCheck?('كش مات! 🏆 فاز '+names[st.turn==='w'?'b':'w']):'تعادل — لا توجد حركات قانونية (جمود)'; }
    if(st.half>=100){ over=true; return 'تعادل بقاعدة الخمسين حركة'; }
    const pieces=st.b.filter(Boolean);
    if(pieces.length<=3&&!pieces.some(p=>'pqr'.includes(p.toLowerCase()))){ over=true; return 'تعادل — مادة غير كافية للمات'; }
    return 'دور '+names[st.turn]+(inCheck?' — كش! ⚠️':'')+(aiColor()===st.turn?' (الكمبيوتر يفكر...)':''); }
  function draw(){ reset(); const wrap=h('div'); wrap.style.maxWidth='560px'; wrap.style.margin='auto';
    const ctl=row(wrap);
    [['ضد الكمبيوتر (أبيض)','ai-w'],['ضد الكمبيوتر (أسود)','ai-b'],['لاعبان','2p']].forEach(([t,m])=>{
      const b=btn(t,()=>{mode=m;init();},ctl,mode===m?'':'alt'); });
    const ctl2=row(wrap); msg('الصعوبة:',ctl2);
    [[1,'سهل'],[2,'متوسط'],[3,'صعب']].forEach(([d,t])=>btn(t,()=>{depth=d;draw();},ctl2,depth===d?'':'alt'));
    const size=Math.min(56,Math.floor((Math.min(innerWidth,520)-16)/8));
    const bd=h('div','z3board',null,wrap); bd.style.gridTemplateColumns='repeat(8,'+size+'px)';
    const flip=mode==='ai-b';
    for(let vi=0;vi<8;vi++)for(let vj=0;vj<8;vj++){ const r=flip?7-vi:vi, c=flip?7-vj:vj, i=r*8+c, p=st.b[i];
      const sq=h('button','z3sq',p?CH_GLYPH[p.toLowerCase()]:'',bd);
      sq.style.width=sq.style.height=size+'px'; sq.style.fontSize=(size*0.72)+'px';
      sq.style.background=(r+c)%2?'#b58863':'#f0d9b5';
      if(p){ sq.style.color=chColor(p)==='w'?'#fff':'#111'; sq.style.textShadow=chColor(p)==='w'?'0 0 3px #000,0 1px 2px #000':'0 0 2px #fff8'; }
      if(i===sel)sq.classList.add('sel');
      if(lastMove&&(i===lastMove.from||i===lastMove.to))sq.classList.add('last');
      if(sel>=0&&legal.some(m=>m.from===sel&&m.to===i))sq.classList.add('hint');
      sq.onclick=()=>tap(i); }
    const capW=[],capB=[]; const startCount={p:8,n:2,b:2,r:2,q:1};
    const cur={}; st.b.forEach(p=>{if(p)cur[p]=(cur[p]||0)+1;});
    for(const t of 'qrnbp'){ const missW=startCount[t]-(cur[t.toUpperCase()]||0), missB=startCount[t]-(cur[t]||0);
      for(let i=0;i<missB;i++)capW.push(CH_GLYPH[t]); for(let i=0;i<missW;i++)capB.push(CH_GLYPH[t]); }
    msg('أسر الأبيض: '+(capW.join(' ')||'—')+' | أسر الأسود: '+(capB.join(' ')||'—'),wrap);
    SC(status());
    bar2(wrap); }
  function bar2(wrap){ const r=row(wrap);
    btn('لعبة جديدة',init,r);
    btn('تراجع ↩',()=>{ if(thinking||!history.length)return;
      const steps=aiColor()?Math.min(2,history.length):1;
      for(let i=0;i<steps;i++)st=history.pop(); sel=-1;over=false;lastMove=null;draw(); },r,'alt');
    btn('تلميح 💡',()=>{ if(over||thinking)return; const m=bestMove(st.turn); if(m){sel=m.from;legal=chLegal(st);draw();
      SC('تلميح: حرّك القطعة المحددة إلى الخانة الخضراء');} },r,'alt'); }
  function bestMove(color){ const moves=chLegal(st); if(!moves.length)return null;
    let best=null,bestScore=color==='w'?-1e9:1e9;
    for(const m of shuffle(moves.slice())){ const s=chSearch(chApply(st,m),depth-1,-1e9,1e9)+(depth===1?rnd(60)-30:0);
      if(color==='w'?s>bestScore:s<bestScore){bestScore=s;best=m;} } return best; }
  function doMove(m){ history.push(st); st=chApply(st,m); lastMove=m; sel=-1; draw(); maybeAI(); }
  function maybeAI(){ if(over||aiColor()!==st.turn)return; thinking=true; SC(status());
    later(()=>{ thinking=false; const m=bestMove(st.turn); if(m)doMove(m); else draw(); },350); }
  function tap(i){ if(over||thinking||aiColor()===st.turn)return;
    if(sel>=0){ const cand=legal.filter(m=>m.from===sel&&m.to===i);
      if(cand.length){ if(cand[0].promo){ promoPick(cand); return; } doMove(cand[0]); return; } }
    if(st.b[i]&&chColor(st.b[i])===st.turn){ sel=i; legal=chLegal(st); draw(); }
    else if(sel>=0){ sel=-1; draw(); } }
  function promoPick(cand){ const wrap=G(); const r=row(wrap); msg('اختر قطعة الترقية:',r);
    cand.forEach(m=>{ const b=btn(CH_GLYPH[m.promo],()=>doMove(m),r); b.style.fontSize='30px'; }); }
  function init(){ st=chStart(); sel=-1; history=[]; lastMove=null; over=false; thinking=false; draw(); maybeAI(); }
  init();
  msg('شطرنج كامل بقوانينه: تبييت، أسر بالمرور، ترقية، كش وكش مات. اضغط قطعتك ثم الخانة الخضراء.');
}

/* ================= CHECKERS (mandatory captures, multi-jump, kings, AI + 2P) ================= */
function ckMoves(b,color){ const caps=[],quiet=[];
  for(let i=0;i<64;i++){ const v=b[i]; if(!v||v%10!==color)continue; const king=v>10,r=i>>3,c=i&7;
    const dirs=king?[[-1,-1],[-1,1],[1,-1],[1,1]]:(color===1?[[-1,-1],[-1,1]]:[[1,-1],[1,1]]);
    for(const[dr,dc]of dirs){ const r1=r+dr,c1=c+dc; if(r1<0||r1>7||c1<0||c1>7)continue;
      const j=r1*8+c1;
      if(!b[j])quiet.push([i,j]);
      else if(b[j]%10===3-color){ const r2=r+2*dr,c2=c+2*dc;
        if(r2>=0&&r2<8&&c2>=0&&c2<8&&!b[r2*8+c2])caps.push([i,r2*8+c2]); } } }
  return caps.length?{moves:caps,capture:true}:{moves:quiet,capture:false}; }
function ckApplyPath(b,path,color){ const nb=b.slice(); let cur=path[0];
  for(let s=1;s<path.length;s++){ const to=path[s];
    if(Math.abs((to>>3)-(cur>>3))===2)nb[((cur>>3)+(to>>3))/2*8+((cur&7)+(to&7))/2]=0;
    nb[to]=nb[cur]; nb[cur]=0; cur=to; }
  const r=cur>>3; if((color===1&&r===0)||(color===2&&r===7))nb[cur]=color+10;
  return nb; }
function ckPaths(b,color){ const {moves,capture}=ckMoves(b,color); if(!capture)return moves.map(m=>m);
  const out=[];
  function extend(board,path){ const cur=path[path.length-1]; const v=board[cur];
    // further captures for this piece only (before crowning ends turn in our rules if crowned mid-jump: stop)
    const r=cur>>3; if(v<=10&&((color===1&&r===0)||(color===2&&r===7))){ out.push(path); return; }
    const sub=ckMoves(board,color);
    const next=sub.capture?sub.moves.filter(m=>m[0]===cur):[];
    if(!next.length){ out.push(path); return; }
    for(const[,to]of next){ const nb=ckApplyPath(board,[cur,to],color); extend(nb,path.concat(to)); } }
  for(const[from,to]of moves){ const nb=ckApplyPath(b,[from,to],color); extend(nb,[from,to]); }
  return out; }
function ckEval(b){ let s=0; for(let i=0;i<64;i++){ const v=b[i]; if(!v)continue; const r=i>>3;
    let val=v>10?300:100; if(v<=10)val+=(v%10===1?(7-r):r)*4;
    if((i&7)===0||(i&7)===7)val+=5; s+=v%10===1?val:-val; } return s; }
function ckSearch(b,color,depth,alpha,beta){ const paths=ckPaths(b,color);
  if(!paths.length)return color===1?-99999-depth:99999+depth;
  if(depth===0)return ckEval(b);
  if(color===1){ let best=-1e9; for(const p of paths){ best=Math.max(best,ckSearch(ckApplyPath(b,p,1),2,depth-1,alpha,beta)); alpha=Math.max(alpha,best); if(beta<=alpha)break; } return best; }
  let best=1e9; for(const p of paths){ best=Math.min(best,ckSearch(ckApplyPath(b,p,2),1,depth-1,alpha,beta)); beta=Math.min(beta,best); if(beta<=alpha)break; } return best; }
function checkersGame(){
  let b,turn,sel,mode='ai',depth=4,over,chain=null,history=[];
  function init(){ b=Array(64).fill(0);
    for(let i=0;i<64;i++){ const r=i>>3,c=i&7; if((r+c)%2){ if(r<3)b[i]=2; if(r>4)b[i]=1; } }
    turn=1; sel=-1; over=false; chain=null; history=[]; draw(); }
  function legalPaths(){ return ckPaths(b,turn); }
  function draw(){ reset(); const ctl=row();
    [['ضد الكمبيوتر','ai'],['لاعبان','2p']].forEach(([t,m])=>btn(t,()=>{mode=m;init();},ctl,mode===m?'':'alt'));
    [[2,'سهل'],[4,'متوسط'],[6,'صعب']].forEach(([d,t])=>btn(t,()=>{depth=d;draw();},ctl,depth===d?'':'alt'));
    const size=Math.min(52,Math.floor((Math.min(innerWidth,480)-16)/8));
    const bd=h('div','z3board'); bd.style.gridTemplateColumns='repeat(8,'+size+'px)';
    const paths=over?[]:legalPaths();
    const froms=new Set(paths.map(p=>chain?chain:p[0]));
    for(let i=0;i<64;i++){ const r=i>>3,c=i&7,v=b[i];
      const sq=h('button','z3sq',v?(v>10?'👑':'●'):'',bd);
      sq.style.width=sq.style.height=size+'px'; sq.style.fontSize=(size*0.62)+'px';
      sq.style.background=(r+c)%2?'#334155':'#e2e8f0';
      if(v)sq.style.color=v%10===1?'#ef4444':'#111827';
      if(i===sel)sq.classList.add('sel');
      if(sel>=0&&paths.some(p=>(chain?p[0]===chain:p[0]===sel)&&p[1]===i&&(chain||p[0]===sel)))sq.classList.add('hint');
      sq.onclick=()=>tap(i,paths); }
    const n1=b.filter(v=>v%10===1).length,n2=b.filter(v=>v%10===2).length;
    if(over)SC('انتهت اللعبة! '+(n1&&paths.length?'':'')+over);
    else SC('🔴 الأحمر: '+n1+' | ⚫ الأسود: '+n2+' — دور '+(turn===1?'الأحمر 🔴':'الأسود ⚫')+(chain?' — أكمل القفز!':(paths.length&&Math.abs((paths[0][1]>>3)-(paths[0][0]>>3))===2?' — الأكل إجباري!':'')));
    const r2=row(); btn('لعبة جديدة',init,r2);
    btn('تراجع ↩',()=>{ if(!history.length)return; const steps=mode==='ai'?Math.min(2,history.length):1;
      for(let i=0;i<steps;i++){ const s=history.pop(); b=s.b; turn=s.turn; } sel=-1;chain=null;over=false;draw(); },r2,'alt');
    msg('الأكل إجباري، والقفز المتعدد مسموح في نفس الدور. القطعة التي تصل للنهاية تُتوَّج ملكًا 👑 يتحرك في كل الاتجاهات القطرية.'); }
  function endTurn(){ sel=-1; chain=null; turn=3-turn;
    if(!ckPaths(b,turn).length){ over='فاز '+(turn===1?'الأسود ⚫':'الأحمر 🔴')+' 🏆'; draw(); return; }
    draw(); if(mode==='ai'&&turn===2&&!over)later(aiMove,450); }
  function aiMove(){ const paths=ckPaths(b,2); if(!paths.length)return;
    let best=null,bestScore=1e9;
    for(const p of shuffle(paths.slice())){ const s=ckSearch(ckApplyPath(b,p,2),1,depth-1,-1e9,1e9)+(depth===2?rnd(40)-20:0);
      if(s<bestScore){bestScore=s;best=p;} }
    history.push({b:b.slice(),turn}); b=ckApplyPath(b,best,2); endTurn(); }
  function tap(i,paths){ if(over||(mode==='ai'&&turn===2))return;
    const cur=chain!=null?chain:sel;
    if(cur>=0){ const p=paths.find(p=>(chain!=null?p[0]===chain:p[0]===sel)&&p[1]===i);
      if(p){ if(chain==null)history.push({b:b.slice(),turn});
        const isCap=Math.abs((i>>3)-(cur>>3))===2;
        b=ckApplyPath(b,[cur,i],turn);
        if(isCap){ const more=ckPaths(b,turn).filter(q=>q[0]===i&&Math.abs((q[1]>>3)-(i>>3))===2);
          const crowned=b[i]>10&&((turn===1&&(i>>3)===0)||(turn===2&&(i>>3)===7));
          if(more.length&&!crowned){ chain=i; sel=i; draw(); return; } }
        endTurn(); return; } }
    if(chain!=null)return;
    if(b[i]%10===turn&&paths.some(p=>p[0]===i)){ sel=i; draw(); } }
  init();
}

/* ================= BACKGAMMON-LITE vs AI ================= */
// points[0..23] signed: + player (moves 23->0, home 0..5), - AI (moves 0->23, home 18..23)
function bgStart(){ const p=Array(24).fill(0);
  p[23]=2;p[12]=5;p[7]=3;p[5]=5; p[0]=-2;p[11]=-5;p[16]=-3;p[18]=-5;
  return {p,bar:[0,0],off:[0,0]}; } // bar/off index 0=player,1=AI
function bgClone(s){ return {p:s.p.slice(),bar:s.bar.slice(),off:s.off.slice()}; }
function bgMovesForDie(s,player,die){ // player 1 or -1 ; returns [{from,to}] from/to: -1=bar entry source marker uses 'bar', to 'off'
  const idx=player===1?0:1, moves=[];
  const blocked=i=>player===1?s.p[i]<=-2:s.p[i]>=2;
  const own=i=>player===1?s.p[i]>0:s.p[i]<0;
  if(s.bar[idx]>0){ const to=player===1?24-die:die-1; if(!blocked(to))moves.push({from:'bar',to,die}); return moves; }
  const homeRange=player===1?[0,5]:[18,23];
  const allHome=s.p.every((v,i)=>!own(i)||(i>=homeRange[0]&&i<=homeRange[1]));
  for(let i=0;i<24;i++){ if(!own(i))continue; const to=player===1?i-die:i+die;
    if(to>=0&&to<24){ if(!blocked(to))moves.push({from:i,to,die}); }
    else if(allHome){ const exact=player===1?i===die-1:i===24-die;
      const beyond=player===1?s.p.some((v,j)=>j>i&&j<=5&&v>0):s.p.some((v,j)=>j<i&&j>=18&&v<0);
      if(exact||!beyond)moves.push({from:i,to:'off',die}); } }
  return moves; }
function bgApply(s,player,m){ const ns=bgClone(s), idx=player===1?0:1;
  if(m.from==='bar')ns.bar[idx]--; else ns.p[m.from]-=player;
  if(m.to==='off')ns.off[idx]++;
  else{ if(ns.p[m.to]===-player){ ns.p[m.to]=0; ns.bar[1-idx]++; } ns.p[m.to]+=player; }
  return ns; }
function bgSequences(s,player,dice){ // all maximal sequences (use as many dice as possible; higher die if only one usable)
  let results=[];
  function rec(state,ds,path){ if(!ds.length){ results.push({state,path}); return; }
    let any=false; const seen=new Set();
    for(let di=0;di<ds.length;di++){ if(seen.has(ds[di]))continue; seen.add(ds[di]);
      for(const m of bgMovesForDie(state,player,ds[di])){ any=true;
        rec(bgApply(state,player,m),ds.filter((_,j)=>j!==di),path.concat(m)); } }
    if(!any)results.push({state,path}); }
  rec(s,dice,[]);
  const maxLen=Math.max(...results.map(r=>r.path.length));
  results=results.filter(r=>r.path.length===maxLen);
  if(maxLen===1&&dice.length===2&&dice[0]!==dice[1]){ const hi=Math.max(...dice);
    const withHi=results.filter(r=>r.path[0].die===hi); if(withHi.length)results=withHi; }
  return results; }
function bgEval(s){ // higher = better for player
  let score=(s.off[0]-s.off[1])*30+(s.bar[1]-s.bar[0])*25;
  for(let i=0;i<24;i++){ const v=s.p[i];
    if(v>0){ score+=(24-i)*v*0.6; if(v===1)score-=6; if(v>=2&&i<=5)score+=4; }
    if(v<0){ score-=(i+1)*(-v)*0.6; if(v===-1)score+=6; if(v<=-2&&i>=18)score-=4; } }
  return score; }
function backgammonGame(){
  let s,dice=[],seqs=[],sel=null,phase='roll',wins=[0,0],msgTxt='';
  function init(){ s=bgStart(); dice=[]; seqs=[]; sel=null; phase='roll'; msgTxt='اضغط رمي النرد لتبدأ'; draw(); }
  function draw(){ reset();
    msg('🎲 طاولة الزهر: أنت الأبيض ⚪ تتحرك من اليمين لليسار نحو بيتك (أسفل اليسار) ثم تُخرج قطعك. اضرب قطعة الخصم المنفردة لترجعها للبداية!');
    const board=h('div'); board.style.cssText='direction:ltr;max-width:720px;margin:auto;background:#7c4a21;border-radius:14px;padding:8px';
    const mkRow=idxs=>{ const r=h('div',null,null,board); r.style.cssText='display:grid;grid-template-columns:repeat(13,1fr);gap:2px';
      idxs.forEach((i,k)=>{ if(k===6){ const barCell=h('button','z3sq','',r);
          barCell.style.cssText='background:#5b3413;color:#fff;min-height:86px;font-size:15px;border-radius:6px';
          barCell.textContent='⚪'+s.bar[0]+' ⚫'+s.bar[1];
          barCell.onclick=()=>tap('bar'); if(sel==='bar')barCell.classList.add('sel'); }
        const cell=h('button','z3sq','',r);
        const v=s.p[i], n=Math.abs(v);
        cell.style.cssText='min-height:86px;border-radius:6px;flex-direction:column;font-size:19px;line-height:1.05;background:'+(i%2?'#e7c496':'#a9743f');
        cell.innerHTML='<span style="font-size:11px;color:#3f2a12">'+(i+1)+'</span>'+(n?('<span>'+(v>0?'⚪':'⚫').repeat(Math.min(n,5))+(n>5?'<b style="color:#111">×'+n+'</b>':'')+'</span>'):'');
        if(sel===i)cell.classList.add('sel');
        if(sel!==null&&seqs.some(q=>q.path[0]&&q.path[0].from===sel&&q.path[0].to===i))cell.classList.add('hint');
        cell.onclick=()=>tap(i); }); };
    mkRow([12,13,14,15,16,17,18,19,20,21,22,23]);
    const mid=h('div',null,null,board); mid.style.cssText='display:flex;justify-content:space-between;color:#fff;padding:4px 6px;font-size:15px';
    mid.innerHTML='<span>بيت الكمبيوتر ⚫ (19-24)</span><span>أخرجت ⚪ '+s.off[0]+'/15 | أخرج ⚫ '+s.off[1]+'/15</span><span>بيتك ⚪ (1-6)</span>';
    mkRow([11,10,9,8,7,6,5,4,3,2,1,0]);
    const r=row();
    if(phase==='roll')btn('🎲 ارمِ النرد',roll,r);
    if(phase==='move'){ h('span',null,'النرد المتبقي: '+dice.map(d=>'⚀⚁⚂⚃⚄⚅'[d-1]).join(' '),r);
      if(sel!==null&&seqs.some(q=>q.path[0]&&q.path[0].from===sel&&q.path[0].to==='off'))
        btn('إخراج القطعة ⤴',()=>tap('off'),r); }
    btn('لعبة جديدة',init,r,'alt');
    SC('انتصاراتك: '+wins[0]+' | الكمبيوتر: '+wins[1]+' — '+msgTxt); }
  function roll(){ const d1=1+rnd(6),d2=1+rnd(6);
    dice=d1===d2?[d1,d1,d1,d1]:[d1,d2];
    seqs=bgSequences(s,1,dice);
    if(!seqs[0].path.length){ msgTxt='رميت '+d1+' و'+d2+' — لا حركة ممكنة! دور الكمبيوتر'; dice=[]; draw(); later(aiTurn,900); return; }
    phase='move'; sel=null; msgTxt='رميت '+d1+' و'+d2+' — اضغط قطعتك ثم مكانها'; draw(); }
  function tap(i){ if(phase!=='move')return;
    if(sel!==null){ const cand=seqs.filter(q=>q.path[0]&&q.path[0].from===sel&&q.path[0].to===i);
      if(cand.length){ const m=cand[0].path[0]; s=bgApply(s,1,m);
        dice.splice(dice.indexOf(m.die),1); sel=null;
        if(s.off[0]===15)return finish(0);
        seqs=dice.length?bgSequences(s,1,dice):[];
        if(!dice.length||!seqs[0].path.length){ phase='wait'; msgTxt='دور الكمبيوتر...'; draw(); later(aiTurn,700); return; }
        msgTxt='أكمل حركتك'; draw(); return; } }
    if(seqs.some(q=>q.path[0]&&q.path[0].from===i)){ sel=i; draw(); } }
  function aiTurn(){ const d1=1+rnd(6),d2=1+rnd(6);
    const ds=d1===d2?[d1,d1,d1,d1]:[d1,d2];
    const options=bgSequences(s,-1,ds);
    let best=options[0],bestScore=1e9;
    for(const o of options){ const sc=bgEval(o.state)+Math.random()*4; if(sc<bestScore){bestScore=sc;best=o;} }
    s=best.state;
    if(s.off[1]===15)return finish(1);
    phase='roll'; dice=[]; seqs=[];
    msgTxt='الكمبيوتر رمى '+d1+' و'+d2+(best.path.length?' وحرّك '+best.path.length+' حركة':' ولم يستطع التحرك')+' — دورك';
    draw(); }
  function finish(w){ wins[w]++; phase='over';
    const gammon=s.off[1-w]===0;
    msgTxt=(w===0?'🎉 فزت!':'فاز الكمبيوتر')+(gammon?' (جامون! الخصم لم يُخرج أي قطعة)':'');
    draw(); const r=row(); btn('العب جولة جديدة',init,r); }
  init();
}

/* ================= LUDO-LITE 2-4 players ================= */
const LUDO_PATH=[[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
const LUDO_HOME=[[[7,1],[7,2],[7,3],[7,4],[7,5]],[[1,7],[2,7],[3,7],[4,7],[5,7]],[[7,13],[7,12],[7,11],[7,10],[7,9]],[[13,7],[12,7],[11,7],[10,7],[9,7]]];
const LUDO_BASE=[[1,1],[1,10],[10,10],[10,1]];
const LUDO_COL=['#ef4444','#22c55e','#eab308','#3b82f6'];
const LUDO_NAME=['الأحمر 🔴','الأخضر 🟢','الأصفر 🟡','الأزرق 🔵'];
const LUDO_SAFE=[0,8,13,21,26,34,39,47];
function ludoGame(){
  let total=4,humans=1,tokens,turn,diceVal=0,phase='setup',sixes=0,winner=-1,msgTxt='';
  function setup(){ reset(); phase='setup';
    msg('🎲 لودو: اختر عدد اللاعبين وكم منهم بشر على نفس الجهاز، والباقي كمبيوتر. تحتاج ٦ للخروج من القاعدة، واضرب قطع الخصوم لترجعهم، وأول من يوصل قطعته الأربع للبيت يفوز!');
    let r=row(); msg('عدد اللاعبين:',r);
    [2,3,4].forEach(n=>btn(n+'',()=>{total=n;if(humans>total)humans=total;setup();},r,total===n?'':'alt'));
    r=row(); msg('لاعبون بشر:',r);
    [1,2,3,4].forEach(n=>{ if(n<=total)btn(n+'',()=>{humans=n;setup();},r,humans===n?'':'alt'); });
    r=row(); btn('▶ ابدأ اللعب',init,r);
    SC('لودو — ٢ إلى ٤ لاعبين'); }
  function init(){ tokens=Array.from({length:total},()=>[-1,-1,-1,-1]);
    turn=0; diceVal=0; phase='roll'; sixes=0; winner=-1; msgTxt='دور '+LUDO_NAME[0]; draw(); maybeAI(); }
  function movable(p,d){ return tokens[p].map((pos,i)=>({i,pos})).filter(({pos})=>
    pos===-1?d===6:(pos<56&&pos+d<=56)); }
  function absPos(p,pos){ return (p*13+pos)%52; }
  function draw(){ reset();
    const size=Math.max(19,Math.min(30,Math.floor((Math.min(innerWidth,500)-16)/15)));
    const bd=h('div','z3board'); bd.style.gridTemplateColumns='repeat(15,'+size+'px)'; bd.style.gap='1px';
    const cells={};
    LUDO_PATH.forEach(([r,c],i)=>{ cells[r+','+c]={bg:LUDO_SAFE.includes(i)?'#475569':'#f8fafc'}; });
    for(let p=0;p<4;p++){ const [sr,sc]=LUDO_PATH[p*13]; cells[sr+','+sc]={bg:LUDO_COL[p]};
      LUDO_HOME[p].forEach(([r,c])=>cells[r+','+c]={bg:LUDO_COL[p]+'88'}); }
    const tokenAt={};
    tokens.forEach((ts,p)=>ts.forEach((pos,i)=>{ let rc;
      if(pos===-1){ const [br,bc]=LUDO_BASE[p]; rc=[br+(i>>1)*3,bc+(i%2)*3]; }
      else if(pos===56)rc=[7,7];
      else if(pos>=51)rc=LUDO_HOME[p][pos-51];
      else rc=LUDO_PATH[absPos(p,pos)];
      const k=rc[0]+','+rc[1]; (tokenAt[k]=tokenAt[k]||[]).push({p,i}); }));
    const canMove=phase==='move'&&turn<humans?movable(turn,diceVal).map(m=>m.i):[];
    for(let r=0;r<15;r++)for(let c=0;c<15;c++){ const k=r+','+c;
      let bg='#1c2147';
      if(r<6&&c<6)bg=LUDO_COL[0]+'33'; else if(r<6&&c>8)bg=LUDO_COL[1]+'33';
      else if(r>8&&c>8)bg=LUDO_COL[2]+'33'; else if(r>8&&c<6)bg=LUDO_COL[3]+'33';
      if(cells[k])bg=cells[k].bg;
      if(r===7&&c===7)bg='#f59e0b';
      const cell=h('button','z3sq','',bd);
      cell.style.cssText='width:'+size+'px;height:'+size+'px;background:'+bg+';font-size:'+(size*0.62)+'px;border-radius:3px';
      const here=tokenAt[k]||[];
      if(here.length){ cell.textContent=here.length>1?here.length:'●';
        cell.style.color=LUDO_COL[here[0].p]; cell.style.textShadow='0 0 2px #000';
        const mine=here.find(t=>t.p===turn&&canMove.includes(t.i));
        if(mine){ cell.classList.add('sel'); cell.onclick=()=>moveToken(mine.i); } }
      if(r===7&&c===7&&!here.length)cell.textContent='🏠'; }
    const r2=row();
    if(phase==='roll'&&turn<humans&&winner<0)btn('🎲 ارمِ النرد ('+LUDO_NAME[turn]+')',roll,r2);
    if(diceVal)h('span',null,'النرد: '+'⚀⚁⚂⚃⚄⚅'[diceVal-1],r2);
    btn('إعدادات جديدة',setup,r2,'alt');
    if(winner>=0)btn('العب من جديد',init,r2);
    const prog=tokens.map((ts,p)=>LUDO_NAME[p]+': '+ts.filter(x=>x===56).length+'/4 في البيت').join(' | ');
    SC(prog+' — '+msgTxt); }
  function roll(){ diceVal=1+rnd(6);
    if(diceVal===6)sixes++; else sixes=0;
    if(sixes>=3){ msgTxt='ثلاث ستات متتالية! يضيع الدور على '+LUDO_NAME[turn]; sixes=0; diceVal=0; nextTurn(false); return; }
    const mv=movable(turn,diceVal);
    if(!mv.length){ msgTxt=LUDO_NAME[turn]+' رمى '+diceVal+' — لا حركة ممكنة'+(diceVal===6?'':''); draw();
      later(()=>nextTurn(diceVal===6),900); return; }
    phase='move'; msgTxt=LUDO_NAME[turn]+' رمى '+diceVal+' — اضغط قطعة مضيئة'; draw();
    if(turn>=humans)later(()=>aiPick(mv),650); }
  function aiPick(mv){ let best=mv[0],bestScore=-1e9;
    for(const m of mv){ let sc=m.pos+diceVal;
      if(m.pos===-1)sc+=30; if(m.pos+diceVal===56)sc+=40;
      const np=m.pos===-1?0:m.pos+diceVal;
      if(np<51&&!LUDO_SAFE.includes(absPos(turn,np)))
        tokens.forEach((ts,p)=>{ if(p!==turn)ts.forEach(pos=>{ if(pos>=0&&pos<51&&absPos(p,pos)===absPos(turn,np))sc+=35; }); });
      if(np<51&&LUDO_SAFE.includes(absPos(turn,np)))sc+=8;
      sc+=Math.random()*5; if(sc>bestScore){bestScore=sc;best=m;} }
    moveToken(best.i); }
  function moveToken(i){ const p=turn; let pos=tokens[p][i];
    pos=pos===-1?0:pos+diceVal; tokens[p][i]=pos;
    let extra=diceVal===6, note='';
    if(pos===56){ extra=true; note=' — قطعة وصلت البيت! 🏠'; }
    if(pos>=0&&pos<51){ const ap=absPos(p,pos);
      if(!LUDO_SAFE.includes(ap))tokens.forEach((ts,q)=>{ if(q!==p)ts.forEach((op,j)=>{
        if(op>=0&&op<51&&absPos(q,op)===ap){ ts[j]=-1; extra=true; note=' — ضرب قطعة '+LUDO_NAME[q]+'! 💥'; } }); }); }
    if(tokens[p].every(x=>x===56)){ winner=p; phase='over';
      msgTxt='🏆 فاز '+LUDO_NAME[p]+'!'; draw(); return; }
    msgTxt=LUDO_NAME[p]+' حرّك قطعة'+note+(extra?' — دور إضافي!':'');
    const wasSix=diceVal===6; diceVal=0;
    if(extra){ phase='roll'; draw(); maybeAI(); }
    else nextTurn(false); }
  function nextTurn(again){ if(!again){ turn=(turn+1)%total; sixes=0; }
    phase='roll'; diceVal=0; msgTxt='دور '+LUDO_NAME[turn]; draw(); maybeAI(); }
  function maybeAI(){ if(winner<0&&phase==='roll'&&turn>=humans)later(roll,700); }
  setup();
}

/* ================= MEMORY LEVELS PACK ================= */
function memoryLevelsGame(){
  const THEMES=[['فواكه',['🍎','🍌','🍇','🍓','🍍','🥝','🍑','🍒','🍉','🍋','🥭','🍐','🫐','🍊','🥥']],
    ['حيوانات',['🦁','🐯','🐼','🦊','🐸','🦉','🐢','🦋','🐙','🦄','🐨','🦒','🐧','🦩','🐺']],
    ['فضاء وطبيعة',['🌟','🌙','☀️','🌈','⚡','❄️','🔥','🌊','🌸','🍀','🌵','🍄','🌍','🪐','☄️']]];
  const LEVELS=[{pairs:6,cols:4},{pairs:8,cols:4},{pairs:10,cols:5},{pairs:12,cols:6},{pairs:15,cols:6}];
  let level=0,theme=0,deck,open,done,moves,seconds,timerId,lock,peeks;
  function init(){ const cfg=LEVELS[level];
    const icons=shuffle(THEMES[theme][1].slice()).slice(0,cfg.pairs);
    deck=shuffle(icons.concat(icons)); open=[]; done=0; moves=0; seconds=0; lock=false; peeks=2;
    draw(true); }
  function draw(peekAll){ reset(); clearInterval(timerId);
    const ctl=row();
    THEMES.forEach(([t],i)=>btn(t,()=>{theme=i;init();},ctl,theme===i?'':'alt'));
    const ctl2=row(); msg('المستوى:',ctl2);
    LEVELS.forEach((l,i)=>btn((i+1)+' ('+l.pairs+' زوج)',()=>{level=i;init();},ctl2,level===i?'':'alt'));
    const cfg=LEVELS[level];
    const bd=h('div','z3board'); const size=cfg.cols>=6?52:64;
    bd.style.gridTemplateColumns='repeat('+cfg.cols+','+size+'px)';
    deck.forEach((ic,i)=>{ const b=h('button','z3sq',peekAll?ic:'؟',bd);
      b.style.cssText='width:'+size+'px;height:'+size+'px;font-size:'+(size*0.52)+'px;background:#262c5c;color:#fff;border-radius:12px';
      b.dataset.icon=ic; b.onclick=()=>flip(b); });
    const r=row();
    btn('👀 نظرة سريعة ('+peeks+')',()=>{ if(peeks<=0||lock)return; peeks--; lock=true;
      bd.querySelectorAll('button').forEach(b=>{ if(!b.dataset.done)b.textContent=b.dataset.icon; });
      later(()=>{ bd.querySelectorAll('button').forEach(b=>{ if(!b.dataset.done&&!open.includes(b))b.textContent='؟'; }); lock=false; upd(); },1200);
      upd(); },r,'alt');
    btn('من جديد',init,r,'alt');
    if(peekAll){ lock=true; msg('احفظ أماكن البطاقات... 👀');
      later(()=>{ bd.querySelectorAll('button').forEach(b=>b.textContent='؟'); lock=false; upd(); },1800); }
    timerId=every(()=>{ if(done<cfg.pairs){seconds++; upd();} },1000); timers.push(timerId);
    upd(); }
  function upd(){ const cfg=LEVELS[level];
    if(done===cfg.pairs){ const stars=moves<=cfg.pairs*1.6?'⭐⭐⭐':moves<=cfg.pairs*2.4?'⭐⭐':'⭐';
      SC('🎉 أكملت المستوى '+(level+1)+' في '+moves+' حركة و'+fmtTime(seconds)+' '+stars);
      const r=row(); if(level<LEVELS.length-1)btn('المستوى التالي ▶',()=>{level++;init();},r);
      else msg('🏆 أنت بطل الذاكرة! أكملت كل المستويات'); }
    else SC('المستوى '+(level+1)+' | الأزواج: '+done+'/'+cfg.pairs+' | الحركات: '+moves+' | الوقت: '+fmtTime(seconds)); }
  function flip(b){ if(lock||b.dataset.done||open.includes(b)||b.textContent!=='؟')return;
    b.textContent=b.dataset.icon; open.push(b);
    if(open.length===2){ moves++;
      if(open[0].dataset.icon===open[1].dataset.icon){ open.forEach(o=>{o.dataset.done=1;o.style.background='#14532d';}); done++; open=[]; }
      else{ lock=true; const pair=open.slice(); open=[];
        later(()=>{ pair.forEach(o=>o.textContent='؟'); lock=false; },750); } }
    upd(); }
  init();
}

/* ================= KLONDIKE SOLITAIRE (full) ================= */
function solitaireGame(){
  let stock,waste,found,tab,sel,drawN=1,moves,seconds,score,history,redeals;
  function init(){ const d=deck52(); tab=[]; found=[[],[],[],[]]; waste=[]; sel=null; moves=0; seconds=0; score=0; history=[]; redeals=0;
    for(let c=0;c<7;c++){ const col=[]; for(let i=0;i<=c;i++){ const card=d.pop(); card.up=i===c; col.push(card); } tab.push(col); }
    stock=d.map(c=>({...c,up:false})); draw();
    every(()=>{seconds++;upd();},1000); }
  function snapshot(){ history.push(JSON.stringify({stock,waste,found,tab,moves,score,redeals})); if(history.length>80)history.shift(); }
  function restore(s){ const o=JSON.parse(s); stock=o.stock;waste=o.waste;found=o.found;tab=o.tab;moves=o.moves;score=o.score;redeals=o.redeals; sel=null; }
  function canFound(c){ const f=found[c.s]; return c.r===(f.length?f[f.length-1].r+1:1); }
  function canTab(c,col){ if(!col.length)return c.r===13; const t=col[col.length-1]; return t.up&&isRed(t)!==isRed(c)&&t.r===c.r+1; }
  function flipTop(col){ if(col.length&&!col[col.length-1].up){ col[col.length-1].up=true; score+=5; } }
  function selCards(){ if(!sel)return null;
    if(sel.src==='waste')return waste.length?[waste[waste.length-1]]:null;
    return tab[sel.col].slice(sel.idx); }
  function removeSel(){ if(sel.src==='waste')waste.pop(); else { tab[sel.col].splice(sel.idx); flipTop(tab[sel.col]); } }
  function tryMoveToFound(){ const cards=selCards(); if(!cards||cards.length!==1)return false;
    if(!canFound(cards[0]))return false; snapshot(); removeSel(); found[cards[0].s].push(cards[0]);
    moves++; score+=15; sel=null; after(); return true; }
  function tryMoveToTab(colIdx){ const cards=selCards(); if(!cards)return false;
    if(sel.src==='tab'&&sel.col===colIdx){ sel=null; draw(); return true; }
    if(!canTab(cards[0],tab[colIdx]))return false;
    snapshot(); removeSel(); tab[colIdx].push(...cards); moves++; score+=5; sel=null; after(); return true; }
  function after(){ draw(); if(found.every(f=>f.length===13)){
      SC('🏆 مبروك! أكملت السوليتير في '+moves+' حركة و'+fmtTime(seconds)+' — النقاط '+score);
      const r=row(); btn('العب من جديد',init,r); } }
  function upd(){ if(found.every(f=>f.length===13))return;
    SC('النقاط: '+score+' | الحركات: '+moves+' | الوقت: '+fmtTime(seconds)+' | الأساس: '+found.reduce((a,f)=>a+f.length,0)+'/52'); }
  function draw(){ reset(); const ctl=row();
    btn('سحب ورقة',()=>{drawN=1;draw();},ctl,drawN===1?'':'alt');
    btn('سحب ٣ ورقات',()=>{drawN=3;draw();},ctl,drawN===3?'':'alt');
    btn('لعبة جديدة',init,ctl,'alt');
    btn('تراجع ↩',()=>{ if(history.length){restore(history.pop());draw();} },ctl,'alt');
    btn('تلميح 💡',hint,ctl,'alt');
    btn('نقل تلقائي للأساس ⤴',autoFound,ctl,'alt');
    const top=h('div','z3cols');
    const st=h('div','z3col',null,top);
    if(stock.length)cardEl({r:1,s:0,up:false},drawStock,st);
    else { const p=h('button','z3pile','↻ إعادة',st); p.onclick=drawStock; }
    msg('المخزون '+stock.length,st);
    const wa=h('div','z3col',null,top);
    if(waste.length){ const c=waste[waste.length-1];
      const e=cardEl(c,()=>{ if(sel&&sel.src==='waste'){ if(!tryMoveToFound()){sel=null;draw();} }
        else{ sel={src:'waste'}; draw(); } },wa);
      if(sel&&sel.src==='waste')e.classList.add('sel'); }
    else h('div','z3pile','فارغ',wa);
    msg('المكشوف',wa);
    found.forEach((f,s)=>{ const col=h('div','z3col',null,top);
      if(f.length)cardEl(f[f.length-1],()=>{ if(sel)tryMoveToFound(); },col);
      else { const p=h('button','z3pile',SUITS[s],col); p.onclick=()=>{ if(sel)tryMoveToFound(); }; }
      msg('أساس '+SUITS[s],col); });
    const cols=h('div','z3cols');
    tab.forEach((col,ci)=>{ const colEl=h('div','z3col',null,cols);
      if(!col.length){ const p=h('button','z3pile','K',colEl); p.onclick=()=>{ if(sel)tryMoveToTab(ci); }; }
      col.forEach((c,idx)=>{ const e=cardEl(c,()=>tapTab(ci,idx),colEl);
        if(sel&&sel.src==='tab'&&sel.col===ci&&idx>=sel.idx)e.classList.add('sel'); }); });
    msg('اضغط ورقة أو مجموعة لتحديدها ثم اضغط مكانها. اضغط الورقة المحددة مرة أخرى لنقلها للأساس. رتّب الأعمدة تنازليًا بألوان متناوبة، والأساس تصاعديًا من الآس للملك بنفس النوع.');
    upd(); }
  function tapTab(ci,idx){ const c=tab[ci][idx];
    if(sel&&!(sel.src==='tab'&&sel.col===ci&&sel.idx===idx)){ if(tryMoveToTab(ci))return; }
    if(!c.up){ if(idx===tab[ci].length-1){ snapshot(); c.up=true; moves++; score+=5; sel=null; draw(); } return; }
    if(sel&&sel.src==='tab'&&sel.col===ci&&sel.idx===idx){ if(!tryMoveToFound()){sel=null;draw();} return; }
    sel={src:'tab',col:ci,idx}; draw(); }
  function drawStock(){ snapshot();
    if(!stock.length){ if(!waste.length){history.pop();return;}
      stock=waste.reverse().map(c=>({...c,up:false})); waste=[]; redeals++; score=Math.max(0,score-20); }
    else for(let i=0;i<drawN&&stock.length;i++){ const c=stock.pop(); c.up=true; waste.push(c); }
    moves++; sel=null; draw(); }
  function autoFound(){ let moved=true,guard=0;
    while(moved&&guard++<60){ moved=false;
      const sources=[];
      if(waste.length)sources.push({src:'waste'});
      tab.forEach((col,ci)=>{ if(col.length&&col[col.length-1].up)sources.push({src:'tab',col:ci,idx:col.length-1}); });
      for(const s of sources){ sel=s; const cards=selCards();
        // safe auto: only if both opposite-color foundations are within 1
        const oppMin=Math.min(...found.filter((f,si)=>isRed({s:si})!==isRed(cards[0])).map(f=>f.length));
        if(canFound(cards[0])&&(cards[0].r<=2||oppMin>=cards[0].r-1)){
          if(guard===1)snapshot(); removeSel(); found[cards[0].s].push(cards[0]); score+=15; moved=true; break; } }
      sel=null; }
    if(guard>1)moves++; after(); }
  function hint(){ const sources=[];
    if(waste.length)sources.push({src:'waste',cards:[waste[waste.length-1]]});
    tab.forEach((col,ci)=>col.forEach((c,idx)=>{ if(c.up)sources.push({src:'tab',col:ci,idx,cards:col.slice(idx)}); }));
    for(const s of sources){ if(s.cards.length===1&&canFound(s.cards[0])){ sel=s; draw();
        SC('تلميح: انقل '+RANKS[s.cards[0].r]+SUITS[s.cards[0].s]+' إلى الأساس'); return; } }
    for(const s of sources)for(let ci=0;ci<7;ci++){ if(s.src==='tab'&&s.col===ci)continue;
      if(canTab(s.cards[0],tab[ci])&&!(tab[ci].length===0&&s.idx===0)){ sel=s; draw();
        SC('تلميح: انقل '+RANKS[s.cards[0].r]+SUITS[s.cards[0].s]+' إلى عمود آخر'); return; } }
    if(stock.length||waste.length)SC('تلميح: اسحب من المخزون');
    else SC('لا حركات ظاهرة — جرّب التراجع أو لعبة جديدة'); }
  init();
}

/* ================= SPIDER-LITE (1 or 2 suits) ================= */
function spiderGame(){
  let cols,stock,done,sel,moves,suits=1,history;
  function init(){ let d=[];
    if(suits===1)for(let k=0;k<8;k++)for(let r=1;r<=13;r++)d.push({r,s:0,up:false});
    else for(let k=0;k<4;k++)for(const s of[0,1])for(let r=1;r<=13;r++)d.push({r,s,up:false});
    shuffle(d); cols=[]; done=0; sel=null; moves=0; history=[];
    for(let c=0;c<10;c++){ const n=c<4?6:5,col=[]; for(let i=0;i<n;i++)col.push(d.pop());
      col[col.length-1].up=true; cols.push(col); }
    stock=d; draw(); }
  function snapshot(){ history.push(JSON.stringify({cols,stock,done,moves})); if(history.length>60)history.shift(); }
  function movableSeq(col,idx){ for(let i=idx;i<col.length;i++){ if(!col[i].up)return false;
      if(i>idx&&(col[i].s!==col[i-1].s||col[i].r!==col[i-1].r-1))return false; } return true; }
  function checkComplete(ci){ const col=cols[ci];
    if(col.length>=13){ const tail=col.slice(-13);
      if(tail.every((c,i)=>c.up&&c.s===tail[0].s&&c.r===13-i)){ col.splice(-13); done++; scoreMsg(); } }
    if(col.length&&!col[col.length-1].up)col[col.length-1].up=true; }
  function scoreMsg(){}
  function draw(){ reset(); const ctl=row();
    btn('نوع واحد (سهل)',()=>{suits=1;init();},ctl,suits===1?'':'alt');
    btn('نوعان (متوسط)',()=>{suits=2;init();},ctl,suits===2?'':'alt');
    btn('لعبة جديدة',init,ctl,'alt');
    btn('تراجع ↩',()=>{ if(history.length){ const o=JSON.parse(history.pop());
      cols=o.cols;stock=o.stock;done=o.done;moves=o.moves;sel=null;draw(); } },ctl,'alt');
    btn('وزّع صفًا 🂠 ('+(stock.length/10)+')',deal,ctl,stock.length?'':'alt');
    const wrap=h('div','z3cols');
    cols.forEach((col,ci)=>{ const colEl=h('div','z3col',null,wrap);
      if(!col.length){ const p=h('button','z3pile','فارغ',colEl); p.onclick=()=>tap(ci,-1); }
      col.forEach((c,idx)=>{ const e=cardEl(c,()=>tap(ci,idx),colEl);
        e.style.marginTop=idx===0?'0':(c.up?'-38px':'-52px');
        if(sel&&sel.col===ci&&idx>=sel.idx)e.classList.add('sel'); }); });
    msg('ابنِ تسلسلات تنازلية بنفس النوع من الملك للآس لتزيلها. يمكنك نقل أي تسلسل تنازلي بنفس النوع، وأي ورقة فوق ورقة أكبر منها برقم واحد. لا توزيع وهناك عمود فارغ.');
    if(done===8)SC('🏆 مبروك! أكملت العنكبوت في '+moves+' حركة');
    else SC('المجموعات المكتملة: '+done+'/8 | الحركات: '+moves+' | صفوف متبقية: '+(stock.length/10)); }
  function deal(){ if(!stock.length)return;
    if(cols.some(c=>!c.length)){ SC('⚠️ املأ العمود الفارغ أولًا قبل التوزيع'); return; }
    snapshot(); cols.forEach(col=>{ const c=stock.pop(); c.up=true; col.push(c); });
    cols.forEach((_,ci)=>checkComplete(ci)); moves++; sel=null; draw(); }
  function tap(ci,idx){ if(sel&&sel.col!==ci){ const cards=cols[sel.col].slice(sel.idx);
      const target=cols[ci];
      if(!target.length||target[target.length-1].r===cards[0].r+1){ snapshot();
        cols[sel.col].splice(sel.idx); target.push(...cards); moves++;
        checkComplete(sel.col); checkComplete(ci); sel=null; draw(); return; } }
    if(idx>=0&&movableSeq(cols[ci],idx)){ sel={col:ci,idx}; draw(); }
    else if(sel){ sel=null; draw(); } }
  init();
}

/* ================= FREECELL-LITE ================= */
function freecellGame(){
  let cols,free,found,sel,moves,history;
  function init(){ const d=deck52(); cols=Array.from({length:8},()=>[]);
    d.forEach((c,i)=>cols[i%8].push(c)); free=[null,null,null,null];
    found=[[],[],[],[]]; sel=null; moves=0; history=[]; draw(); }
  function snapshot(){ history.push(JSON.stringify({cols,free,found,moves})); if(history.length>80)history.shift(); }
  function capacity(destEmpty){ const f=free.filter(x=>!x).length;
    const e=cols.filter(c=>!c.length).length-(destEmpty?1:0);
    return (f+1)*Math.pow(2,Math.max(0,e)); }
  function selCards(){ if(!sel)return null;
    if(sel.src==='free')return free[sel.i]?[free[sel.i]]:null;
    return cols[sel.col].slice(sel.idx); }
  function removeSel(){ if(sel.src==='free')free[sel.i]=null; else cols[sel.col].splice(sel.idx); }
  function canFound(c){ const f=found[c.s]; return c.r===(f.length?f[f.length-1].r+1:1); }
  function draw(){ reset(); const ctl=row();
    btn('لعبة جديدة',init,ctl); btn('تراجع ↩',()=>{ if(history.length){ const o=JSON.parse(history.pop());
      cols=o.cols;free=o.free;found=o.found;moves=o.moves;sel=null;draw(); } },ctl,'alt');
    btn('تلميح 💡',hint,ctl,'alt'); btn('نقل آمن للأساس ⤴',autoFound,ctl,'alt');
    const top=h('div','z3cols');
    free.forEach((c,i)=>{ const col=h('div','z3col',null,top);
      if(c){ const e=cardEl(c,()=>tapFree(i),col); if(sel&&sel.src==='free'&&sel.i===i)e.classList.add('sel'); }
      else { const p=h('button','z3pile','حرّة',col); p.onclick=()=>tapFree(i); } });
    found.forEach((f,s)=>{ const col=h('div','z3col',null,top);
      if(f.length)cardEl(f[f.length-1],()=>{if(sel)toFound();},col);
      else { const p=h('button','z3pile',SUITS[s],col); p.onclick=()=>{if(sel)toFound();}; } });
    const wrap=h('div','z3cols');
    cols.forEach((col,ci)=>{ const colEl=h('div','z3col',null,wrap);
      if(!col.length){ const p=h('button','z3pile','فارغ',colEl); p.onclick=()=>tapCol(ci,-1); }
      col.forEach((c,idx)=>{ const e=cardEl(c,()=>tapCol(ci,idx),colEl);
        if(sel&&sel.src==='col'&&sel.col===ci&&idx>=sel.idx)e.classList.add('sel'); }); });
    msg('كل الورق مكشوف! رتّب الأعمدة تنازليًا بألوان متناوبة، واستخدم الخلايا الحرة الأربع مؤقتًا، وابنِ الأساس من الآس للملك.');
    const total=found.reduce((a,f)=>a+f.length,0);
    SC(total===52?'🏆 مبروك! أكملت الخلية الحرة في '+moves+' حركة':'الأساس: '+total+'/52 | الحركات: '+moves); }
  function toFound(){ const cards=selCards(); if(!cards||cards.length!==1||!canFound(cards[0]))return false;
    snapshot(); removeSel(); found[cards[0].s].push(cards[0]); moves++; sel=null; draw(); return true; }
  function tapFree(i){ if(sel&&!(sel.src==='free'&&sel.i===i)){ const cards=selCards();
      if(cards&&cards.length===1&&!free[i]){ snapshot(); removeSel(); free[i]=cards[0]; moves++; sel=null; draw(); return; } }
    if(free[i]){ if(sel&&sel.src==='free'&&sel.i===i){ if(!toFound()){sel=null;draw();} }
      else{ sel={src:'free',i}; draw(); } } }
  function tapCol(ci,idx){ if(sel&&!(sel.src==='col'&&sel.col===ci)){ const cards=selCards(),target=cols[ci];
      const ok=cards&&cards.length<=capacity(!target.length)&&
        (!target.length||(isRed(target[target.length-1])!==isRed(cards[0])&&target[target.length-1].r===cards[0].r+1));
      if(ok){ snapshot(); removeSel(); target.push(...cards); moves++; sel=null; draw(); return; } }
    if(idx>=0){ const col=cols[ci]; let valid=true;
      for(let i=idx+1;i<col.length;i++)if(isRed(col[i])===isRed(col[i-1])||col[i].r!==col[i-1].r-1)valid=false;
      if(sel&&sel.src==='col'&&sel.col===ci&&sel.idx===idx){ if(!toFound()){sel=null;draw();} return; }
      if(valid){ sel={src:'col',col:ci,idx}; draw(); } } }
  function autoFound(){ let moved=true,guard=0;
    while(moved&&guard++<60){ moved=false;
      const srcs=[]; free.forEach((c,i)=>{if(c)srcs.push({src:'free',i});});
      cols.forEach((col,ci)=>{if(col.length)srcs.push({src:'col',col:ci,idx:col.length-1});});
      for(const s of srcs){ sel=s; const cards=selCards();
        const oppMin=Math.min(...found.filter((f,si)=>isRed({s:si})!==isRed(cards[0])).map(f=>f.length));
        if(canFound(cards[0])&&(cards[0].r<=2||oppMin>=cards[0].r-1)){
          if(guard===1)snapshot(); removeSel(); found[cards[0].s].push(cards[0]); moved=true; break; } }
      sel=null; }
    if(guard>1)moves++; draw(); }
  function hint(){ const srcs=[];
    free.forEach((c,i)=>{if(c)srcs.push({src:'free',i,cards:[c]});});
    cols.forEach((col,ci)=>{ for(let idx=0;idx<col.length;idx++){ let valid=true;
      for(let i=idx+1;i<col.length;i++)if(isRed(col[i])===isRed(col[i-1])||col[i].r!==col[i-1].r-1)valid=false;
      if(valid)srcs.push({src:'col',col:ci,idx,cards:col.slice(idx)}); } });
    for(const s of srcs)if(s.cards.length===1&&canFound(s.cards[0])){ sel=s; draw();
      SC('تلميح: انقل '+RANKS[s.cards[0].r]+SUITS[s.cards[0].s]+' للأساس'); return; }
    for(const s of srcs)for(let ci=0;ci<8;ci++){ if(s.src==='col'&&s.col===ci)continue;
      const t=cols[ci];
      if(t.length&&isRed(t[t.length-1])!==isRed(s.cards[0])&&t[t.length-1].r===s.cards[0].r+1&&s.cards.length<=capacity(false)){
        sel=s; draw(); SC('تلميح: انقل '+RANKS[s.cards[0].r]+SUITS[s.cards[0].s]+' فوق '+RANKS[t[t.length-1].r]+SUITS[t[t.length-1].s]); return; } }
    SC('تلميح: استخدم خلية حرة أو فرّغ عمودًا'); }
  init();
}

/* ================= DOMINOES vs AI ================= */
function dominoesGame(){
  let hand,ai,bone,chain,left,right,turn,scores=[0,0],over,selIdx=-1,passes=0;
  const pips=n=>'⚀⚁⚂⚃⚄⚅'[n-1]||'○';
  function init(){ const set=[]; for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)set.push([a,b]);
    shuffle(set); hand=set.splice(0,7); ai=set.splice(0,7); bone=set;
    chain=[]; left=right=null; over=false; selIdx=-1; passes=0;
    // highest double starts, else player
    turn=0; draw(); msg0(); }
  function msg0(){}
  function playable(t){ return chain.length===0||t[0]===left||t[1]===left||t[0]===right||t[1]===right; }
  function place(t,side){ if(!chain.length){ chain.push(t); left=t[0]; right=t[1]; return; }
    if(side==='L'){ const v=t[0]===left?t[1]:t[0]; chain.unshift(t[0]===left?[t[1],t[0]]:t); left=v; }
    else{ const v=t[0]===right?t[1]:t[0]; chain.push(t[0]===right?t:[t[1],t[0]]); right=v; } }
  function draw(){ reset();
    msg('🁢 دومينو ضد الكمبيوتر: طابِق رقم طرف السلسلة. لو لا قطعة تناسبك اسحب من المخزون. أول من ينهي قطعه يفوز بنقاط مجموع قطع الخصم.');
    const chainEl=h('div','z3hand'); chainEl.style.maxWidth='96vw'; chainEl.style.overflowX='auto'; chainEl.style.flexWrap='nowrap'; chainEl.style.justifyContent='flex-start';
    if(!chain.length)h('span',null,'ابدأ بأي قطعة',chainEl);
    chain.forEach(t=>{ const d=h('div',null,pips(t[0])+'|'+pips(t[1]),chainEl);
      d.style.cssText='background:#fff;color:#111;border-radius:8px;padding:8px 6px;font-size:22px;white-space:nowrap;border:2px solid #94a3b8'; });
    msg('قطع الكمبيوتر: '+'🁢'.repeat(ai.length)+' ('+ai.length+') | المخزون: '+bone.length+(chain.length?' | الطرفان: '+left+' و '+right:''));
    const handEl=h('div','z3hand');
    hand.forEach((t,i)=>{ const b=h('button','z3card',pips(t[0])+'\n'+pips(t[1]),handEl);
      b.style.cssText='width:56px;height:84px;font-size:26px';
      if(!playable(t)||over)b.disabled=true;
      if(i===selIdx)b.classList.add('sel');
      b.title=t[0]+'-'+t[1];
      b.onclick=()=>tapTile(i); });
    const r=row();
    const anyPlay=hand.some(playable);
    if(!over&&turn===0&&!anyPlay&&bone.length)btn('اسحب قطعة 🁢',()=>{ hand.push(bone.pop()); draw(); },r);
    if(!over&&turn===0&&!anyPlay&&!bone.length)btn('مرّر الدور',()=>{ passes++; turn=1; draw(); later(aiTurn,700); },r);
    btn('جولة جديدة',init,r,'alt');
    SC('نقاطك: '+scores[0]+' | الكمبيوتر: '+scores[1]+(over?' — '+over:' — '+(turn===0?'دورك':'دور الكمبيوتر'))); }
  function tapTile(i){ if(over||turn!==0)return; const t=hand[i];
    if(!chain.length){ hand.splice(i,1); place(t); passes=0; afterPlayer(); return; }
    const canL=t[0]===left||t[1]===left, canR=t[0]===right||t[1]===right;
    if(canL&&canR&&left!==right){ selIdx=i; draw();
      const r=row(); msg('على أي طرف؟',r);
      btn('يسار ('+left+')',()=>playTile(i,'L'),r);
      btn('يمين ('+right+')',()=>playTile(i,'R'),r); return; }
    playTile(i,canL?'L':'R'); }
  function playTile(i,side){ const t=hand.splice(i,1)[0]; selIdx=-1; place(t,side); passes=0; afterPlayer(); }
  function afterPlayer(){ if(!hand.length)return endRound(0);
    turn=1; draw(); later(aiTurn,800); }
  function aiTurn(){ if(over)return;
    let options=ai.map((t,i)=>({t,i})).filter(o=>playable(o.t));
    while(!options.length&&bone.length){ ai.push(bone.pop()); options=ai.map((t,i)=>({t,i})).filter(o=>playable(o.t)); }
    if(!options.length){ passes++; turn=0;
      if(passes>=2)return endRound(-1);
      draw(); SC('الكمبيوتر مرّر الدور — دورك'); return; }
    options.sort((a,b)=>(b.t[0]+b.t[1])-(a.t[0]+a.t[1]));
    const pick=options[0]; ai.splice(pick.i,1);
    if(!chain.length)place(pick.t);
    else{ const canL=pick.t[0]===left||pick.t[1]===left;
      place(pick.t,canL&&(left!==right||Math.random()<.5)?'L':'R'); }
    passes=0;
    if(!ai.length)return endRound(1);
    turn=0; draw(); }
  function endRound(winner){ over='انتهت الجولة';
    const hp=hand.reduce((a,t)=>a+t[0]+t[1],0), ap=ai.reduce((a,t)=>a+t[0]+t[1],0);
    let text;
    if(winner===0){ scores[0]+=ap; text='🎉 أنهيت قطعك وفزت بـ'+ap+' نقطة!'; }
    else if(winner===1){ scores[1]+=hp; text='الكمبيوتر أنهى قطعه وفاز بـ'+hp+' نقطة'; }
    else if(hp<ap){ scores[0]+=ap-hp; text='🔒 انسدت اللعبة — نقاطك أقل ('+hp+' مقابل '+ap+') ففزت بـ'+(ap-hp); }
    else if(ap<hp){ scores[1]+=hp-ap; text='🔒 انسدت اللعبة — الكمبيوتر أقل ('+ap+' مقابل '+hp+') ففاز بـ'+(hp-ap); }
    else text='🔒 انسدت اللعبة وتعادلتما '+hp+'-'+ap;
    draw(); SC(text+' | مجموعك: '+scores[0]+' | الكمبيوتر: '+scores[1]);
    const r=row(); btn('جولة جديدة',init,r); }
  init();
}

/* ================= ألوان — original colour-matching card game vs 3 AI ================= */
function alwanGame(){
  const COLS=['أحمر','أصفر','أخضر','أزرق'], HEX=['#dc2626','#eab308','#16a34a','#2563eb'];
  let hands,deck,discard,curColor,turn,dir,over,scores=[0,0,0,0],needCall=false,callTimer=null;
  function makeDeck(){ const d=[];
    for(let c=0;c<4;c++){ d.push({c,v:'0'});
      for(let n=1;n<=9;n++){ d.push({c,v:''+n}); d.push({c,v:''+n}); }
      for(const a of['⛔','🔄','+2']){ d.push({c,v:a}); d.push({c,v:a}); } }
    for(let i=0;i<4;i++){ d.push({c:-1,v:'🌈'}); d.push({c:-1,v:'+4'}); }
    return shuffle(d); }
  function init(){ deck=makeDeck(); hands=[[],[],[],[]];
    for(let i=0;i<7;i++)for(let p=0;p<4;p++)hands[p].push(deck.pop());
    do{ discard=[deck.pop()]; }while(discard[0].c===-1);
    curColor=discard[0].c; turn=0; dir=1; over=false; needCall=false; draw(); }
  function top(){ return discard[discard.length-1]; }
  function playable(card){ return card.c===-1||card.c===curColor||card.v===top().v; }
  function drawCards(p,n){ for(let i=0;i<n;i++){ if(!deck.length){ const t=discard.pop();
      deck=shuffle(discard); discard=[t]; } if(deck.length)hands[p].push(deck.pop()); } }
  function cardBtn(card,fn,parent,disabled){ const b=h('button','z3card',card.v,parent);
    b.style.cssText='color:#fff;font-size:19px;background:'+(card.c===-1?'linear-gradient(135deg,#dc2626,#eab308,#16a34a,#2563eb)':HEX[card.c]);
    if(disabled)b.disabled=true; if(fn)b.onclick=fn; return b; }
  function draw(){ reset();
    msg('🌈 ألوان: طابِق اللون أو الرقم. ⛔ تخطي، 🔄 عكس الاتجاه، +2/+4 سحب. عندما تبقى معك ورقة واحدة اضغط «ألوان!» بسرعة وإلا تسحب ورقتين!');
    const info=row();
    [1,2,3].forEach(p=>h('span',null,'🤖'+p+': '+hands[p].length+' ورقة',info));
    const mid=row();
    h('span',null,'الورقة العليا:',mid); cardBtn(top(),null,mid).disabled=true;
    const cc=h('span',null,'اللون الحالي: '+COLS[curColor],mid);
    cc.style.cssText='background:'+HEX[curColor]+';color:#fff;padding:8px 14px;border-radius:12px;font-weight:800';
    h('span',null,'الاتجاه: '+(dir===1?'⬅️':'➡️'),mid);
    const handEl=h('div','z3hand');
    hands[0].forEach((card,i)=>cardBtn(card,()=>playCard(0,i),handEl,over||turn!==0||!playable(card)));
    const r=row();
    if(!over&&turn===0)btn('اسحب ورقة 🂠',()=>{ drawCards(0,1); needCall=false; advance(1); },r,'alt');
    if(needCall)btn('📣 ألوان!',()=>{ needCall=false; clearTimeout(callTimer); draw(); },r);
    btn('جولة جديدة',init,r,'alt');
    SC('نقاطك: '+scores[0]+' | الكمبيوتر: '+scores.slice(1).join('/')+(over?' — '+over:' — '+(turn===0?'دورك':'دور 🤖'+turn))); }
  function advance(steps){ turn=((turn+dir*steps)%4+4)%4; draw();
    if(!over&&turn!==0)later(aiTurn,850); }
  function playCard(p,i,chosenColor){ const card=hands[p].splice(i,1)[0];
    discard.push(card);
    if(card.c!==-1)curColor=card.c;
    if(!hands[p].length)return endRound(p);
    if(p===0&&hands[0].length===1){ needCall=true;
      callTimer=setTimeout(()=>{ if(needCall){ needCall=false; drawCards(0,2);
        SC('نسيت تقول ألوان! سحبت ورقتين 😅'); draw(); } },3000); timers.push(callTimer); }
    const next=((turn+dir)%4+4)%4;
    if(card.v==='⛔'){ draw(); later(()=>advance(2),350); return; }
    if(card.v==='🔄'){ dir*=-1; draw(); later(()=>advance(1),350); return; }
    if(card.v==='+2'){ drawCards(next,2); draw(); later(()=>advance(2),350); return; }
    if(card.c===-1){ if(p===0&&chosenColor===undefined){ chooseColor(card); return; }
      curColor=chosenColor!==undefined?chosenColor:bestColor(p);
      if(card.v==='+4'){ drawCards(next,4); draw(); later(()=>advance(2),350); return; } }
    draw(); later(()=>advance(1),350); }
  function chooseColor(card){ draw(); const r=row(); msg('اختر اللون الجديد:',r);
    COLS.forEach((name,c)=>{ const b=btn(name,()=>{ curColor=c;
      if(card.v==='+4'){ const next=((turn+dir)%4+4)%4; drawCards(next,4); advance(2); }
      else advance(1); },r); b.style.background=HEX[c]; b.style.color='#fff'; }); }
  function bestColor(p){ const counts=[0,0,0,0];
    hands[p].forEach(c=>{if(c.c>=0)counts[c.c]++;});
    return counts.indexOf(Math.max(...counts)); }
  function aiTurn(){ if(over||turn===0)return; const p=turn;
    const options=hands[p].map((c,i)=>({c,i})).filter(o=>playable(o.c));
    if(!options.length){ drawCards(p,1); advance(1); return; }
    options.sort((a,b)=>{ const rank=c=>c.c===-1?0:(['⛔','🔄','+2'].includes(c.v)?2:1);
      return rank(b.c)-rank(a.c); });
    playCard(p,options[0].i); }
  function endRound(p){ over='انتهت الجولة';
    const pts=hands.reduce((a,hand,q)=>q===p?a:a+hand.reduce((x,c)=>x+(c.c===-1?50:(['⛔','🔄','+2'].includes(c.v)?20:parseInt(c.v)||0)),0),0);
    scores[p]+=pts; draw();
    SC((p===0?'🎉 فزت بالجولة!':'فاز 🤖'+p)+' وحصل على '+pts+' نقطة | مجموعك: '+scores[0]);
    const r=row(); btn('جولة جديدة',init,r); }
  init();
}

/* ================= BLACKJACK ================= */
function blackjackGame(){
  let shoe,chips=1000,bet=50,player,dealer,phase='bet',hands,activeHand,stats={w:0,l:0,p:0};
  function newShoe(){ shoe=[]; for(let k=0;k<4;k++)for(let s=0;s<4;s++)for(let r=1;r<=13;r++)shoe.push({r,s,up:true});
    shuffle(shoe); }
  function val(cards){ let t=0,aces=0;
    cards.forEach(c=>{ t+=Math.min(c.r,10); if(c.r===1)aces++; });
    while(t>21&&aces){ t-=10; aces--; } return t; }
  function init(){ if(!shoe||shoe.length<52)newShoe();
    hands=[[]]; dealer=[]; activeHand=0; phase='bet'; draw(); }
  function draw(){ reset();
    msg('🃏 بلاك جاك: اقترب من ٢١ دون تجاوزها. الآس ١ أو ١١، والصور ١٠. البلاك جاك يدفع ٣:٢، والموزع يقف عند ١٧.');
    const r=row();
    if(phase==='bet'){ msg('رهانك:',r);
      [10,25,50,100,250].forEach(n=>btn(n+'',()=>{bet=n;draw();},r,bet===n?'':'alt'));
      btn('وزّع ▶',deal,r); }
    if(chips<10&&phase==='bet')btn('💰 رقائق جديدة ١٠٠٠',()=>{chips=1000;draw();},r);
    if(dealer.length){ msg('الموزع: '+(phase==='play'?val([dealer[0]])+' + ؟':val(dealer)));
      const dh=h('div','z3hand'); dealer.forEach((c,i)=>cardEl(phase==='play'&&i===1?{...c,up:false}:c,null,dh)); }
    hands.forEach((hand,hi)=>{ if(!hand.length)return;
      msg('يدك'+(hands.length>1?' '+(hi+1):'')+': '+val(hand)+(val(hand)===21?' 🎉':'')+(val(hand)>21?' 💥 تجاوزت!':'')+(phase==='play'&&hi===activeHand?' ⬅ دورك':''));
      const ph=h('div','z3hand'); hand.forEach(c=>cardEl(c,null,ph)); });
    if(phase==='play'){ const r2=row(); const hand=hands[activeHand];
      btn('اسحب ورقة',hit,r2); btn('قف ✋',stand,r2);
      if(hand.length===2&&chips>=bet)btn('ضاعف ×2',double,r2,'alt');
      if(hand.length===2&&hand[0].r===hand[1].r&&hands.length===1&&chips>=bet)btn('اقسم ✂️',split,r2,'alt'); }
    if(phase==='done'){ const r2=row(); btn('جولة جديدة',init,r2); }
    SC('رقائقك: '+chips+' 💰 | الرهان: '+bet+' | فوز '+stats.w+' — خسارة '+stats.l+' — تعادل '+stats.p); }
  function deal(){ if(chips<bet){ SC('رقائقك لا تكفي لهذا الرهان'); return; }
    chips-=bet; hands=[[shoe.pop(),shoe.pop()]]; dealer=[shoe.pop(),shoe.pop()];
    activeHand=0; phase='play';
    if(val(hands[0])===21||val(dealer)===21)return finish();
    draw(); }
  function hit(){ hands[activeHand].push(shoe.pop());
    if(val(hands[activeHand])>=21)return nextHand();
    draw(); }
  function stand(){ nextHand(); }
  function double(){ chips-=bet; hands[activeHand].push(shoe.pop()); hands[activeHand].doubled=true; nextHand(); }
  function split(){ chips-=bet; const c=hands[0].pop();
    hands.push([c]); hands[0].push(shoe.pop()); hands[1].push(shoe.pop());
    if(val(hands[0])===21)nextHand(); else draw(); }
  function nextHand(){ if(activeHand<hands.length-1){ activeHand++;
      if(val(hands[activeHand])===21)return nextHand(); draw(); return; }
    phase='dealer'; draw();
    later(()=>{ while(val(dealer)<17)dealer.push(shoe.pop()); finish(); },600); }
  function finish(){ phase='done'; const dv=val(dealer); let text=[];
    hands.forEach((hand,hi)=>{ const pv=val(hand), stake=bet*(hand.doubled?2:1);
      const bj=hand.length===2&&pv===21&&hands.length===1, dbj=dealer.length===2&&dv===21;
      if(pv>21){ stats.l++; text.push('خسرت '+stake); }
      else if(bj&&!dbj){ const win=Math.floor(stake*2.5); chips+=win; stats.w++; text.push('بلاك جاك! 🎉 ربحت '+(win-stake)); }
      else if(dv>21||pv>dv){ chips+=stake*2; stats.w++; text.push('فزت بـ'+stake+' 🎉'); }
      else if(pv===dv){ chips+=stake; stats.p++; text.push('تعادل، رجع رهانك'); }
      else{ stats.l++; text.push('خسرت '+stake); } });
    draw(); SC(text.join(' | ')+' — رقائقك: '+chips+' 💰'); }
  newShoe(); init();
}

/* ================= POKER-LITE (5-card draw vs AI) ================= */
function pokerEval(cards){ const ranks=cards.map(c=>c.r===1?14:c.r).sort((a,b)=>b-a);
  const flush=cards.every(c=>c.s===cards[0].s);
  const counts={}; ranks.forEach(r=>counts[r]=(counts[r]||0)+1);
  const groups=Object.entries(counts).map(([r,n])=>[+r,n]).sort((a,b)=>b[1]-a[1]||b[0]-a[0]);
  const uniq=[...new Set(ranks)];
  let straight=false,straightHigh=0;
  if(uniq.length===5){ if(uniq[0]-uniq[4]===4){straight=true;straightHigh=uniq[0];}
    if(uniq.join()=== '14,5,4,3,2'){straight=true;straightHigh=5;} }
  const names=['ورقة عالية','زوج','زوجان','ثلاثية','ستريت','فلاش','فول هاوس','رباعية','ستريت فلاش'];
  let cat=0,tie=ranks;
  if(straight&&flush){cat=8;tie=[straightHigh];}
  else if(groups[0][1]===4){cat=7;tie=[groups[0][0],groups[1][0]];}
  else if(groups[0][1]===3&&groups[1][1]===2){cat=6;tie=[groups[0][0],groups[1][0]];}
  else if(flush)cat=5;
  else if(straight){cat=4;tie=[straightHigh];}
  else if(groups[0][1]===3){cat=3;tie=groups.map(g=>g[0]);}
  else if(groups[0][1]===2&&groups[1][1]===2){cat=2;tie=groups.map(g=>g[0]);}
  else if(groups[0][1]===2){cat=1;tie=groups.map(g=>g[0]);}
  return {cat,name:names[cat],tie,score:cat*1000000+tie.reduce((a,v,i)=>a+v*Math.pow(15,4-i),0)}; }
function pokerGame(){
  let deck,player,ai,selected,chips=1000,pot,phase,aiBet;
  function init(){ deck=deck52(); player=deck.splice(0,5); ai=deck.splice(0,5);
    selected=new Set(); pot=20; chips-=10; phase='draw'; aiBet=0; draw(); }
  function draw(){ reset();
    msg('♠️ بوكر السحب: رهان افتتاحي ١٠. اختر الورق الذي تريد تبديله ثم بدّل، وبعدها راهن أو مرّر أو انسحب. أفضل يد من خمس ورقات تفوز.');
    msg('يد الكمبيوتر: '+(phase==='show'?pokerEval(ai).name:'مخفية'));
    const ah=h('div','z3hand');
    ai.forEach(c=>cardEl(phase==='show'?c:{...c,up:false},null,ah));
    msg('يدك: '+pokerEval(player).name);
    const ph=h('div','z3hand');
    player.forEach((c,i)=>{ const e=cardEl(c,()=>{ if(phase!=='draw')return;
        selected.has(i)?selected.delete(i):selected.add(i); draw(); },ph);
      if(selected.has(i)){ e.classList.add('sel'); e.style.opacity='.55'; } });
    const r=row();
    if(phase==='draw')btn('بدّل المحدد ('+selected.size+') 🔄',exchange,r);
    if(phase==='bet'){ btn('مرّر / نادِ',()=>showdown(0),r);
      [25,50,100].forEach(n=>btn('راهن '+n,()=>betRound(n),r,'alt'));
      btn('انسحب 🏳️',()=>{ phase='show'; draw(); SC('انسحبت — خسرت الرهان الافتتاحي. رقائقك: '+chips); again(); },r,'alt'); }
    if(chips<10&&phase==='show')btn('💰 رقائق جديدة',()=>{chips=1000;init();},r);
    SC('رقائقك: '+chips+' 💰 | الوعاء: '+pot); }
  function again(){ const r=row(); if(chips>=10)btn('جولة جديدة',init,r); }
  function exchange(){ selected.forEach(i=>player[i]=deck.pop()); selected.clear();
    // AI keeps pairs/trips/high cards, discards rest
    const counts={}; ai.forEach(c=>counts[c.r]=(counts[c.r]||0)+1);
    const ev=pokerEval(ai);
    ai=ai.map(c=>{ if(ev.cat>=4)return c;
      if(counts[c.r]>=2)return c;
      if(c.r===1||c.r>=11)return c;
      return deck.pop(); });
    phase='bet'; draw(); SC('بدّلت ورقك. راهن أو مرّر أو انسحب — رقائقك: '+chips+' | الوعاء: '+pot); }
  function betRound(n){ if(chips<n){ SC('رقائقك لا تكفي'); return; }
    chips-=n; pot+=n;
    const strength=pokerEval(ai).cat;
    const call=strength>=2||(strength===1&&Math.random()<.8)||Math.random()<.25;
    if(!call){ phase='show'; chips+=pot; draw();
      SC('الكمبيوتر انسحب! فزت بالوعاء '+pot+' 🎉 رقائقك: '+chips); again(); return; }
    pot+=n; showdown(n); }
  function showdown(extra){ phase='show';
    const pe=pokerEval(player),ae=pokerEval(ai);
    let text;
    if(pe.score>ae.score){ chips+=pot; text='🎉 فزت! يدك '+pe.name+' ضد '+ae.name+' — ربحت '+pot; }
    else if(pe.score<ae.score)text='خسرت — يدك '+pe.name+' ضد '+ae.name+' للكمبيوتر';
    else{ chips+=Math.floor(pot/2); text='تعادل! كلاكما '+pe.name; }
    draw(); SC(text+' | رقائقك: '+chips+' 💰'); again(); }
  init();
}

/* ================= RUMMY-LITE vs AI ================= */
function rummyMelds(hand){ // returns {melds:[[cards]],deadwood:number} best found by search
  const cards=hand.slice().sort((a,b)=>a.s-b.s||a.r-b.r);
  let best={melds:[],deadwood:cards.reduce((a,c)=>a+Math.min(c.r,10),0)};
  function search(remaining,melds){ const dw=remaining.reduce((a,c)=>a+Math.min(c.r,10),0);
    if(dw<best.deadwood)best={melds:melds.map(m=>m.slice()),deadwood:dw};
    if(remaining.length<3)return;
    // sets
    const byRank={}; remaining.forEach(c=>{(byRank[c.r]=byRank[c.r]||[]).push(c);});
    for(const r in byRank){ const g=byRank[r];
      if(g.length>=3)for(let take=3;take<=Math.min(4,g.length);take++){
        const meld=g.slice(0,take);
        search(remaining.filter(c=>!meld.includes(c)),melds.concat([meld])); } }
    // runs
    const bySuit=[[],[],[],[]]; remaining.forEach(c=>bySuit[c.s].push(c));
    bySuit.forEach(g=>{ g.sort((a,b)=>a.r-b.r);
      for(let i=0;i<g.length;i++){ const run=[g[i]];
        for(let j=i+1;j<g.length;j++){ if(g[j].r===run[run.length-1].r+1){ run.push(g[j]);
            if(run.length>=3)search(remaining.filter(c=>!run.includes(c)),melds.concat([run.slice()]));
          } else break; } } }); }
  search(cards,[]); return best; }
function rummyGame(){
  let deck,player,ai,discard,phase,scores=[0,0],meldedP=[],meldedA=[],over;
  function init(){ deck=deck52(); player=deck.splice(0,10); ai=deck.splice(0,10);
    discard=[deck.pop()]; phase='draw'; meldedP=[]; meldedA=[]; over=false; sortHand(player); draw(); }
  function sortHand(hd){ hd.sort((a,b)=>a.s-b.s||a.r-b.r); }
  function deadwood(hd){ return rummyMelds(hd).deadwood; }
  function draw(){ reset();
    msg('🃏 رامي: اسحب ورقة (من المخزون أو المكشوفة)، أنزل مجموعات (ثلاثية أو تسلسل بنفس النوع)، ثم ارمِ ورقة. اختم عندما تكون نقاط ورقك المتبقي ١٠ أو أقل، أو أنزل كل ورقك!');
    msg('ورق الكمبيوتر: '+ai.length+' | مجموعاته المنزلة: '+meldedA.length);
    const ma=h('div','z3hand'); meldedA.flat().forEach(c=>cardEl(c,null,ma));
    const mid=row();
    const st=cardEl({r:1,s:0,up:false},()=>{ if(phase==='draw'&&!over)drawFrom('stock'); },mid);
    h('span',null,'المخزون '+deck.length,mid);
    const top=discard[discard.length-1];
    if(top)cardEl(top,()=>{ if(phase==='draw'&&!over)drawFrom('discard'); },mid);
    h('span',null,'المكشوفة',mid);
    msg('مجموعاتك المنزلة:');
    const mp=h('div','z3hand'); meldedP.flat().forEach(c=>cardEl(c,null,mp));
    if(!meldedP.length)msg('لا شيء بعد');
    msg('يدك (نقاط متبقية تقديرية: '+deadwood(player)+')'+(phase==='discard'?' — اضغط ورقة لرميها':''));
    const ph=h('div','z3hand');
    player.forEach((c,i)=>cardEl(c,()=>{ if(phase==='discard'&&!over)discardCard(i); },ph));
    const r=row();
    if(phase==='discard'&&!over){ btn('أنزل مجموعاتي ⬇️',layMelds,r,'alt');
      if(deadwood(player)<=10)btn('اختم! 🔔 (متبقي '+deadwood(player)+')',()=>knock(false),r); }
    btn('جولة جديدة',init,r,'alt');
    SC('نقاطك: '+scores[0]+' | الكمبيوتر: '+scores[1]+(over?' — '+over:' — '+(phase==='draw'?'اسحب ورقة':'أنزل مجموعات ثم ارمِ ورقة'))); }
  function drawFrom(src){ if(src==='stock'){ if(!deck.length){ const t=discard.pop();
        deck=shuffle(discard); discard=[t]; } player.push(deck.pop()); }
    else player.push(discard.pop());
    sortHand(player); phase='discard'; draw(); }
  function layMelds(){ const {melds}=rummyMelds(player);
    if(!melds.length){ SC('لا مجموعات كاملة في يدك بعد'); return; }
    melds.forEach(m=>{ meldedP.push(m); player=player.filter(c=>!m.includes(c)); });
    draw();
    if(!player.length)knock(true);
    else if(player.length===1)SC('بقيت ورقة واحدة — ارمِها لتفوز بالجولة!'); }
  function discardCard(i){ const c=player.splice(i,1)[0]; discard.push(c);
    if(!player.length)return knock(true);
    phase='ai'; draw(); later(aiTurn,800); }
  function knock(gin){ over='انتهت الجولة';
    const pd=deadwood(player), ad=deadwood(ai);
    let text;
    if(gin||pd<ad){ const pts=(ad-pd)+(gin?25:0); scores[0]+=pts;
      text=(gin?'🎉 جين! أنزلت كل ورقك':'🎉 ختمت بنجاح')+' — متبقيك '+pd+' والكمبيوتر '+ad+'، ربحت '+pts; }
    else{ const pts=(pd-ad)+10; scores[1]+=pts;
      text='الكمبيوتر كان أقل ('+ad+' مقابل '+pd+') — خسرت الجولة بـ'+pts; }
    draw(); SC(text+' | مجموعك: '+scores[0]+' | الكمبيوتر: '+scores[1]);
    const r=row(); btn('جولة جديدة',init,r); }
  function aiTurn(){ if(over)return;
    // draw: take discard if it reduces deadwood
    const top=discard[discard.length-1];
    if(top&&deadwood(ai.concat(top))<deadwood(ai)-2)ai.push(discard.pop());
    else{ if(!deck.length){ const t=discard.pop(); deck=shuffle(discard); discard=[t]; }
      ai.push(deck.pop()); }
    const {melds}=rummyMelds(ai);
    if(melds.length&&deadwood(ai)<=12){ melds.forEach(m=>{ meldedA.push(m); ai=ai.filter(c=>!m.includes(c)); }); }
    if(!ai.length)return aiKnock(true);
    // discard highest deadwood card not in a meld
    const inMeld=new Set(rummyMelds(ai).melds.flat());
    let worst=0,worstVal=-1;
    ai.forEach((c,i)=>{ const v=inMeld.has(c)?-1:Math.min(c.r,10);
      if(v>worstVal){worstVal=v;worst=i;} });
    discard.push(ai.splice(worst,1)[0]);
    if(!ai.length)return aiKnock(true);
    if(deadwood(ai)<=7&&Math.random()<.7)return aiKnock(false);
    phase='draw'; draw(); }
  function aiKnock(gin){ over='انتهت الجولة';
    const pd=deadwood(player), ad=deadwood(ai); let text;
    if(gin||ad<pd){ const pts=(pd-ad)+(gin?25:0); scores[1]+=pts;
      text='الكمبيوتر '+(gin?'أنزل كل ورقه':'ختم')+' — متبقيه '+ad+' ومتبقيك '+pd+'، فاز بـ'+pts; }
    else{ const pts=(ad-pd)+10; scores[0]+=pts;
      text='الكمبيوتر ختم لكنك أقل ('+pd+' مقابل '+ad+') — ربحت '+pts+' 🎉'; }
    draw(); SC(text+' | مجموعك: '+scores[0]+' | الكمبيوتر: '+scores[1]);
    const r=row(); btn('جولة جديدة',init,r); }
  init();
}

/* ================= ARABIC WORD GAMES ================= */
const AR_WORDS5=['مدرسة','مكتبة','سيارة','حديقة','كتابة','قراءة','دراسة','معلمة','طالبة','طبيبة','مهندس','محامي','مزارع','مغنية','ممثلة','كاتبة','شاعرة','رواية','سينما','أغنية','حاسوب','تلفاز','راديو','صحيفة','حقيبة','مفتاح','نافذة','طاولة','مصباح','ثلاجة','غسالة','مروحة','ملعقة','ليمون','بطاطس','طماطم','نعناع','ريحان','صحراء','جزيرة','ميناء','سفينة','طائرة','دراجة','مدينة','جامعة','بطولة','بنفسج','سحابة','بحيرة','كواكب','فاكهة','مشروب','زرافة','دجاجة','حمامة','عصفور','فراشة','جميلة','سريعة','بطيئة','كبيرة','صغيرة','طويلة','قصيرة','جديدة','قديمة','نظيفة','هادئة','ضعيفة','شجاعة','كريمة','بخيلة','صادقة','أمينة','ميدان','نظارة','فستان','قلادة','حلاوة','كنافة','شوربة','أمطار','عواصف','زلازل','أنهار','أسنان','ممرضة','صيدلي','بيطري','مطربة','رسامة','نحاتة','مصورة','مخرجة','منتجة','سباحة','رياضة','جمباز','يدوية','طائرة','غواصة','منطاد','صاروخ','قمرية','شمسية','نجمية','رعدية','برقية','ثلجية','مائية','نارية','ذهبية','حديدي','خشبية','زجاجي','قماشي','جلدية','قطنية','صوفية','ملونة','مشرقة','مظلمة','واسعة','عالية','منخفض','قريبة','بعيدة','ساخنة','باردة','دافئة','مبللة','ناشفة','قاسية','ناعمة','لامعة','باهتة','شفافة','معتمة'];
const arNorm=s=>s.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
function wordleGame(){
  const words=[...new Set(AR_WORDS5.filter(w=>[...w].length===5))];
  let target,tries,current,over,keyState;
  function init(){ target=choice(words); tries=[]; current=''; over=false; keyState={}; draw(); }
  function draw(){ reset();
    msg('🟩 تخمين كلمة: خمّن الكلمة العربية من ٥ حروف في ٦ محاولات. الأخضر: حرف صحيح في مكانه، الأصفر: حرف موجود في مكان آخر، الرمادي: غير موجود.');
    const bd=h('div','z3board'); bd.style.gridTemplateColumns='repeat(5,56px)'; bd.style.direction='rtl';
    for(let r=0;r<6;r++){ const guess=tries[r]||(r===tries.length?current:'');
      const marks=tries[r]?mark(tries[r]):null;
      for(let c=0;c<5;c++){ const cell=h('div','z3tile',[...guess][c]||'',bd);
        cell.style.cssText='width:56px;height:56px;font-size:26px;background:'+
          (marks?(marks[c]===2?'#16a34a':marks[c]===1?'#ca8a04':'#334155'):'#262c5c')+';color:#fff;border:2px solid #3b4378'; } }
    const kbRows=['ضصثقفغعهخحجد','شسيبلاتنمكط','ئءؤرلاىةوزظ'];
    kbRows.forEach(rowStr=>{ const r=h('div','z3row'); r.style.gap='4px';
      [...rowStr].forEach(ch=>{ const b=h('button','z3key '+(keyState[arNorm(ch)]||''),ch,r);
        b.onclick=()=>{ if(over||[...current].length>=5)return; current+=ch; draw(); }; }); });
    const r=row();
    btn('⌫ حذف',()=>{ current=[...current].slice(0,-1).join(''); draw(); },r,'alt');
    btn('تأكيد ⏎',submit,r);
    btn('كلمة جديدة',init,r,'alt');
    btn('تلميح 💡',()=>{ const t=[...target]; SC('تلميح: الكلمة تبدأ بحرف «'+t[0]+'»'); },r,'alt');
    if(!over)SC('المحاولة '+(tries.length+1)+' من ٦'); }
  function mark(guess){ const t=[...arNorm(target)],g=[...arNorm(guess)],res=Array(5).fill(0),used=Array(5).fill(false);
    g.forEach((ch,i)=>{ if(ch===t[i]){res[i]=2;used[i]=true;} });
    g.forEach((ch,i)=>{ if(res[i])return; const j=t.findIndex((tc,k)=>!used[k]&&tc===ch);
      if(j>=0){res[i]=1;used[j]=true;} });
    return res; }
  function submit(){ if(over)return;
    if([...current].length!==5){ SC('اكتب ٥ حروف أولًا'); return; }
    const guess=current; current=''; tries.push(guess);
    const marks=mark(guess);
    [...arNorm(guess)].forEach((ch,i)=>{ const cur=keyState[ch];
      keyState[ch]=marks[i]===2?'ok':marks[i]===1?(cur==='ok'?'ok':'mid'):(cur?'no':'no'); });
    if(arNorm(guess)===arNorm(target)){ over=true; draw();
      SC('🎉 أحسنت! الكلمة هي «'+target+'» في '+tries.length+' محاولة'); again(); return; }
    if(tries.length>=6){ over=true; draw();
      SC('انتهت المحاولات! الكلمة كانت «'+target+'»'); again(); return; }
    draw(); }
  function again(){ const r=row(); btn('العب كلمة جديدة',init,r); }
  init();
}

const CROSSWORDS=[
 {title:'المدرسة',rows:11,cols:7,words:[
  {w:'مكتبة',clue:'فيها كتب كثيرة',r:3,c:2,d:0},{w:'طالب',clue:'يتعلم في المدرسة',r:0,c:5,d:1},
  {w:'كتاب',clue:'نقرأ فيه',r:3,c:3,d:1},{w:'حقيبة',clue:'نحمل فيها الكتب',r:6,c:0,d:0},
  {w:'معلم',clue:'يشرح الدرس',r:0,c:2,d:1},{w:'قلم',clue:'نكتب به',r:6,c:1,d:1},
  {w:'مدرسة',clue:'مكان التعلم',r:8,c:1,d:0},{w:'درس',clue:'حصة تعليمية',r:8,c:2,d:1}]},
 {title:'الطبيعة',rows:10,cols:6,words:[
  {w:'قمر',clue:'يضيء الليل',r:5,c:1,d:0},{w:'مطر',clue:'ينزل من السحاب',r:5,c:2,d:1},
  {w:'شجرة',clue:'لها أغصان وأوراق',r:7,c:0,d:0},{w:'جبل',clue:'مرتفع عالٍ',r:7,c:1,d:1},
  {w:'بحر',clue:'ماء واسع مالح',r:3,c:3,d:1},{w:'غابة',clue:'أشجار كثيرة',r:3,c:1,d:0},
  {w:'زهرة',clue:'جميلة الرائحة',r:0,c:4,d:1},{w:'نهر',clue:'ماء جارٍ',r:1,c:3,d:0}]},
 {title:'البيت',rows:13,cols:11,words:[
  {w:'ثلاجة',clue:'تحفظ الطعام باردًا',r:4,c:4,d:0},{w:'غرفة',clue:'مكان داخل البيت',r:1,c:8,d:1},
  {w:'طاولة',clue:'نضع عليها الأشياء',r:3,c:6,d:1},{w:'كرسي',clue:'نجلس عليه',r:2,c:7,d:0},
  {w:'سرير',clue:'ننام عليه',r:0,c:10,d:1},{w:'نافذة',clue:'يدخل منها الهواء',r:7,c:2,d:0},
  {w:'مفتاح',clue:'يفتح الباب',r:6,c:4,d:1},{w:'مصباح',clue:'ينير الغرفة',r:10,c:0,d:0},
  {w:'باب',clue:'ندخل منه',r:10,c:2,d:1}]}
];
function crosswordGame(){
  let puzzleIdx=0,inputs={},seconds=0;
  function init(){ inputs={}; seconds=0; draw();
    every(()=>{seconds++;upd();},1000); }
  function cellsOf(p){ const map={};
    p.words.forEach((wd,wi)=>{ [...wd.w].forEach((ch,i)=>{
      const r=wd.d===0?wd.r:wd.r+i, c=wd.d===0?wd.c+i:wd.c;
      map[r+','+c]={ch,words:(map[r+','+c]?.words||[]).concat(wi)}; }); });
    return map; }
  function draw(){ reset(); const p=CROSSWORDS[puzzleIdx], map=cellsOf(p);
    const ctl=row(); CROSSWORDS.forEach((pz,i)=>btn('شبكة '+(i+1)+': '+pz.title,()=>{puzzleIdx=i;init();},ctl,puzzleIdx===i?'':'alt'));
    const size=Math.min(42,Math.floor((Math.min(innerWidth,520)-16)/p.cols));
    const bd=h('div','z3board'); bd.style.gridTemplateColumns='repeat('+p.cols+','+size+'px)';
    bd.style.direction='rtl';
    const starts={}; p.words.forEach((wd,i)=>{ const k=wd.r+','+wd.c;
      starts[k]=(starts[k]||[]).concat(i+1); });
    for(let r=0;r<p.rows;r++)for(let c=0;c<p.cols;c++){ const k=r+','+c;
      if(!map[k]){ const d=h('div',null,'',bd); d.style.cssText='width:'+size+'px;height:'+size+'px'; continue; }
      const wrap=h('div',null,null,bd); wrap.style.cssText='position:relative;width:'+size+'px;height:'+size+'px';
      if(starts[k]){ const n=h('span',null,starts[k].join('/'),wrap);
        n.style.cssText='position:absolute;top:0;right:2px;font-size:10px;color:#fbbf24;z-index:2'; }
      const inp=h('input',null,null,wrap); inp.maxLength=1; inp.value=inputs[k]||'';
      inp.style.cssText='width:100%;height:100%;text-align:center;font-size:'+(size*0.55)+'px;background:#262c5c;color:#fff;border:1px solid #3b4378;border-radius:6px;font-family:inherit;padding:0';
      inp.oninput=()=>{ inputs[k]=inp.value.trim(); inp.style.background='#262c5c'; upd(); }; }
    const clues=h('div'); clues.style.cssText='max-width:560px;margin:auto;text-align:right';
    h('h3',null,'أفقي ↔',clues);
    p.words.forEach((wd,i)=>{ if(wd.d===0)h('p','z3msg',(i+1)+'. '+wd.clue+' ('+[...wd.w].length+' حروف)',clues); });
    h('h3',null,'رأسي ↕',clues);
    p.words.forEach((wd,i)=>{ if(wd.d===1)h('p','z3msg',(i+1)+'. '+wd.clue+' ('+[...wd.w].length+' حروف)',clues); });
    const r=row();
    btn('تحقق ✓',check,r); btn('تلميح: اكشف حرفًا 💡',reveal,r,'alt'); btn('من جديد',init,r,'alt');
    upd(); }
  function upd(){ const p=CROSSWORDS[puzzleIdx],map=cellsOf(p);
    const total=Object.keys(map).length;
    const filled=Object.keys(map).filter(k=>inputs[k]).length;
    SC('شبكة '+p.title+' | امتلأت '+filled+'/'+total+' خانة | الوقت '+fmtTime(seconds)); }
  function check(){ const p=CROSSWORDS[puzzleIdx],map=cellsOf(p); let ok=0,total=0;
    document.querySelectorAll('#game input').forEach(inp=>inp.style.background='#262c5c');
    const bdInputs=[...document.querySelectorAll('#game input')];
    const keys=Object.keys(map).sort((a,b)=>{ const [r1,c1]=a.split(',').map(Number),[r2,c2]=b.split(',').map(Number);
      return r1-r2||c1-c2; });
    // inputs are in DOM order row-major matching sorted keys
    keys.forEach((k,i)=>{ total++; const inp=bdInputs[i];
      if(inputs[k]&&arNorm(inputs[k])===arNorm(map[k].ch)){ ok++; if(inp)inp.style.background='#14532d'; }
      else if(inputs[k]&&inp)inp.style.background='#7f1d1d'; });
    if(ok===total)SC('🎉 مبروك! حللت شبكة «'+p.title+'» كاملة في '+fmtTime(seconds));
    else SC('صحيح: '+ok+' من '+total+' خانة — الأخضر صح والأحمر خطأ، أكمل المحاولة!'); }
  function reveal(){ const p=CROSSWORDS[puzzleIdx],map=cellsOf(p);
    const empty=Object.keys(map).filter(k=>!inputs[k]||arNorm(inputs[k])!==arNorm(map[k].ch));
    if(!empty.length)return; const k=choice(empty); inputs[k]=map[k].ch; draw(); }
  init();
}

function wordSearchGame(){
  const THEMES=[['حيوانات',['أسد','نمر','فيل','زرافة','أرنب','ثعلب','ذئب','حصان','جمل','قرد']],
    ['فواكه',['تفاح','موز','عنب','ليمون','بطيخ','خوخ','كمثرى','توت','مانجو','رمان']],
    ['مدرسة',['كتاب','قلم','دفتر','حقيبة','معلم','طالب','سبورة','درس','مكتبة','مدرسة']]];
  let theme=0,level=1,grid,placed,found,selStart,seconds;
  function init(){ const words=shuffle(THEMES[theme][1].slice()).slice(0,5+level);
    const N=8+level; grid=Array.from({length:N},()=>Array(N).fill('')); placed=[]; found=new Set(); selStart=null; seconds=0;
    const dirs=level===1?[[0,1],[1,0]]:[[0,1],[1,0],[1,1],[1,-1]];
    for(const w of words){ let ok=false;
      for(let tries=0;tries<200&&!ok;tries++){ const [dr,dc]=choice(dirs);
        const r=rnd(N),c=rnd(N),cells=[];
        for(let i=0;i<[...w].length;i++){ const rr=r+dr*i,cc=c+dc*i;
          if(rr<0||rr>=N||cc<0||cc>=N){cells.length=0;break;}
          if(grid[rr][cc]&&grid[rr][cc]!==[...w][i]){cells.length=0;break;}
          cells.push([rr,cc]); }
        if(cells.length===[...w].length){ cells.forEach(([rr,cc],i)=>grid[rr][cc]=[...w][i]);
          placed.push({w,cells}); ok=true; } } }
    const letters='ابتثجحخدذرزسشصضطظعغفقكلمنهوية';
    for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!grid[r][c])grid[r][c]=letters[rnd(letters.length)];
    draw(); every(()=>{seconds++;upd();},1000); }
  function draw(){ reset(); const ctl=row();
    THEMES.forEach(([t],i)=>btn(t,()=>{theme=i;init();},ctl,theme===i?'':'alt'));
    [1,2,3].forEach(l=>btn('مستوى '+l,()=>{level=l;init();},ctl,level===l?'':'alt'));
    const N=grid.length, size=Math.min(42,Math.floor((Math.min(innerWidth,460)-16)/N));
    const bd=h('div','z3board'); bd.style.gridTemplateColumns='repeat('+N+','+size+'px)'; bd.style.direction='rtl';
    const foundCells=new Set(); placed.forEach(p=>{ if(found.has(p.w))p.cells.forEach(([r,c])=>foundCells.add(r+','+c)); });
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){ const b=h('button','z3sq',grid[r][c],bd);
      b.style.cssText='width:'+size+'px;height:'+size+'px;font-size:'+(size*0.55)+'px;background:'+
        (foundCells.has(r+','+c)?'#14532d':selStart&&selStart[0]===r&&selStart[1]===c?'#f59e0b':'#262c5c')+';color:#fff;border-radius:6px';
      b.onclick=()=>tap(r,c); }
    const list=row();
    placed.forEach(p=>{ const s=h('span',null,(found.has(p.w)?'✅ ':'')+p.w,list);
      s.style.cssText='background:#262c5c;padding:6px 12px;border-radius:12px;'+(found.has(p.w)?'text-decoration:line-through;opacity:.6':''); });
    const r2=row(); btn('شبكة جديدة',init,r2,'alt');
    btn('تلميح 💡',()=>{ const left=placed.filter(p=>!found.has(p.w));
      if(left.length)SC('تلميح: كلمة «'+left[0].w+'» تبدأ في الصف '+(left[0].cells[0][0]+1)); },r2,'alt');
    msg('اضغط أول حرف في الكلمة ثم آخر حرف. الكلمات أفقية أو رأسية'+(level>1?' أو قطرية':'')+'.');
    upd(); }
  function upd(){ SC('وجدت '+found.size+'/'+placed.length+' كلمة | الوقت '+fmtTime(seconds)+
    (found.size===placed.length?' — 🎉 أكملت الشبكة!':'')); }
  function tap(r,c){ if(!selStart){ selStart=[r,c]; draw(); return; }
    const [r1,c1]=selStart; selStart=null;
    const match=placed.find(p=>!found.has(p.w)&&
      ((p.cells[0][0]===r1&&p.cells[0][1]===c1&&p.cells[p.cells.length-1][0]===r&&p.cells[p.cells.length-1][1]===c)||
       (p.cells[0][0]===r&&p.cells[0][1]===c&&p.cells[p.cells.length-1][0]===r1&&p.cells[p.cells.length-1][1]===c1)));
    if(match)found.add(match.w);
    draw();
    if(found.size===placed.length){ const r2=row();
      if(level<3)btn('المستوى التالي ▶',()=>{level++;init();},r2);
      btn('شبكة جديدة',init,r2); } }
  init();
}

function anagramGame(){
  const WORDS=[['مدرسة','مكان التعلم'],['كتاب','نقرأ فيه'],['سيارة','وسيلة مواصلات'],['حديقة','مكان أخضر للعب'],['طائرة','تطير في السماء'],['سفينة','تسير في البحر'],['مكتبة','فيها كتب كثيرة'],['حقيبة','نحمل فيها الأشياء'],['نافذة','يدخل منها الهواء'],['مفتاح','يفتح الباب'],['ثلاجة','تحفظ الطعام باردًا'],['غسالة','تغسل الملابس'],['مروحة','تحرك الهواء'],['مصباح','ينير الغرفة'],['طاولة','نضع عليها الأشياء'],['زرافة','حيوان برقبة طويلة'],['فراشة','حشرة ملونة تطير'],['عصفور','طائر صغير'],['حمامة','طائر السلام'],['دجاجة','تبيض'],['بطاطس','خضار يُقلى'],['طماطم','خضار أحمر'],['ليمون','فاكهة حامضة'],['بطيخ','فاكهة صيفية كبيرة'],['تفاح','فاكهة حمراء أو خضراء'],['موز','فاكهة صفراء'],['عنب','فاكهة في عناقيد'],['صحراء','رمال واسعة'],['جزيرة','أرض حولها ماء'],['مدينة','مكان مزدحم بالسكان'],['قرية','مكان صغير هادئ'],['جبل','مرتفع عالٍ'],['نهر','ماء جارٍ'],['بحر','ماء واسع مالح'],['شجرة','لها أغصان وأوراق'],['زهرة','جميلة الرائحة'],['قمر','يضيء الليل'],['شمس','تشرق صباحًا'],['نجم','يتلألأ في السماء'],['سحابة','تحمل المطر']];
  let order,idx,score,lives,seconds,current,letters,usedIdx;
  function init(){ order=shuffle(WORDS.slice()); idx=0; score=0; lives=3; seconds=0; next();
    every(()=>{seconds++;},1000); }
  function next(){ if(idx>=order.length||lives<=0)return finish();
    const [w]=order[idx]; current='';
    do{ letters=shuffle([...w]); }while(letters.join('')===w&&[...w].length>2);
    usedIdx=new Set(); draw(); }
  function draw(){ reset(); const [w,hint]=order[idx];
    msg('🔤 ترتيب حروف: رتّب الحروف لتكوّن الكلمة. التلميح: '+hint);
    const cur=h('div','z3row');
    const slots=[...w].map((_,i)=>{ const s=h('div','z3tile',[...current][i]||'ـ',cur);
      s.style.cssText='background:#262c5c;color:#fff;border:2px dashed #3b4378;width:52px;height:52px'; return s; });
    const lr=h('div','z3row');
    letters.forEach((ch,i)=>{ const b=h('button','z3key',ch,lr);
      b.style.cssText='width:52px;height:56px;font-size:24px';
      if(usedIdx.has(i))b.disabled=true;
      b.onclick=()=>{ if([...current].length>=[...w].length)return;
        current+=ch; usedIdx.add(i); draw();
        if([...current].length===[...w].length)check(); }; });
    const r=row();
    btn('⌫ حذف حرف',()=>{ if(!current)return;
      const last=[...current].pop(); current=[...current].slice(0,-1).join('');
      const idxs=[...usedIdx].filter(i=>letters[i]===last);
      if(idxs.length)usedIdx.delete(idxs[idxs.length-1]); draw(); },r,'alt');
    btn('تخطي ⏭️',()=>{ lives--; idx++; next(); },r,'alt');
    SC('الكلمة '+(idx+1)+'/'+order.length+' | النقاط: '+score+' | القلوب: '+'❤️'.repeat(Math.max(0,lives))+' | الوقت '+fmtTime(seconds)); }
  function check(){ const [w]=order[idx];
    if(arNorm(current)===arNorm(w)){ score+=10+[...w].length*2; idx++;
      SC('✅ صحيح! الكلمة «'+w+'» — نقاطك '+score); later(next,900); }
    else{ lives--; SC('❌ ليست الكلمة الصحيحة! بقيت قلوب: '+lives);
      later(()=>{ if(lives<=0)finish(); else{ current=''; usedIdx=new Set(); draw(); } },1100); } }
  function finish(){ reset();
    msg(lives>0?'🏆 أكملت كل الكلمات!':'انتهت القلوب!');
    SC('نتيجتك: '+score+' نقطة في '+fmtTime(seconds)+' — وصلت للكلمة '+(idx+1));
    const r=row(); btn('العب من جديد',init,r); }
  init();
}

function proverbsGame(){
  const P=[['العلم في الصغر كالنقش على...','الحجر','الرمل','الماء','الورق','ما يتعلمه الإنسان صغيرًا يثبت كالنقش على الحجر.'],
  ['خير الكلام ما قلّ و...','دلّ','طال','تكرر','سكت','الكلام المختصر المفيد خير من الطويل.'],
  ['الوقت كالسيف إن لم تقطعه...','قطعك','تركك','نسيك','حملك','استغل وقتك قبل أن يضيع منك.'],
  ['من جدّ وجد ومن زرع...','حصد','نام','لعب','سافر','الاجتهاد والعمل يأتيان بالثمرة.'],
  ['الصبر مفتاح...','الفرج','الباب','النجاح فقط','النوم','بالصبر تنفرج الشدائد.'],
  ['لا تؤجل عمل اليوم إلى...','الغد','الأسبوع','الشهر','السنة','أنجز عملك في وقته.'],
  ['القناعة كنز لا...','يفنى','يُشترى','يُرى','يُنسى','الرضا بما عندك غنى دائم.'],
  ['العقل السليم في الجسم...','السليم','القوي','الطويل','الصغير','الصحة الجسدية تساعد العقل.'],
  ['من حفر حفرة لأخيه وقع...','فيها','بجانبها','بعيدًا','نائمًا','من يؤذي غيره يرتد أذاه عليه.'],
  ['الصديق وقت...','الضيق','الفرح','السفر','اللعب','الصديق الحقيقي يظهر في الشدة.'],
  ['اتقِ شر من أحسنت...','إليه','معه','به','عنده','كن حذرًا حتى ممن ساعدته.'],
  ['ربّ صدفة خير من ألف...','ميعاد','وعد','كلام','هدية','قد تأتي الصدفة بما لا يأتي به التخطيط.'],
  ['الجار قبل...','الدار','السفر','الشراء','البناء','اختر جيرانك قبل اختيار البيت.'],
  ['من شبّ على شيء شاب...','عليه','عنه','منه','فيه','عادة الصغر تلازم الإنسان كبيرًا.'],
  ['خير جليس في الزمان...','الكتاب','التلفاز','الهاتف','النوم','القراءة أفضل رفيق.'],
  ['لا يلدغ المؤمن من جحر...','مرتين','مرة','ثلاثًا','أبدًا','تعلم من خطئك ولا تكرره.'],
  ['إذا كان الكلام من فضة فالسكوت من...','ذهب','نحاس','حديد','زجاج','أحيانًا الصمت أبلغ من الكلام.'],
  ['اليد الواحدة لا...','تصفق','تكتب','تلعب','تعمل','التعاون ضروري للإنجاز.'],
  ['من طلب العلا سهر...','الليالي','النهار','العصر','المغرب','المجد يحتاج تعبًا وسهرًا.'],
  ['العلم نور والجهل...','ظلام','نوم','تعب','خوف','المعرفة تنير الطريق.'],
  ['أعطِ الخبز لخبازه ولو أكل...','نصفه','كله','ربعه','قليله','اترك العمل لأهل الخبرة.'],
  ['ما خاب من...','استشار','نام','سافر','لعب','المشورة تحمي من الندم.']];
  quizEngine('📜 أكمل المثل',P.map(p=>({q:'أكمل المثل: «'+p[0]+'»',a:p[1],w:[p[2],p[3],p[4]],exp:p[5],lvl:1})));
}

function hangmanGame(){
  const WORDS=[['مدرسة','مكان'],['سيارة','مواصلات'],['طائرة','مواصلات'],['سفينة','مواصلات'],['زرافة','حيوان'],['فراشة','حشرة'],['عصفور','طائر'],['بطاطس','طعام'],['طماطم','طعام'],['ليمون','فاكهة'],['صحراء','طبيعة'],['جزيرة','طبيعة'],['مكتبة','مكان'],['حقيبة','أداة'],['نافذة','في البيت'],['ثلاجة','جهاز'],['غسالة','جهاز'],['مصباح','أداة'],['حديقة','مكان'],['مدينة','مكان'],['جامعة','مكان تعليم'],['مكان'],['بطولة','رياضة'],['سحابة','طبيعة'],['بحيرة','طبيعة'],['كواكب','فضاء'],['فاكهة','طعام'],['مشروب','شراب'],['دجاجة','طائر'],['حمامة','طائر']];
  let word,cat,guessed,wrong,score=0,rounds=0;
  function init(){ const [w,c]=choice(WORDS); word=w; cat=c; guessed=new Set(); wrong=0; draw(); }
  function draw(){ reset();
    const stages=['😀','😐','😟','😰','😱','🥶','💀'];
    msg('🎯 خمّن الحروف: اكتشف الكلمة قبل أن تنتهي محاولاتك السبع! التصنيف: '+cat);
    const face=h('div',null,stages[Math.min(wrong,6)]); face.style.fontSize='56px';
    msg('أخطاء: '+wrong+'/7 '+'❌'.repeat(wrong));
    const wr=h('div','z3row');
    [...word].forEach(ch=>{ const s=h('div','z3tile',guessed.has(arNorm(ch))?ch:'ـ',wr);
      s.style.cssText='background:#262c5c;color:#fff;width:52px;height:56px;font-size:28px'; });
    const rows=['ضصثقفغعهخحجد','شسيبلاتنمكط','ئءؤرلاىةوزظ'];
    const done=[...word].every(ch=>guessed.has(arNorm(ch)));
    rows.forEach(rowStr=>{ const r=h('div','z3row'); r.style.gap='4px';
      [...rowStr].forEach(ch=>{ const b=h('button','z3key',ch,r);
        const n=arNorm(ch);
        if(guessed.has(n)){ b.disabled=true;
          b.className+=' '+([...word].some(wc=>arNorm(wc)===n)?'ok':'no'); }
        b.onclick=()=>guess(ch); }); });
    const r=row(); btn('كلمة جديدة',init,r,'alt');
    if(done){ score+=10-wrong; rounds++;
      SC('🎉 أحسنت! الكلمة «'+word+'» — نقاطك '+score+' في '+rounds+' جولة');
      btn('الكلمة التالية ▶',init,r); }
    else if(wrong>=7){ rounds++;
      SC('انتهت المحاولات! الكلمة كانت «'+word+'» — نقاطك '+score);
      btn('حاول كلمة أخرى',init,r); }
    else SC('نقاطك: '+score+' | جولات: '+rounds); }
  function guess(ch){ const n=arNorm(ch); if(guessed.has(n))return;
    guessed.add(n);
    if(![...word].some(wc=>arNorm(wc)===n))wrong++;
    draw(); }
  init();
}

function wordChainGame(){
  const pool=[...new Set(AR_WORDS5.concat(['أسد','نمر','فيل','حصان','جمل','قرد','كتاب','قلم','باب','نهر','بحر','جبل','قمر','شمس','نجم','مطر','ثلج','ريح','زهرة','شجرة','تفاح','موز','عنب','خوخ','توت','رمان','مانجو','أرنب','ثعلب','ذئب','غزال','صقر','نسر','بومة','سمكة','قرش','حوت','نحلة','نملة','بيت','غرفة','مطبخ','سرير','كرسي','ساعة','هاتف','حذاء','قميص','فستان','معطف','خاتم','سوار','حزام','خبز','جبن','لبن','عسل','سكر','ملح','أرز','لحم','دجاج','سمك','بيض','جزر','خيار','بصل','ثوم','فلفل','قهوة','شاي','عصير','ماء','طريق','جسر','شارع','سوق','متجر','مطعم','فندق','مسجد','قلعة','قصر','برج','ملعب','فريق','لاعب','مدرب','حكم','هدف','كأس','ذهب','فضة','نحاس','حديد','خشب','زجاج','قماش','جلد','قطن','صوف','حرير','أحمر','أزرق','أخضر','أصفر','أبيض','أسود','وردي','رمادي','بني','سعيد','حزين','سريع','بطيء','كبير','صغير','طويل','قصير','جديد','قديم','نظيف','هادئ','قوي','ضعيف','ذكي','شجاع','كريم','صادق','أمين','طبيب','معلم','طالب','شرطي','جندي','ضابط','قاضي','جراح','نجار','حداد','خباز','جزار','بائع','تاجر','صياد','بحار','طيار','سائق','كاتب','شاعر','رسام','نحات','مصور','مخرج','منتج']))];
  let used,current,score,secondsLeft,timerId,over;
  function init(){ used=new Set(); current=choice(pool); used.add(arNorm(current));
    score=0; over=false; secondsLeft=30; draw(); startTimer(); }
  function startTimer(){ clearInterval(timerId); secondsLeft=30;
    timerId=every(()=>{ if(over)return; secondsLeft--; upd();
      if(secondsLeft<=0){ over=true; draw();
        SC('⏰ انتهى الوقت! نتيجتك '+score+' كلمة'); } },1000); }
  function lastLetter(w){ const chars=[...arNorm(w)]; return chars[chars.length-1]; }
  function draw(){ reset();
    msg('⛓️ سلسلة الكلمات: اكتب كلمة تبدأ بآخر حرف من كلمة الكمبيوتر، من قاموس اللعبة، دون تكرار. عندك ٣٠ ثانية لكل دور!');
    const cur=h('div',null,current); cur.style.cssText='font-size:44px;font-weight:800;margin:14px';
    msg('كلمتك يجب أن تبدأ بحرف: «'+[...current].pop()+'»');
    const r=row();
    const inp=h('input','z3input',null,r); inp.placeholder='اكتب كلمتك هنا'; inp.disabled=over;
    inp.onkeydown=e=>{ if(e.key==='Enter')submit(inp.value); };
    btn('أرسل ▶',()=>submit(inp.value),r);
    btn('تلميح 💡 (-٥ ثوانٍ)',()=>{ const opts=pool.filter(w=>!used.has(arNorm(w))&&[...arNorm(w)][0]===lastLetter(current));
      secondsLeft=Math.max(1,secondsLeft-5);
      SC(opts.length?'تلميح: جرّب «'+choice(opts)+'»':'لا كلمات متبقية بهذا الحرف!'); },r,'alt');
    btn('من جديد',init,r,'alt');
    msg('الكلمات المستخدمة: '+[...used].length);
    upd(); if(!over)inp.focus(); }
  function upd(){ if(!over)SC('نقاطك: '+score+' | الوقت المتبقي: '+secondsLeft+' ثانية'); }
  function submit(val){ if(over)return; const w=(val||'').trim();
    if(!w)return;
    if([...arNorm(w)][0]!==lastLetter(current)){ SC('⚠️ الكلمة يجب أن تبدأ بحرف «'+[...current].pop()+'»'); return; }
    if(used.has(arNorm(w))){ SC('⚠️ هذه الكلمة استُخدمت من قبل!'); return; }
    const inPool=pool.some(p=>arNorm(p)===arNorm(w));
    if(!inPool){ SC('⚠️ الكلمة ليست في قاموس اللعبة، جرّب كلمة أخرى أو التلميح'); return; }
    used.add(arNorm(w)); score++;
    const need=lastLetter(w);
    const options=pool.filter(p=>!used.has(arNorm(p))&&[...arNorm(p)][0]===need);
    if(!options.length){ over=true; current=w; draw();
      SC('🏆 رائع! الكمبيوتر لم يجد كلمة تبدأ بـ«'+need+'» — فزت بـ'+score+' نقطة'); return; }
    current=choice(options); used.add(arNorm(current));
    draw(); startTimer();
    SC('✅ أحسنت! رد الكمبيوتر: «'+current+'» — نقاطك '+score); }
  init();
}

/* ================= EXTRA GAMES ================= */
function yahtzeeGame(){
  const CATS=[['آحاد',d=>sumFace(d,1)],['ثنائيات',d=>sumFace(d,2)],['ثلاثات',d=>sumFace(d,3)],
    ['أربعات',d=>sumFace(d,4)],['خمسات',d=>sumFace(d,5)],['ستات',d=>sumFace(d,6)],
    ['ثلاثية (٣ متشابهة)',d=>hasCount(d,3)?sum(d):0],['رباعية (٤ متشابهة)',d=>hasCount(d,4)?sum(d):0],
    ['فول هاوس',d=>{const c=counts(d);return c.includes(3)&&c.includes(2)?25:0;}],
    ['ستريت صغير',d=>{const s=new Set(d);return [[1,2,3,4],[2,3,4,5],[3,4,5,6]].some(seq=>seq.every(x=>s.has(x)))?30:0;}],
    ['ستريت كبير',d=>{const s=[...new Set(d)].sort().join();return s==='12345'||s==='23456'?40:0;}],
    ['خمسة متشابهة 🎲',d=>hasCount(d,5)?50:0],['حظ (مجموع النرد)',d=>sum(d)]];
  const sum=d=>d.reduce((a,b)=>a+b,0), sumFace=(d,f)=>d.filter(x=>x===f).reduce((a,b)=>a+b,0);
  const counts=d=>{const c={};d.forEach(x=>c[x]=(c[x]||0)+1);return Object.values(c);};
  const hasCount=(d,n)=>counts(d).some(c=>c>=n);
  let dice,held,rolls,myCard,aiCard,round;
  function init(){ myCard=Array(13).fill(null); aiCard=Array(13).fill(null);
    round=1; newTurn(); }
  function newTurn(){ dice=[0,0,0,0,0]; held=[false,false,false,false,false]; rolls=0; draw(); }
  function total(card){ const upper=card.slice(0,6).reduce((a,v)=>a+(v||0),0);
    return card.reduce((a,v)=>a+(v||0),0)+(upper>=63?35:0); }
  function draw(){ reset();
    msg('🎲 نرد الحظ ضد الكمبيوتر: ارمِ ٥ نردات حتى ٣ مرات، ثبّت ما يعجبك بالضغط عليه، ثم اختر خانة في جدولك. القسم العلوي ٦٣+ يمنح مكافأة ٣٥.');
    const dr=row();
    dice.forEach((d,i)=>{ const b=h('button','z3die'+(held[i]?' held':''),d?'⚀⚁⚂⚃⚄⚅'[d-1]:'؟',dr);
      b.onclick=()=>{ if(rolls>0&&rolls<3){held[i]=!held[i];draw();} }; });
    const r=row();
    if(rolls<3)btn('🎲 ارمِ ('+(3-rolls)+' متبقية)',roll,r);
    const tbl=h('table','z3tbl');
    const head=h('tr',null,null,tbl);
    ['الخانة','أنت','الكمبيوتر'].forEach(t=>h('th',null,t,head));
    CATS.forEach(([name,fn],i)=>{ const tr=h('tr',null,null,tbl);
      h('td',null,name,tr);
      const mine=h('td',null,null,tr);
      if(myCard[i]!==null)mine.textContent=myCard[i];
      else if(rolls>0){ const b=h('button',null,''+fn(dice),mine);
        b.onclick=()=>scoreCat(i); }
      else mine.textContent='—';
      h('td',null,aiCard[i]!==null?''+aiCard[i]:'—',tr); });
    const tr=h('tr',null,null,tbl);
    h('td',null,'المجموع (مع المكافأة)',tr);
    h('td',null,''+total(myCard),tr); h('td',null,''+total(aiCard),tr);
    SC('الجولة '+round+'/13 | مجموعك: '+total(myCard)+' | الكمبيوتر: '+total(aiCard)); }
  function roll(){ dice=dice.map((d,i)=>held[i]?d:1+rnd(6)); rolls++; draw(); }
  function scoreCat(i){ myCard[i]=CATS[i][1](dice);
    aiPlay();
    if(round>=13){ draw();
      const mine=total(myCard),theirs=total(aiCard);
      SC(mine>theirs?'🏆 فزت! '+mine+' مقابل '+theirs:mine<theirs?'فاز الكمبيوتر '+theirs+' مقابل '+mine:'تعادل '+mine+'-'+theirs);
      const r=row(); btn('العب من جديد',init,r); return; }
    round++; newTurn(); }
  function aiPlay(){ let d=[0,0,0,0,0].map(()=>1+rnd(6));
    for(let rollN=0;rollN<2;rollN++){ const c={}; d.forEach(x=>c[x]=(c[x]||0)+1);
      const keepFace=Object.entries(c).sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0][0];
      d=d.map(x=>x==keepFace?x:1+rnd(6)); }
    let best=-1,bestVal=-1;
    CATS.forEach(([name,fn],i)=>{ if(aiCard[i]===null){ const v=fn(d);
      if(v>bestVal){bestVal=v;best=i;} } });
    if(best>=0)aiCard[best]=bestVal; }
  init();
}

function bingoGame(){
  let myCard,aiCard,called,marked,speed=1400,over,timerId;
  function makeCard(){ const cols=[];
    for(let c=0;c<5;c++){ const pool=[]; for(let n=c*15+1;n<=c*15+15;n++)pool.push(n);
      cols.push(shuffle(pool).slice(0,5)); }
    const card=[]; for(let r=0;r<5;r++){ const rowArr=[];
      for(let c=0;c<5;c++)rowArr.push(cols[c][r]); card.push(rowArr); }
    card[2][2]=0; return card; }
  function init(){ myCard=makeCard(); aiCard=makeCard(); called=[]; marked=new Set(['2,2']);
    over=false; draw(); }
  function lines(card,markedSet){ const res=[];
    for(let r=0;r<5;r++)res.push(card[r].map((n,c)=>r+','+c));
    for(let c=0;c<5;c++)res.push(card.map((rowArr,r)=>r+','+c));
    res.push([0,1,2,3,4].map(i=>i+','+i)); res.push([0,1,2,3,4].map(i=>i+','+(4-i)));
    return res.some(line=>line.every(k=>markedSet.has(k))); }
  function aiMarked(){ const s=new Set(['2,2']);
    aiCard.forEach((rowArr,r)=>rowArr.forEach((n,c)=>{ if(called.includes(n))s.add(r+','+c); }));
    return s; }
  function draw(){ reset();
    msg('🔢 بينجو ضد الكمبيوتر: تُسحب الأرقام تلقائيًا، اضغط الرقم في بطاقتك عندما يُنادى. أول من يكمل صفًا أو عمودًا أو قطرًا يفوز! النجمة ⭐ في المنتصف مجانية.');
    const bd=h('div','z3board'); bd.style.gridTemplateColumns='repeat(5,58px)'; bd.style.direction='ltr';
    'BINGO'.split('').forEach(ch=>{ const d=h('div','z3tile',ch,bd);
      d.style.cssText='background:#7c3aed;color:#fff;width:58px;height:40px'; });
    myCard.forEach((rowArr,r)=>rowArr.forEach((n,c)=>{ const k=r+','+c;
      const b=h('button','z3tile',n===0?'⭐':''+n,bd);
      b.style.cssText='width:58px;height:58px;font-size:21px;color:#fff;background:'+
        (marked.has(k)?'#16a34a':called.includes(n)?'#ca8a04':'#262c5c');
      b.onclick=()=>{ if(over||marked.has(k))return;
        if(called.includes(n)){ marked.add(k); draw(); checkWin(); }
        else SC('الرقم '+n+' لم يُنادَ بعد!'); }; }));
    msg('الأرقام المناداة ('+called.length+'): '+(called.slice(-12).join('، ')||'—'));
    const aiBest=Math.max(...[0,1,2,3,4].map(r=>aiCard[r].filter(n=>called.includes(n)||n===0).length));
    const r2=row();
    if(!over)btn(timerId?'⏸️ إيقاف السحب':'▶ ابدأ السحب',toggle,r2);
    [['بطيء',2200],['متوسط',1400],['سريع',800]].forEach(([t,s])=>btn(t,()=>{speed=s;
      if(timerId){clearInterval(timerId);timerId=every(callNext,speed);} draw();},r2,speed===s?'':'alt'));
    btn('بطاقة جديدة',()=>{stop();init();},r2,'alt');
    SC('أقرب صف للكمبيوتر: '+aiBest+'/5 — '+(over?over:'علّم أرقامك بسرعة!')); }
  function stop(){ if(timerId){clearInterval(timerId);timerId=null;} }
  function toggle(){ if(timerId){stop();draw();} else{ timerId=every(callNext,speed); callNext(); } }
  function callNext(){ if(over){stop();return;}
    const pool=[]; for(let n=1;n<=75;n++)if(!called.includes(n))pool.push(n);
    if(!pool.length){stop();return;}
    called.push(choice(pool)); draw();
    if(lines(aiCard,aiMarked())){ over='الكمبيوتر أكمل بينجو أولًا! 🤖'; stop(); draw(); } }
  function checkWin(){ if(lines(myCard,marked)){ over='🎉 بينجو! فزت بعد '+called.length+' رقمًا'; stop(); draw(); } }
  init();
}

function simonGame(){
  const PADS=[['#ef4444',262],['#22c55e',330],['#eab308',392],['#3b82f6',523]];
  let seq,playerIdx,level,playing,accepting;
  let audioCtx=null;
  function beep(freq){ try{ audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
      const o=audioCtx.createOscillator(),g=audioCtx.createGain();
      o.frequency.value=freq; o.type='sine'; g.gain.value=0.15;
      o.connect(g); g.connect(audioCtx.destination); o.start();
      g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+0.35);
      o.stop(audioCtx.currentTime+0.36); }catch(e){} }
  function init(){ seq=[]; level=0; nextLevel(); }
  function pads(){ const bd=h('div','z3board'); bd.style.gridTemplateColumns='repeat(2,130px)'; bd.style.direction='ltr';
    return PADS.map(([color],i)=>{ const b=h('button','z3sq','',bd);
      b.style.cssText='width:130px;height:130px;border-radius:24px;background:'+color+';opacity:.55';
      b.onclick=()=>tap(i,b); return b; }); }
  let padEls;
  function draw(){ reset();
    msg('🎵 تسلسل الألوان: شاهد الألوان تضيء بالترتيب ثم كررها بنفس الترتيب. كل مستوى يضيف خطوة!');
    padEls=pads();
    const r=row(); btn('من جديد',init,r,'alt');
    SC('المستوى: '+level+' | طول التسلسل: '+seq.length+(accepting?' — دورك! كرر التسلسل':' — شاهد...')); }
  function flash(i,cb){ const b=padEls[i]; if(!b)return cb&&cb();
    b.style.opacity='1'; beep(PADS[i][1]);
    later(()=>{ b.style.opacity='.55'; if(cb)later(cb,140); },380); }
  function playSeq(){ accepting=false; draw();
    let i=0; const step=()=>{ if(i>=seq.length){ accepting=true; playerIdx=0; draw(); return; }
      flash(seq[i],()=>{i++;step();}); };
    later(step,600); }
  function nextLevel(){ level++; seq.push(rnd(4)); playSeq(); }
  function tap(i,b){ if(!accepting)return; flash(i);
    if(i!==seq[playerIdx]){ accepting=false;
      SC('❌ خطأ! وصلت للمستوى '+level+' — التسلسل كان '+seq.length+' خطوة');
      const r=row(); btn('العب من جديد',init,r); return; }
    playerIdx++;
    if(playerIdx>=seq.length){ accepting=false;
      SC('✅ أحسنت! المستوى التالي...');
      later(nextLevel,900); } }
  init();
}

function guessNumberGame(){
  let level=1,target,attempts,maxAttempts,score=0,history;
  const LEVELS=[{max:20,tries:6},{max:100,tries:8},{max:500,tries:10},{max:1000,tries:12}];
  function init(){ const cfg=LEVELS[level-1];
    target=1+rnd(cfg.max); attempts=0; maxAttempts=cfg.tries; history=[]; draw(); }
  function draw(){ reset(); const cfg=LEVELS[level-1];
    const ctl=row(); msg('المستوى:',ctl);
    LEVELS.forEach((l,i)=>btn((i+1)+' (١-'+l.max+')',()=>{level=i+1;init();},ctl,level===i+1?'':'alt'));
    msg('🔢 خمّن الرقم: اخترت رقمًا بين ١ و'+cfg.max+'. عندك '+maxAttempts+' محاولة، وسأخبرك إن كان تخمينك أكبر أو أصغر وقريبًا أم بعيدًا.');
    const r=row();
    const inp=h('input','z3input',null,r); inp.type='number'; inp.placeholder='تخمينك';
    inp.onkeydown=e=>{if(e.key==='Enter')guess(+inp.value);};
    btn('خمّن ▶',()=>guess(+inp.value),r);
    btn('من جديد',init,r,'alt');
    if(history.length)msg('محاولاتك: '+history.join(' | '));
    SC('المحاولات المتبقية: '+(maxAttempts-attempts)+' | نقاطك: '+score);
    inp.focus(); }
  function guess(n){ const cfg=LEVELS[level-1];
    if(!n||n<1||n>cfg.max){ SC('اكتب رقمًا بين ١ و'+cfg.max); return; }
    attempts++;
    if(n===target){ const pts=(maxAttempts-attempts+1)*10*level; score+=pts;
      draw(); SC('🎉 صحيح! الرقم '+target+' في '+attempts+' محاولة — ربحت '+pts+' نقطة، مجموعك '+score);
      const r=row(); if(level<4)btn('المستوى التالي ▶',()=>{level++;init();},r);
      btn('رقم جديد',init,r); return; }
    const diff=Math.abs(n-target);
    const heat=diff<=cfg.max*0.02?'🔥 حار جدًا!':diff<=cfg.max*0.08?'♨️ قريب':diff<=cfg.max*0.2?'🌤️ متوسط':'❄️ بعيد';
    history.push(n+(n<target?' ⬆️ أكبر':' ⬇️ أصغر'));
    if(attempts>=maxAttempts){ draw();
      SC('انتهت المحاولات! الرقم كان '+target);
      const r=row(); btn('حاول من جديد',init,r); return; }
    draw();
    SC((n<target?'⬆️ الرقم أكبر من '+n:'⬇️ الرقم أصغر من '+n)+' — '+heat+' | متبقي '+(maxAttempts-attempts)+' محاولة'); }
  init();
}

/* ================= QUIZ ENGINE ================= */
function quizEngine(title,pool,generator){
  let diff=2,questions,idx,score,streak,correct,timeLeft,timerId,answered;
  const DIFFS={1:{name:'سهل',time:25,mult:1,maxLvl:1},2:{name:'متوسط',time:20,mult:2,maxLvl:2},3:{name:'صعب',time:15,mult:3,maxLvl:3}};
  function start(){ reset();
    msg(title+' — اختر مستوى الصعوبة. كل سؤال له مؤقّت، والإجابة السريعة تمنح نقاطًا إضافية، وبعد كل سؤال شرح قصير.');
    const r=row();
    [1,2,3].forEach(d=>btn(DIFFS[d].name+' ('+DIFFS[d].time+' ثانية/سؤال)',()=>{diff=d;begin();},r,diff===d?'':'alt'));
    const total=generator?'أسئلة لا نهائية مولّدة':pool.length+' سؤالًا في الحزمة';
    SC(title+' | '+total+' | ١٥ سؤالًا في الجولة'); }
  function begin(){ const cfg=DIFFS[diff];
    if(generator)questions=Array.from({length:15},()=>generator(diff));
    else{ let filtered=pool.filter(q=>q.lvl<=cfg.maxLvl);
      if(filtered.length<15)filtered=pool.slice();
      questions=shuffle(filtered.slice()).slice(0,15); }
    idx=0; score=0; streak=0; correct=0; ask(); }
  function ask(){ reset(); answered=false; const q=questions[idx],cfg=DIFFS[diff];
    timeLeft=cfg.time;
    msg('السؤال '+(idx+1)+' من '+questions.length+' | الصعوبة: '+cfg.name);
    const prog=h('div','z3prog'); const fill=h('i',null,null,prog);
    fill.style.width=((idx)/questions.length*100)+'%';
    const tbar=h('div','z3prog'); const tfill=h('i',null,null,tbar);
    tfill.style.background='#38bdf8'; tfill.style.width='100%';
    const qEl=h('h3',null,q.q); qEl.style.cssText='font-size:23px;line-height:1.6;max-width:640px;margin:14px auto';
    const options=shuffle([q.a,...q.w].map(t=>({t,ok:t===q.a})));
    const optEls=options.map(o=>{ const b=h('button','z3opt',o.t);
      b.onclick=()=>answer(o,b,optEls); return b; });
    SC('النقاط: '+score+' | صحيحة: '+correct+' | سلسلة: '+'🔥'.repeat(Math.min(streak,5))+' | الوقت: '+timeLeft);
    clearInterval(timerId);
    timerId=every(()=>{ if(answered)return; timeLeft-=0.25;
      tfill.style.width=Math.max(0,timeLeft/cfg.time*100)+'%';
      SC('النقاط: '+score+' | صحيحة: '+correct+' | الوقت المتبقي: '+Math.ceil(timeLeft)+' ثانية');
      if(timeLeft<=0)answer(null,null,optEls); },250); }
  function answer(o,el,optEls){ if(answered)return; answered=true; clearInterval(timerId);
    const q=questions[idx],cfg=DIFFS[diff];
    optEls.forEach((b,i)=>{ b.disabled=true;
      if(b.textContent===q.a)b.classList.add('ok');
      else if(el===b)b.classList.add('bad'); });
    let text;
    if(o&&o.ok){ streak++; correct++;
      const pts=(100+Math.ceil(timeLeft)*5)*cfg.mult+(streak>=3?50:0);
      score+=pts; text='✅ إجابة صحيحة! +'+pts+' نقطة'+(streak>=3?' (مكافأة سلسلة 🔥)':''); }
    else{ streak=0; text=o?'❌ إجابة خاطئة. الصحيحة: '+q.a:'⏰ انتهى الوقت! الصحيحة: '+q.a; }
    msg(text); if(q.exp)msg('💡 '+q.exp);
    SC('النقاط: '+score+' | صحيحة: '+correct+'/'+(idx+1));
    const r=row();
    btn(idx<questions.length-1?'السؤال التالي ▶':'النتيجة النهائية 🏁',()=>{
      idx++; if(idx<questions.length)ask(); else finish(); },r); }
  function finish(){ reset();
    const pct=Math.round(correct/questions.length*100);
    const grade=pct>=90?'🏆 ممتاز! أنت خبير':pct>=70?'🎉 جيد جدًا':pct>=50?'👍 جيد، واصل التدريب':'💪 حاول مرة أخرى وستتحسن';
    msg(title); msg(grade);
    msg('أجبت عن '+correct+' من '+questions.length+' سؤالًا بشكل صحيح ('+pct+'٪)');
    SC('نتيجتك النهائية: '+score+' نقطة');
    const r=row(); btn('العب من جديد',start,r); }
  start();
}
const Q=(q,a,w1,w2,w3,exp,lvl)=>({q,a,w:[w1,w2,w3],exp,lvl:lvl||1});

/* ---- quiz data: general / geography / science / football ---- */
const QUIZ_GENERAL=[
Q('كم عدد أيام السنة الكبيسة؟','٣٦٦ يومًا','٣٦٥ يومًا','٣٦٤ يومًا','٣٦٠ يومًا','السنة الكبيسة تأتي كل ٤ سنوات تقريبًا ويُضاف يوم لشهر فبراير.',1),
Q('ما أسرع حيوان بري في العالم؟','الفهد','الأسد','الحصان','الغزال','الفهد يصل لسرعة نحو ١٠٠ كم/ساعة في مسافات قصيرة.',1),
Q('كم عدد ألوان قوس قزح؟','٧ ألوان','٥ ألوان','٦ ألوان','٨ ألوان','أحمر وبرتقالي وأصفر وأخضر وأزرق ونيلي وبنفسجي.',1),
Q('ما أكبر كوكب في المجموعة الشمسية؟','المشتري','زحل','الأرض','المريخ','المشتري أكبر من الأرض بأكثر من ١١ مرة في القطر.',1),
Q('كم دقيقة في الساعة ونصف؟','٩٠ دقيقة','٨٠ دقيقة','١٠٠ دقيقة','٧٥ دقيقة','٦٠ + ٣٠ = ٩٠ دقيقة.',1),
Q('ما اللغة الأكثر تحدثًا في العالم من حيث عدد الناطقين الأصليين؟','الصينية (الماندرين)','الإنجليزية','الإسبانية','الهندية','الماندرين يتحدثها أكثر من ٩٠٠ مليون شخص كلغة أم.',2),
Q('كم عدد قارات العالم؟','٧ قارات','٥ قارات','٦ قارات','٨ قارات','آسيا وأفريقيا وأوروبا وأمريكا الشمالية والجنوبية وأوقيانوسيا والقارة القطبية.',1),
Q('ما أطول نهر في العالم؟','النيل','الأمازون','اليانغتسي','الميسيسيبي','النيل طوله نحو ٦٦٥٠ كم، والأمازون أكبر من حيث كمية المياه.',2),
Q('كم عدد لاعبي فريق كرة القدم داخل الملعب؟','١١ لاعبًا','١٠ لاعبين','١٢ لاعبًا','٩ لاعبين','١٠ لاعبين وحارس مرمى.',1),
Q('ما المعدن السائل في درجة حرارة الغرفة؟','الزئبق','الحديد','النحاس','الألومنيوم','الزئبق معدن سائل ويُستخدم في بعض الموازين.',2),
Q('كم عدد أسنان الإنسان البالغ عادة؟','٣٢ سنًا','٢٨ سنًا','٣٠ سنًا','٣٦ سنًا','تشمل ضروس العقل الأربعة.',2),
Q('ما أقرب نجم إلى الأرض؟','الشمس','نجم الشمال','سيريوس','القمر','الشمس نجم وتبعد نحو ١٥٠ مليون كم.',1),
Q('في أي سنة هبط الإنسان على القمر أول مرة؟','١٩٦٩','١٩٥٩','١٩٧٥','١٩٨١','مهمة أبولو ١١ في يوليو ١٩٦٩.',2),
Q('ما أكبر محيطات العالم؟','المحيط الهادئ','المحيط الأطلسي','المحيط الهندي','المحيط المتجمد','الهادئ يغطي نحو ثلث سطح الأرض.',1),
Q('كم عدد حروف اللغة العربية؟','٢٨ حرفًا','٢٦ حرفًا','٢٩ حرفًا','٣٠ حرفًا','من الألف إلى الياء ٢٨ حرفًا.',1),
Q('ما الحيوان الذي يُلقب بسفينة الصحراء؟','الجمل','الحصان','الحمار','الفيل','الجمل يتحمل العطش والحرارة في الصحراء.',1),
Q('كم وجهًا للمكعب؟','٦ أوجه','٤ أوجه','٨ أوجه','١٢ وجهًا','للمكعب ٦ أوجه و١٢ حرفًا و٨ رؤوس.',1),
Q('ما أثقل عضو في جسم الإنسان؟','الجلد','الكبد','القلب','الدماغ','الجلد أكبر وأثقل أعضاء الجسم.',3),
Q('كم عدد عظام جسم الإنسان البالغ تقريبًا؟','٢٠٦ عظام','١٥٠ عظمة','٢٥٠ عظمة','٣٠٠ عظمة','يولد الإنسان بنحو ٣٠٠ عظمة تلتحم مع النمو.',2),
Q('ما أول عنصر في الجدول الدوري؟','الهيدروجين','الأكسجين','الهيليوم','الكربون','الهيدروجين عدده الذري ١ وهو أخف العناصر.',2),
Q('كم ثانية في اليوم الواحد؟','٨٦٤٠٠ ثانية','٣٦٠٠ ثانية','٤٣٢٠٠ ثانية','١٠٠٠٠٠ ثانية','٢٤ × ٦٠ × ٦٠ = ٨٦٤٠٠.',3),
Q('ما الدولة صاحبة أكبر عدد سكان حاليًا؟','الهند','الصين','أمريكا','إندونيسيا','تجاوزت الهند الصين في عدد السكان عام ٢٠٢٣.',2)];
const QUIZ_GEO=[
Q('ما أكبر دولة في العالم مساحة؟','روسيا','كندا','الصين','أمريكا','روسيا تمتد عبر أوروبا وآسيا.',1),
Q('في أي قارة تقع مصر؟','أفريقيا','آسيا','أوروبا','أمريكا الجنوبية','مصر في شمال شرق أفريقيا وسيناء في آسيا.',1),
Q('ما أطول سلسلة جبال في العالم؟','الأنديز','الهيمالايا','الألب','الأطلس','الأنديز في أمريكا الجنوبية طولها نحو ٧٠٠٠ كم.',2),
Q('ما أكبر صحراء حارة في العالم؟','الصحراء الكبرى','صحراء الربع الخالي','صحراء غوبي','صحراء كالاهاري','الصحراء الكبرى في شمال أفريقيا.',1),
Q('أي دولة تُلقب بأرض الشمس المشرقة؟','اليابان','الصين','كوريا','تايلاند','اسم اليابان يعني منبع الشمس.',1),
Q('ما أصغر دولة في العالم؟','الفاتيكان','موناكو','مالطا','سان مارينو','مساحتها أقل من نصف كيلومتر مربع.',2),
Q('في أي دولة يقع برج إيفل؟','فرنسا','إيطاليا','بلجيكا','إسبانيا','في باريس عاصمة فرنسا.',1),
Q('ما البحر الذي يفصل بين أفريقيا وأوروبا؟','البحر المتوسط','البحر الأحمر','بحر العرب','بحر قزوين','المتوسط يصل بين القارتين عبر مضيق جبل طارق.',1),
Q('أي نهر يمر بمدينة بغداد؟','دجلة','الفرات','النيل','الأردن','بغداد على ضفاف نهر دجلة.',2),
Q('ما أكبر جزيرة في العالم؟','جرينلاند','مدغشقر','بورنيو','سومطرة','جرينلاند تابعة للدنمارك.',2),
Q('في أي قارة تقع البرازيل؟','أمريكا الجنوبية','أمريكا الشمالية','أفريقيا','أوقيانوسيا','البرازيل أكبر دول أمريكا الجنوبية.',1),
Q('ما أعلى قمة جبلية في العالم؟','إفرست','كي٢','كليمنجارو','مون بلان','إفرست في الهيمالايا ارتفاعه ٨٨٤٩ مترًا.',1),
Q('أي دولة فيها أكبر عدد من الجزر؟','السويد','إندونيسيا','الفلبين','اليابان','للسويد أكثر من ٢٠٠ ألف جزيرة صغيرة.',3),
Q('ما المضيق الذي يفصل المغرب عن إسبانيا؟','جبل طارق','باب المندب','هرمز','البوسفور','عرضه نحو ١٤ كم فقط.',2),
Q('في أي دولة تقع مدينة البتراء؟','الأردن','سوريا','لبنان','العراق','البتراء مدينة نبطية أثرية في جنوب الأردن.',2),
Q('ما أعمق نقطة في محيطات العالم؟','خندق ماريانا','خندق بورتوريكو','بحر اليابان','خليج المكسيك','عمقه نحو ١١ كيلومترًا في المحيط الهادئ.',3),
Q('أي دولة تُعرف ببلاد الرافدين تاريخيًا؟','العراق','سوريا','تركيا','إيران','لمرور نهري دجلة والفرات بها.',2),
Q('ما أكبر بحيرة عذبة في العالم بالمساحة؟','بحيرة سوبيريور','بحيرة فيكتوريا','بحر قزوين','بحيرة بايكال','سوبيريور في أمريكا الشمالية، وبايكال أعمقها.',3),
Q('في أي دولة يقع سور الصين العظيم؟','الصين','منغوليا','اليابان','كوريا','طوله أكثر من ٢١ ألف كم مع فروعه.',1),
Q('ما الدولة العربية الأكبر مساحة؟','الجزائر','السعودية','ليبيا','السودان','الجزائر أكبر دولة أفريقية وعربية مساحة.',2),
Q('أي مدينة تُلقب بمدينة الضباب؟','لندن','باريس','نيويورك','طوكيو','لندن مشهورة بضبابها تاريخيًا.',1),
Q('ما النهر الذي يصب في البحر الميت؟','نهر الأردن','نهر الليطاني','نهر العاصي','نهر اليرموك','الأردن يغذي البحر الميت وهو أخفض نقطة على اليابسة.',3)];
const QUIZ_SCIENCE=[
Q('ما الرمز الكيميائي للماء؟','H₂O','CO₂','O₂','H₂','جزيء الماء ذرتا هيدروجين وذرة أكسجين.',1),
Q('ما الكوكب الأحمر؟','المريخ','الزهرة','عطارد','المشتري','لونه الأحمر بسبب أكسيد الحديد على سطحه.',1),
Q('كم سرعة الضوء تقريبًا؟','٣٠٠ ألف كم/ثانية','٣٠٠ كم/ثانية','٣ آلاف كم/ثانية','مليون كم/ثانية','أسرع شيء معروف في الكون.',2),
Q('ما الغاز الذي تتنفسه النباتات لصنع غذائها؟','ثاني أكسيد الكربون','الأكسجين','النيتروجين','الهيدروجين','في عملية البناء الضوئي وتطلق الأكسجين.',1),
Q('ما وحدة قياس القوة؟','نيوتن','جول','واط','أمبير','سميت باسم العالم إسحاق نيوتن.',2),
Q('كم عدد الكروموسومات في خلية الإنسان عادة؟','٤٦','٢٣','٤٤','٤٨','٢٣ زوجًا من الكروموسومات.',2),
Q('ما أقرب كوكب إلى الشمس؟','عطارد','الزهرة','الأرض','المريخ','عطارد يدور حول الشمس في ٨٨ يومًا.',1),
Q('ما المادة التي تعطي النبات لونه الأخضر؟','الكلوروفيل','الهيموجلوبين','الميلانين','الكاروتين','الكلوروفيل يمتص ضوء الشمس للبناء الضوئي.',1),
Q('عند أي درجة يغلي الماء عند سطح البحر؟','١٠٠° مئوية','٩٠° مئوية','١٢٠° مئوية','٨٠° مئوية','ويتجمّد عند صفر درجة مئوية.',1),
Q('ما أكبر عضو داخلي في جسم الإنسان؟','الكبد','القلب','الرئة','المعدة','الكبد ينقي الدم ويخزن الطاقة.',2),
Q('من وضع قوانين الحركة والجاذبية؟','نيوتن','أينشتاين','غاليليو','داروين','إسحاق نيوتن في القرن السابع عشر.',1),
Q('ما الغاز الأكثر في هواء الأرض؟','النيتروجين','الأكسجين','ثاني أكسيد الكربون','الأرجون','النيتروجين نحو ٧٨٪ والأكسجين ٢١٪.',2),
Q('كم عدد أرجل العنكبوت؟','٨ أرجل','٦ أرجل','١٠ أرجل','٤ أرجل','الحشرات لها ٦ أرجل والعناكب ٨.',1),
Q('ما الطاقة التي تأتي من باطن الأرض؟','الطاقة الحرارية الجوفية','الطاقة الشمسية','طاقة الرياح','الطاقة النووية','تُستخدم في توليد الكهرباء والتدفئة.',2),
Q('ما اسم القوة التي تجذب الأجسام نحو الأرض؟','الجاذبية','الاحتكاك','المغناطيسية','القصور','الجاذبية تجعل الأشياء تسقط لأسفل.',1),
Q('أي فيتامين ينتجه الجسم بمساعدة الشمس؟','فيتامين د','فيتامين ج','فيتامين أ','فيتامين ب١٢','يساعد على صحة العظام والمناعة.',2),
Q('ما أصغر وحدة في المادة تحتفظ بخصائص العنصر؟','الذرة','الخلية','الجزيء','الإلكترون','الذرة تتكون من نواة وإلكترونات.',2),
Q('كم يستغرق ضوء الشمس ليصل الأرض تقريبًا؟','٨ دقائق','ثانية واحدة','ساعة','يوم','المسافة نحو ١٥٠ مليون كم.',3),
Q('ما الحيوان الذي يبيض وهو من الثدييات؟','خلد الماء','الخفاش','الحوت','الكنغر','خلد الماء يبيض ويرضع صغاره.',3),
Q('ما درجة حرارة جسم الإنسان الطبيعية تقريبًا؟','٣٧° مئوية','٣٥° مئوية','٣٩° مئوية','٤٠° مئوية','حول ٣٦.٥ إلى ٣٧.٥ درجة.',1),
Q('أي كوكب له حلقات واضحة حوله؟','زحل','المريخ','عطارد','الزهرة','حلقات زحل من جليد وصخور.',1),
Q('ما اسم العملية التي يتحول فيها السائل إلى غاز؟','التبخر','التكثف','التجمد','الانصهار','عكسها التكثف عندما يتحول الغاز لسائل.',1)];
const QUIZ_FOOTBALL=[
Q('كل كم سنة تُقام كأس العالم لكرة القدم؟','٤ سنوات','سنتين','٣ سنوات','٥ سنوات','آخر نسخ: ٢٠٢٢ قطر و٢٠٢٦ في أمريكا وكندا والمكسيك.',1),
Q('أي منتخب فاز بكأس العالم أكثر مرة؟','البرازيل','ألمانيا','الأرجنتين','إيطاليا','البرازيل ٥ مرات.',1),
Q('كم مدة مباراة كرة القدم الأساسية؟','٩٠ دقيقة','٨٠ دقيقة','١٠٠ دقيقة','٦٠ دقيقة','شوطان كل منهما ٤٥ دقيقة.',1),
Q('أين أُقيمت كأس العالم ٢٠٢٢؟','قطر','روسيا','البرازيل','أمريكا','فازت بها الأرجنتين بقيادة ميسي.',1),
Q('من اللاعب المصري المشهور بلقب الملك المصري؟','محمد صلاح','محمد النني','تريزيجيه','عمر مرموش','صلاح نجم ليفربول ومنتخب مصر.',1),
Q('كم لاعبًا في فريق كرة القدم داخل الملعب؟','١١','١٠','١٢','٩','بينهم حارس المرمى.',1),
Q('أي نادٍ فاز بدوري أبطال أوروبا أكثر مرة؟','ريال مدريد','برشلونة','ليفربول','بايرن ميونخ','ريال مدريد صاحب الرقم القياسي.',2),
Q('ما المسافة بين نقطة الجزاء والمرمى؟','١١ مترًا','٩ أمتار','١٣ مترًا','٧ أمتار','لذلك تسمى ضربة الـ١١ مترًا.',2),
Q('ماذا يعني تسجيل هاتريك؟','٣ أهداف في مباراة','هدفان','٤ أهداف','هدف من منتصف الملعب','الهاتريك ثلاثة أهداف للاعب واحد.',1),
Q('أي منتخب عربي وصل لنصف نهائي كأس العالم ٢٠٢٢؟','المغرب','تونس','السعودية','مصر','المغرب أول منتخب أفريقي وعربي يصل لنصف النهائي.',1),
Q('من فاز بكأس العالم ٢٠١٨؟','فرنسا','كرواتيا','بلجيكا','إنجلترا','فازت فرنسا على كرواتيا ٤-٢.',2),
Q('ما لون البطاقة التي تعني الطرد؟','الحمراء','الصفراء','الزرقاء','الخضراء','الصفراء إنذار والحمراء طرد.',1),
Q('أي دولة استضافت أول كأس عالم ١٩٣٠؟','أوروغواي','البرازيل','إيطاليا','فرنسا','وفازت بها أوروغواي نفسها.',3),
Q('كم مرة فاز منتخب مصر بكأس أمم أفريقيا؟','٧ مرات','٥ مرات','٣ مرات','٩ مرات','مصر الأكثر تتويجًا بأمم أفريقيا.',2),
Q('من الأسطورة البرازيلية الملقب بالملك؟','بيليه','رونالدو','رونالدينيو','نيمار','بيليه فاز بكأس العالم ٣ مرات.',2),
Q('في أي مدينة يقع ملعب كامب نو؟','برشلونة','مدريد','لندن','ميلانو','ملعب نادي برشلونة الإسباني.',2),
Q('ماذا يحدث عند التعادل في مباريات خروج المغلوب غالبًا؟','وقت إضافي ثم ركلات ترجيح','إعادة المباراة','فوز صاحب الأرض','قرعة','٣٠ دقيقة إضافية ثم ركلات الترجيح.',2),
Q('من حارس المرمى الذي يرتدي قفازات عادة؟','حارس المرمى فقط يلمس الكرة بيده داخل منطقته','كل اللاعبين','المدافعون','الكابتن','لمس الكرة باليد ممنوع على غير الحارس داخل المنطقة.',1),
Q('أي منتخب يُلقب بالسامبا؟','البرازيل','الأرجنتين','المكسيك','إسبانيا','رقصة السامبا مشهورة في البرازيل.',1),
Q('كم عدد الأشواط في مباراة كرة القدم؟','شوطان','٣ أشواط','٤ أشواط','شوط واحد','بينهما استراحة ١٥ دقيقة.',1),
Q('من فاز بالكرة الذهبية أكثر مرة؟','ليونيل ميسي','كريستيانو رونالدو','ميشيل بلاتيني','يوهان كرويف','ميسي فاز بها ٨ مرات.',2),
Q('أين ستقام كأس العالم ٢٠٢٦؟','أمريكا وكندا والمكسيك','قطر','إسبانيا والبرتغال','السعودية','أول نسخة بـ٤٨ منتخبًا وثلاث دول مضيفة.',2)];

/* ---- quiz data: history / movies / riddles / quran ---- */
const QUIZ_HISTORY=[
Q('من بنى الهرم الأكبر في الجيزة؟','الملك خوفو','رمسيس الثاني','توت عنخ آمون','خفرع','الهرم الأكبر مقبرة الملك خوفو من الأسرة الرابعة.',2),
Q('في أي عام قامت ثورة ٢٣ يوليو في مصر؟','١٩٥٢','١٩١٩','١٩٧٣','١٩٤٨','أنهت الملكية وبدأت الجمهورية.',2),
Q('من أول رئيس لجمهورية مصر؟','محمد نجيب','جمال عبد الناصر','أنور السادات','حسني مبارك','محمد نجيب أول رئيس بعد إعلان الجمهورية ١٩٥٣.',3),
Q('متى كانت حرب أكتوبر؟','١٩٧٣','١٩٦٧','١٩٥٦','١٩٤٨','عبر الجيش المصري قناة السويس في ٦ أكتوبر ١٩٧٣.',1),
Q('من القائد الذي فتح الأندلس؟','طارق بن زياد','عمرو بن العاص','خالد بن الوليد','صلاح الدين','عبر مضيق جبل طارق عام ٧١١م.',2),
Q('من حرر القدس من الصليبيين عام ١١٨٧م؟','صلاح الدين الأيوبي','قطز','بيبرس','هارون الرشيد','بعد معركة حطين.',2),
Q('أي حضارة بنت مدينة البتراء؟','الأنباط','الرومان','الفراعنة','الفرس','البتراء عاصمة الأنباط في الأردن.',3),
Q('متى انتهت الحرب العالمية الثانية؟','١٩٤٥','١٩٣٩','١٩١٨','١٩٥٠','بدأت ١٩٣٩ وانتهت ١٩٤٥.',2),
Q('من أول من طار بطائرة ناجحة مع أخيه؟','الأخوان رايت','ليوناردو دافنشي','عباس بن فرناس','تشارلز لندبرغ','عام ١٩٠٣ في أمريكا، وابن فرناس حاول الطيران قبلهم بقرون.',2),
Q('ما أقدم جامعة في العالم ما زالت تعمل؟','جامعة القرويين بفاس','الأزهر','أكسفورد','بولونيا','أسستها فاطمة الفهرية عام ٨٥٩م في المغرب.',3),
Q('من مؤسس الدولة الأموية؟','معاوية بن أبي سفيان','عبد الملك بن مروان','عمر بن عبد العزيز','يزيد بن معاوية','اتخذ دمشق عاصمة.',3),
Q('في أي مدينة وُقعت معاهدة السلام المصرية الإسرائيلية ١٩٧٩؟','واشنطن (كامب ديفيد)','القاهرة','تل أبيب','جنيف','وقعها السادات وبيغن برعاية الرئيس كارتر.',3),
Q('من بنى مدينة بغداد؟','أبو جعفر المنصور','هارون الرشيد','المأمون','السفاح','أسسها عام ٧٦٢م عاصمة للعباسيين.',3),
Q('ما السفينة الشهيرة التي غرقت عام ١٩١٢؟','تايتانيك','لوسيتانيا','كوين ماري','بيسمارك','غرقت بعد اصطدامها بجبل جليدي.',1),
Q('من أول امرأة تفوز بجائزة نوبل؟','ماري كوري','روزاليند فرانكلين','أميليا إيرهارت','فلورنس نايتنجيل','فازت بنوبل الفيزياء ثم الكيمياء.',2),
Q('متى افتُتحت قناة السويس أول مرة؟','١٨٦٩','١٨٨٢','١٩٥٦','١٩١٤','في عهد الخديوي إسماعيل.',2),
Q('من القائد المغولي الذي أسس إمبراطورية واسعة؟','جنكيز خان','هولاكو','تيمورلنك','قوبلاي خان','وحّد قبائل المغول في القرن الثالث عشر.',2),
Q('أي إمبراطورية عاصمتها القسطنطينية؟','البيزنطية','الرومانية الغربية','الفارسية','العثمانية أولًا','ثم فتحها العثمانيون عام ١٤٥٣ وصارت إسطنبول.',3),
Q('من كتب مقدمة ابن خلدون؟','عبد الرحمن بن خلدون','ابن بطوطة','الجاحظ','ابن سينا','يُعد مؤسس علم الاجتماع.',2),
Q('في أي قرن عاش الشاعر المتنبي؟','القرن العاشر الميلادي','القرن السابع','القرن الثاني عشر','القرن الخامس عشر','توفي عام ٩٦٥م.',3),
Q('ما أول دولة منحت المرأة حق التصويت؟','نيوزيلندا','بريطانيا','أمريكا','فرنسا','عام ١٨٩٣.',3),
Q('من قائد معركة عين جالوت ضد المغول؟','الظاهر بيبرس وقطز','صلاح الدين','عمرو بن العاص','هارون الرشيد','انتصر المماليك بقيادة قطز وبيبرس عام ١٢٦٠م.',3)];
const QUIZ_MOVIES=[
Q('من بطل سلسلة أفلام هاري بوتر؟','هاري بوتر طالب في هوجوورتس','فرودو','لوك سكاي ووكر','إنديانا جونز','يدرس السحر في مدرسة هوجوورتس.',1),
Q('ما اسم الأسد الصغير في فيلم الأسد الملك؟','سيمبا','موفاسا','سكار','تيمون','سيمبا ابن الملك موفاسا.',1),
Q('من شخصية القرصان بطل أنمي ون بيس؟','مونكي دي لوفي','ناروتو','غوكو','إيتشيرو','لوفي يبحث عن كنز الون بيس.',1),
Q('من المحقق الصغير في الأنمي المشهور؟','كونان إيدوجاوا','كايتو كيد','هيجي','ران موري','اسمه الحقيقي شينيتشي كودو.',1),
Q('ما اسم السفينة في فيلم تايتانيك؟','تايتانيك','كوين إليزابيث','نوتيلوس','بيرل','غرقت في رحلتها الأولى عام ١٩١٢.',1),
Q('من الأميرة صاحبة قوى الثلج في فروزن؟','إلسا','آنا','رابونزل','موانا','إلسا ملكة أرينديل وأخت آنا.',1),
Q('من بطل فيلم الناظر؟','علاء ولي الدين','محمد هنيدي','أحمد حلمي','محمد سعد','لعب دور الناظر عاشور وصلاح.',2),
Q('من بطل فيلم صعيدي في الجامعة الأمريكية؟','محمد هنيدي','عادل إمام','أحمد السقا','كريم عبد العزيز','من أنجح أفلام الكوميديا المصرية في التسعينيات.',2),
Q('من الممثل الملقب بالزعيم؟','عادل إمام','فؤاد المهندس','سمير غانم','محمود عبد العزيز','من أشهر أعماله الإرهاب والكباب ومدرسة المشاغبين.',1),
Q('ما اسم الغول الأخضر في أفلام شريك؟','شريك','دونكي','فيونا','لورد فاركواد','يعيش في المستنقع مع الحمار دونكي.',1),
Q('من بطل سلسلة سبايدرمان واسمه الحقيقي؟','بيتر باركر','بروس واين','كلارك كينت','توني ستارك','طالب لدغته عنكبوت مشعة.',1),
Q('باتمان يحمي أي مدينة؟','جوثام','متروبوليس','نيويورك','لندن','وبروس واين هو باتمان.',1),
Q('من أخرج فيلم الأرض المصري الشهير؟','يوسف شاهين','صلاح أبو سيف','عاطف الطيب','حسين كمال','الفيلم مأخوذ عن رواية عبد الرحمن الشرقاوي.',3),
Q('ما اسم الفأر الشهير من ديزني؟','ميكي ماوس','جيري','ريمي','ستيوارت','ظهر أول مرة عام ١٩٢٨.',1),
Q('من بطل أنمي ناروتو وحلمه؟','ناروتو أوزوماكي يريد أن يصبح هوكاجي','ساسكي','كاكاشي','غارا','الهوكاجي قائد قرية كونوها.',2),
Q('في فيلم علاء الدين، ما الذي يخرج من المصباح؟','الجني','التنين','العفريت الأزرق الصغير','الكنز','الجني يمنح ثلاث أمنيات.',1),
Q('من بطلة فيلم موانا؟','موانا ابنة زعيم جزيرة','تي فيتي','هيهي','ماوي','تسافر عبر المحيط لإنقاذ جزيرتها.',2),
Q('من بطل فيلم عسل أسود؟','أحمد حلمي','محمد سعد','أحمد مكي','شيكو','يلعب دور مصري عائد من أمريكا.',2),
Q('ما اسم القط والفأر الشهيرين؟','توم وجيري','سيلفستر وتويتي','فيليكس وميكي','جارفيلد وأودي','من أشهر رسوم هانا-باربيرا.',1),
Q('من شخصية المحقق في مسلسلات شارلوك هولمز؟','شارلوك هولمز وصديقه واتسون','بوارو','كولومبو','مونك','من تأليف آرثر كونان دويل.',2),
Q('ما اسم المدرسة في هاري بوتر؟','هوجوورتس','نارنيا','كاميلوت','أكسفورد','مدرسة السحر والشعوذة.',1),
Q('من بطل فيلم اللمبي؟','محمد سعد','محمد هنيدي','أحمد حلمي','هاني رمزي','شخصية اللمبي من أشهر شخصيات الكوميديا المصرية.',2)];
const QUIZ_RIDDLES=[
Q('ما الشيء الذي له أسنان ولا يعض؟','المشط','المنشار','المقص','الفرشاة','أسنان المشط لا تعض أحدًا.',1),
Q('ما الشيء الذي يمشي بلا أرجل ويدخل الأذن؟','الصوت','الهواء','الماء','الضوء','الصوت ينتقل عبر الهواء إلى الأذن.',1),
Q('ما الشيء الذي كلما أخذت منه كبر؟','الحفرة','الكعكة','المال','الكتاب','كلما حفرت أكثر كبرت الحفرة.',1),
Q('له عين واحدة ولا يرى، ما هو؟','الإبرة','الكاميرا','التلسكوب','الزر','عين الإبرة هي ثقبها.',1),
Q('ما الشيء الذي يصعد ولا ينزل أبدًا؟','العمر','الدخان','الطائرة','المصعد','عمر الإنسان يزيد دائمًا.',1),
Q('ما البيت الذي ليس فيه أبواب ولا نوافذ؟','بيت الشعر','بيت النمل','الخيمة','الكهف','بيت الشعر سطر من القصيدة.',2),
Q('ما الشيء الذي أمامك دائمًا ولا تراه؟','المستقبل','أنفك','الهواء','الظل','المستقبل أمامنا لكن لا نراه.',2),
Q('له رقبة بلا رأس، ما هو؟','الزجاجة','القميص','الكرسي','المصباح','رقبة الزجاجة جزؤها الضيق العلوي.',1),
Q('ما الشيء الذي يقرصك ولا تراه؟','الجوع','النملة','البرد','الشوك','الجوع يقرص البطن دون أن يُرى.',2),
Q('ما الكلمة التي ينطقها الجميع خطأ دائمًا؟','كلمة «خطأ»','كلمة «صح»','كلمة «صعب»','كلمة «لسان»','لأننا ننطقها كما هي: خطأ.',2),
Q('ما الشيء الذي له أربع أرجل ولا يمشي؟','الكرسي','الكلب','الحصان','العنكبوت','أرجل الكرسي أو الطاولة لا تمشي.',1),
Q('أنا ابن الماء فإن تركوني فيه مت، فمن أنا؟','الثلج','السمك','الملح','البخار','الثلج يذوب في الماء.',2),
Q('ما الشيء الذي يملأ الغرفة ولا يشغل مكانًا؟','الضوء','الهواء','الصوت','الدخان','الضوء ينتشر في كل الغرفة.',2),
Q('له مفاتيح كثيرة ولا يفتح بابًا، ما هو؟','البيانو','الخزنة','الباب','السيارة','مفاتيح البيانو للنغمات.',1),
Q('ما الشيء الذي إذا لمسته صرخ؟','الجرس','الهاتف','الباب','الكتاب','الجرس يرن عند لمسه أو ضغطه.',2),
Q('يمشي ويقف وليس له أرجل، ما هو؟','الساعة','القطار','النهر','الظل','عقارب الساعة تمشي وتقف.',2),
Q('ما الشهر الذي فيه ٢٨ يومًا؟','كل الشهور','فبراير فقط','يناير','رمضان','كل الشهور فيها ٢٨ يومًا على الأقل.',2),
Q('ما الشيء الذي تراه في الليل ثلاث مرات وفي النهار مرة؟','حرف اللام','القمر','النجم','الحلم','الليل فيها ثلاث لامات والنهار لام واحدة.',3),
Q('عقرب لا يلدغ ولا يخافه الناس، ما هو؟','عقرب الساعة','عقرب البحر','العقرب الأسود','عقرب الصحراء','عقرب الساعة يشير للوقت.',1),
Q('ما الشيء الذي ينبض بلا قلب؟','الساعة','الطبل','الباب','المحرك','نبض الساعة صوت تكتكتها.',2),
Q('أخضر في الأرض وأسود في السوق وأحمر في البيت، ما هو؟','الشاي','البطيخ','الفلفل','العنب','أوراق الشاي خضراء ثم تجف سوداء ويحمرّ لونه عند الغلي.',3),
Q('ما الشيء الذي له وجهان ولا يرى بأي منهما؟','العملة المعدنية','المرآة','الكتاب','الباب','لعملة وجهان لكنها لا ترى.',2)];
const QUIZ_QURAN=[
Q('ما أطول سورة في القرآن الكريم؟','سورة البقرة','سورة آل عمران','سورة النساء','سورة المائدة','عدد آياتها ٢٨٦ آية.',1),
Q('ما أول سورة نزلت من القرآن؟','سورة العلق (أول آياتها)','سورة الفاتحة','سورة المدثر','سورة القلم','بدأ الوحي بـ«اقرأ باسم ربك الذي خلق».',1),
Q('كم عدد سور القرآن الكريم؟','١١٤ سورة','١١٠ سور','١٢٠ سورة','١٠٠ سورة','من الفاتحة إلى الناس.',1),
Q('كم عدد أجزاء القرآن الكريم؟','٣٠ جزءًا','٢٠ جزءًا','٤٠ جزءًا','٦٠ جزءًا','ويُقسم أيضًا إلى ٦٠ حزبًا.',1),
Q('ما السورة التي تُسمى قلب القرآن؟','سورة يس','سورة الكهف','سورة الرحمن','سورة الملك','ورد في الحديث تسميتها قلب القرآن.',2),
Q('ما أقصر سورة في القرآن؟','سورة الكوثر','سورة الإخلاص','سورة العصر','سورة النصر','ثلاث آيات فقط.',1),
Q('ما السورة التي لا تبدأ بالبسملة؟','سورة التوبة','سورة الأنفال','سورة يونس','سورة هود','سورة التوبة هي الوحيدة دون بسملة في أولها.',2),
Q('ما السورة التي ذُكرت فيها البسملة مرتين؟','سورة النمل','سورة هود','سورة يوسف','سورة مريم','في أولها وفي كتاب سليمان إلى بلقيس.',2),
Q('في أي سورة توجد آية الكرسي؟','سورة البقرة','سورة آل عمران','سورة النساء','سورة الأنعام','وهي الآية ٢٥٥ من سورة البقرة.',1),
Q('ما السورة التي تُقرأ يوم الجمعة ويُستحب قراءتها؟','سورة الكهف','سورة يس','سورة الملك','سورة الواقعة','ورد فضل قراءتها يوم الجمعة.',2),
Q('كم عدد آيات سورة الفاتحة؟','٧ آيات','٥ آيات','٦ آيات','٨ آيات','وتسمى السبع المثاني.',1),
Q('ما السورة التي تعدل ثلث القرآن؟','سورة الإخلاص','سورة الفلق','سورة الناس','سورة الكافرون','ورد في الحديث أنها تعدل ثلث القرآن.',1),
Q('ما أطول آية في القرآن الكريم؟','آية الدَّين في سورة البقرة','آية الكرسي','آية المواريث','آية الصيام','الآية ٢٨٢ من سورة البقرة.',3),
Q('سورة ذُكرت فيها قصة أصحاب الفيل، ما هي؟','سورة الفيل','سورة قريش','سورة الهمزة','سورة العاديات','تحكي محاولة أبرهة هدم الكعبة.',1),
Q('ما السورة الملقبة بعروس القرآن؟','سورة الرحمن','سورة يس','سورة مريم','سورة يوسف','لكثرة ما فيها من نعم وآلاء.',3),
Q('في أي سورة وردت قصة يوسف عليه السلام كاملة تقريبًا؟','سورة يوسف','سورة هود','سورة القصص','سورة الأنبياء','وسماها الله أحسن القصص.',1),
Q('ما أول سورة في ترتيب المصحف؟','سورة الفاتحة','سورة البقرة','سورة العلق','سورة الإخلاص','وتسمى أم الكتاب.',1),
Q('ما آخر سورة في ترتيب المصحف؟','سورة الناس','سورة الفلق','سورة الإخلاص','سورة المسد','من المعوذتين مع سورة الفلق.',1),
Q('سورة تُسمى المنجية ويُستحب قراءتها قبل النوم؟','سورة الملك','سورة السجدة','سورة الدخان','سورة الحشر','ورد أنها تشفع لصاحبها.',3),
Q('في أي شهر أُنزل القرآن الكريم؟','شهر رمضان','شهر شعبان','شهر محرم','شهر ذي الحجة','قال تعالى: شهر رمضان الذي أنزل فيه القرآن.',1),
Q('ما السورة التي افتُتحت بـ«طس»؟','سورة النمل','سورة الشعراء','سورة القصص','سورة يس','الطواسين: الشعراء والنمل والقصص.',3),
Q('كم عدد آيات سورة البقرة؟','٢٨٦ آية','٢٠٠ آية','٣٠٠ آية','١٧٦ آية','وهي أطول سور القرآن.',2)];

/* ---- quiz data: animals / capitals / flags / english / islamic ---- */
const QUIZ_ANIMALS=[
Q('ما أكبر حيوان على وجه الأرض؟','الحوت الأزرق','الفيل الأفريقي','الزرافة','فرس النهر','قلب الحوت الأزرق بحجم سيارة صغيرة.',1),
Q('كم قلبًا للأخطبوط؟','٣ قلوب','قلب واحد','قلبان','٥ قلوب','قلبان للخياشيم وقلب للجسم.',2),
Q('ما الحيوان الذي ينام واقفًا غالبًا؟','الحصان','الأسد','الكلب','القط','يستطيع قفل مفاصل أرجله لينام واقفًا.',2),
Q('ما أسرع طائر في العالم؟','الصقر الشاهين','النسر','البومة','الحمامة','ينقض بسرعة تتجاوز ٣٠٠ كم/ساعة.',2),
Q('كم سنة يعيش السلحفاة العملاقة تقريبًا؟','أكثر من ١٠٠ سنة','٢٠ سنة','٥٠ سنة','١٠ سنوات','من أطول الحيوانات عمرًا.',2),
Q('ما الحيوان الملقب بملك الغابة؟','الأسد','النمر','الفهد','الذئب','رغم أنه يعيش في السافانا لا الغابة.',1),
Q('أي حيوان يغير لونه ليتموه؟','الحرباء','الثعلب','الأرنب','الباندا','تغير لون جلدها حسب البيئة والمزاج.',1),
Q('ما أكبر طائر في العالم؟','النعامة','البطريق الإمبراطور','النسر الذهبي','البجع','النعامة لا تطير لكنها أسرع طائر على الأرض.',1),
Q('كم رجلًا للعنكبوت؟','٨','٦','١٠','٤','لذلك ليس من الحشرات.',1),
Q('ما الحيوان الذي يحمل صغيره في جراب؟','الكنغر','الكوالا فقط','القرد','الدب','الكنغر من الجرابيات في أستراليا.',1),
Q('أي سمكة تُعرف بملك البحار وتخيف السباحين؟','القرش الأبيض','التونة','السلمون','الأنقليس','القرش الأبيض الكبير أكبر سمكة مفترسة.',2),
Q('ما طعام الباندا الرئيسي؟','الخيزران (البامبو)','اللحم','السمك','الفاكهة فقط','يقضي معظم يومه في أكل الخيزران.',1),
Q('كم عينًا للنحلة؟','٥ عيون','عينان','٣ عيون','٤ عيون','عينان مركبتان وثلاث عيون بسيطة.',3),
Q('ما الحيوان الذي لا يشرب الماء تقريبًا ويعيش في الصحراء؟','جرذ الكنغر','الجمل','الثعلب','الغزال','يحصل على الماء من بذور يأكلها.',3),
Q('أي حيوان صوته يسمى زئيرًا؟','الأسد','الذئب','الحصان','الفيل','زئير الأسد يُسمع من كيلومترات.',1),
Q('ما أذكى حيوان بحري معروف؟','الدولفين','القرش','الأخطبوط','الحوت','الدولفين يتواصل ويتعلم ويستخدم الأدوات أحيانًا.',2),
Q('كم شهرًا تحمل أنثى الفيل تقريبًا؟','٢٢ شهرًا','٩ أشهر','١٢ شهرًا','٦ أشهر','أطول فترة حمل بين الثدييات البرية.',3),
Q('ما الطائر الذي لا يطير ويعيش في القطب الجنوبي؟','البطريق','النعامة','الكيوي','البومة الثلجية','البطريق سباح ماهر.',1),
Q('أي حيوان له خرطوم طويل؟','الفيل','وحيد القرن','فرس النهر','الزرافة','خرطوم الفيل يجمع بين الأنف والشفة العليا.',1),
Q('ما الحيوان الذي يبيض ويرضع صغاره؟','خلد الماء','البطريق','الخفاش','الكنغر','من الثدييات القليلة التي تبيض.',3),
Q('كم جناحًا للنحلة؟','٤ أجنحة','جناحان','٦ أجنحة','لا أجنحة','زوجان من الأجنحة الشفافة.',2),
Q('ما أكبر زاحف في العالم؟','تمساح المياه المالحة','الثعبان الملكي','السلحفاة البحرية','الورل','قد يتجاوز طوله ٦ أمتار.',3)];
const QUIZ_CAPITALS=[
Q('ما عاصمة مصر؟','القاهرة','الإسكندرية','الجيزة','الأقصر','القاهرة أكبر مدينة عربية سكانًا.',1),
Q('ما عاصمة السعودية؟','الرياض','جدة','مكة المكرمة','الدمام','الرياض في وسط المملكة.',1),
Q('ما عاصمة فرنسا؟','باريس','ليون','مرسيليا','نيس','باريس مدينة النور وبرج إيفل.',1),
Q('ما عاصمة اليابان؟','طوكيو','أوساكا','كيوتو','ناغويا','طوكيو من أكبر مدن العالم.',1),
Q('ما عاصمة الأردن؟','عمّان','العقبة','إربد','الزرقاء','عمّان بُنيت على سبعة جبال.',1),
Q('ما عاصمة المغرب؟','الرباط','الدار البيضاء','مراكش','فاس','الدار البيضاء أكبر مدينة لكن العاصمة الرباط.',2),
Q('ما عاصمة تركيا؟','أنقرة','إسطنبول','إزمير','أنطاليا','إسطنبول أكبر مدينة لكن العاصمة أنقرة.',2),
Q('ما عاصمة أستراليا؟','كانبرا','سيدني','ملبورن','بيرث','سيدني الأشهر لكن العاصمة كانبرا.',2),
Q('ما عاصمة كندا؟','أوتاوا','تورونتو','فانكوفر','مونتريال','تورونتو أكبر مدينة والعاصمة أوتاوا.',2),
Q('ما عاصمة البرازيل؟','برازيليا','ريو دي جانيرو','ساو باولو','سلفادور','برازيليا مدينة مخططة بُنيت لتكون عاصمة.',3),
Q('ما عاصمة العراق؟','بغداد','البصرة','الموصل','أربيل','بغداد على نهر دجلة.',1),
Q('ما عاصمة الإمارات؟','أبوظبي','دبي','الشارقة','العين','دبي الأشهر سياحيًا والعاصمة أبوظبي.',2),
Q('ما عاصمة إسبانيا؟','مدريد','برشلونة','إشبيلية','فالنسيا','مدريد في وسط إسبانيا.',1),
Q('ما عاصمة إيطاليا؟','روما','ميلانو','نابولي','البندقية','روما المدينة الخالدة.',1),
Q('ما عاصمة الصين؟','بكين','شنغهاي','هونج كونج','قوانغتشو','شنغهاي أكبر مدينة والعاصمة بكين.',1),
Q('ما عاصمة الهند؟','نيودلهي','مومباي','كولكاتا','تشيناي','نيودلهي جزء من العاصمة دلهي.',2),
Q('ما عاصمة الجزائر؟','الجزائر العاصمة','وهران','قسنطينة','عنابة','تحمل اسم الدولة نفسه.',1),
Q('ما عاصمة تونس؟','تونس العاصمة','صفاقس','سوسة','القيروان','تقع على ساحل البحر المتوسط.',1),
Q('ما عاصمة الكويت؟','مدينة الكويت','حولي','الفروانية','الجهراء','تطل على الخليج العربي.',1),
Q('ما عاصمة قطر؟','الدوحة','الوكرة','الريان','الخور','استضافت كأس العالم ٢٠٢٢.',1),
Q('ما عاصمة سويسرا الفعلية؟','برن','زيورخ','جنيف','بازل','سويسرا بلا عاصمة رسمية وبرن مقر الحكومة.',3),
Q('ما عاصمة نيوزيلندا؟','ويلينغتون','أوكلاند','كرايستشيرش','هاميلتون','أوكلاند أكبر مدينة والعاصمة ويلينغتون.',3)];
const QUIZ_FLAGS=[
Q('🇪🇬 علم أي دولة هذا؟','مصر','السودان','العراق','سوريا','أحمر وأبيض وأسود وفي وسطه النسر.',1),
Q('🇸🇦 علم أي دولة هذا؟','السعودية','باكستان','موريتانيا','ليبيا','أخضر وفيه الشهادة والسيف.',1),
Q('🇯🇵 علم أي دولة هذا؟','اليابان','الصين','كوريا الجنوبية','فيتنام','دائرة حمراء ترمز للشمس على خلفية بيضاء.',1),
Q('🇧🇷 علم أي دولة هذا؟','البرازيل','الأرجنتين','المكسيك','كولومبيا','أخضر وأصفر وفيه كرة زرقاء بالنجوم.',2),
Q('🇨🇦 علم أي دولة هذا؟','كندا','أمريكا','بريطانيا','أستراليا','ورقة القيقب الحمراء في المنتصف.',1),
Q('🇮🇹 علم أي دولة هذا؟','إيطاليا','المكسيك','المجر','بلغاريا','أخضر وأبيض وأحمر عموديًا، والمكسيك يشبهه مع شعار.',2),
Q('🇩🇪 علم أي دولة هذا؟','ألمانيا','بلجيكا','هولندا','النمسا','أسود وأحمر وذهبي أفقيًا.',1),
Q('🇹🇷 علم أي دولة هذا؟','تركيا','تونس','الجزائر','باكستان','أحمر وفيه هلال ونجمة بيضاء.',1),
Q('🇲🇦 علم أي دولة هذا؟','المغرب','الأردن','فلسطين','الكويت','أحمر وفي وسطه نجمة خضراء خماسية.',2),
Q('🇦🇪 علم أي دولة هذا؟','الإمارات','الكويت','الأردن','فلسطين','أحمر وأخضر وأبيض وأسود.',2),
Q('🇶🇦 علم أي دولة هذا؟','قطر','البحرين','عُمان','الكويت','عنابي وأبيض بحافة مسننة.',2),
Q('🇰🇼 علم أي دولة هذا؟','الكويت','الإمارات','الأردن','السودان','أخضر وأبيض وأحمر مع شبه منحرف أسود.',3),
Q('🇯🇴 علم أي دولة هذا؟','الأردن','فلسطين','السودان','العراق','يشبه علم فلسطين مع نجمة سباعية بيضاء.',3),
Q('🇵🇸 علم أي دولة هذا؟','فلسطين','الأردن','السودان','الكويت','أسود وأبيض وأخضر ومثلث أحمر.',1),
Q('🇬🇧 علم أي دولة هذا؟','بريطانيا','أستراليا','نيوزيلندا','أمريكا','علم الاتحاد يجمع صلبان إنجلترا واسكتلندا وأيرلندا.',1),
Q('🇺🇸 علم أي دولة هذا؟','أمريكا','كندا','أستراليا','بريطانيا','٥٠ نجمة بعدد الولايات و١٣ خطًا.',1),
Q('🇫🇷 علم أي دولة هذا؟','فرنسا','إيطاليا','بلجيكا','رومانيا','أزرق وأبيض وأحمر عموديًا.',1),
Q('🇪🇸 علم أي دولة هذا؟','إسبانيا','البرتغال','إيطاليا','المكسيك','أحمر وأصفر وأحمر مع الشعار.',2),
Q('🇰🇷 علم أي دولة هذا؟','كوريا الجنوبية','اليابان','الصين','تايلاند','دائرة حمراء وزرقاء في المنتصف.',2),
Q('🇮🇳 علم أي دولة هذا؟','الهند','باكستان','بنغلاديش','سريلانكا','برتقالي وأبيض وأخضر مع عجلة زرقاء.',2),
Q('🇩🇿 علم أي دولة هذا؟','الجزائر','تونس','المغرب','ليبيا','أخضر وأبيض مع هلال ونجمة حمراء.',2),
Q('🇹🇳 علم أي دولة هذا؟','تونس','تركيا','المغرب','الجزائر','أحمر مع دائرة بيضاء فيها هلال ونجمة.',2),
Q('🇱🇧 علم أي دولة هذا؟','لبنان','سوريا','الأردن','فلسطين','أحمر وأبيض وفي وسطه شجرة الأرز.',2),
Q('🇮🇶 علم أي دولة هذا؟','العراق','سوريا','اليمن','مصر','أحمر وأبيض وأسود وفي وسطه «الله أكبر» بالأخضر.',2)];
const QUIZ_ENGLISH_KIDS=[
Q('🍎 ما معنى Apple بالإنجليزية؟','تفاحة','موزة','برتقالة','عنب','Apple يعني تفاحة.',1),
Q('🐶 ما معنى Dog؟','كلب','قط','حصان','طائر','Dog يعني كلب.',1),
Q('🐱 ما معنى Cat؟','قط','كلب','فأر','أسد','Cat يعني قط.',1),
Q('☀️ ما معنى Sun؟','شمس','قمر','نجم','سحابة','Sun يعني شمس.',1),
Q('🌙 ما معنى Moon؟','قمر','شمس','سماء','ليل','Moon يعني قمر.',1),
Q('📚 ما معنى Book؟','كتاب','قلم','حقيبة','مدرسة','Book يعني كتاب.',1),
Q('🏫 ما معنى School؟','مدرسة','بيت','حديقة','متجر','School يعني مدرسة.',1),
Q('🚗 ما معنى Car؟','سيارة','طائرة','قطار','دراجة','Car يعني سيارة.',1),
Q('🐟 ما معنى Fish؟','سمكة','طائر','ضفدع','ثعبان','Fish يعني سمكة.',1),
Q('🌳 ما معنى Tree؟','شجرة','زهرة','ورقة','عشب','Tree يعني شجرة.',1),
Q('🔴 ما معنى Red؟','أحمر','أزرق','أخضر','أصفر','Red يعني أحمر.',1),
Q('🔵 ما معنى Blue؟','أزرق','أحمر','وردي','أسود','Blue يعني أزرق.',1),
Q('1️⃣ ما معنى One؟','واحد','اثنان','ثلاثة','عشرة','One يعني واحد.',1),
Q('5️⃣ ما معنى Five؟','خمسة','أربعة','ستة','سبعة','Five يعني خمسة.',1),
Q('👩 ما معنى Mother؟','أم','أب','أخت','جدة','Mother يعني أم.',1),
Q('👨 ما معنى Father؟','أب','أخ','عم','جد','Father يعني أب.',1),
Q('💧 ما معنى Water؟','ماء','عصير','لبن','شاي','Water يعني ماء.',1),
Q('🍞 ما معنى Bread؟','خبز','جبن','بيض','أرز','Bread يعني خبز.',1),
Q('✋ كيف نقول «مرحبًا» بالإنجليزية؟','Hello','Goodbye','Thanks','Please','Hello للتحية وGoodbye للوداع.',1),
Q('🙏 كيف نقول «شكرًا» بالإنجليزية؟','Thank you','Sorry','Hello','Yes','Thank you تعني شكرًا لك.',1),
Q('🐘 ما معنى Elephant؟','فيل','زرافة','أسد','نمر','Elephant يعني فيل.',2),
Q('🦁 ما معنى Lion؟','أسد','نمر','ذئب','ثعلب','Lion يعني أسد.',2),
Q('🏠 ما معنى House؟','بيت','غرفة','باب','نافذة','House يعني بيت.',1),
Q('⚽ ما معنى Ball؟','كرة','لعبة','ملعب','هدف','Ball يعني كرة.',1)];
const QUIZ_ISLAMIC=[
Q('كم عدد أركان الإسلام؟','٥ أركان','٤ أركان','٦ أركان','٧ أركان','الشهادتان والصلاة والزكاة والصوم والحج.',1),
Q('كم عدد أركان الإيمان؟','٦ أركان','٥ أركان','٤ أركان','٧ أركان','الإيمان بالله وملائكته وكتبه ورسله واليوم الآخر والقدر.',1),
Q('كم عدد الصلوات المفروضة في اليوم؟','٥ صلوات','٣ صلوات','٤ صلوات','٦ صلوات','الفجر والظهر والعصر والمغرب والعشاء.',1),
Q('في أي شهر يصوم المسلمون؟','رمضان','شعبان','محرم','ذو الحجة','شهر رمضان الذي أُنزل فيه القرآن.',1),
Q('إلى أين هاجر النبي ﷺ من مكة؟','المدينة المنورة','الطائف','الحبشة','الشام','وكانت الهجرة بداية التقويم الهجري.',1),
Q('من أول الخلفاء الراشدين؟','أبو بكر الصديق','عمر بن الخطاب','عثمان بن عفان','علي بن أبي طالب','رضي الله عنهم جميعًا.',1),
Q('من الخليفة الملقب بالفاروق؟','عمر بن الخطاب','أبو بكر','عثمان','علي','لُقب بالفاروق لأنه فرّق بين الحق والباطل.',1),
Q('من الخليفة الملقب بذي النورين؟','عثمان بن عفان','عمر','علي','أبو بكر','تزوج ابنتي النبي ﷺ رقية وأم كلثوم.',2),
Q('من مؤذن النبي ﷺ المشهور؟','بلال بن رباح','زيد بن حارثة','عمار بن ياسر','سلمان الفارسي','رضي الله عنه، أول مؤذن في الإسلام.',1),
Q('ما أول مسجد أُسس على التقوى؟','مسجد قباء','المسجد النبوي','المسجد الحرام','المسجد الأقصى','في المدينة المنورة.',2),
Q('في أي عام هجري كانت غزوة بدر الكبرى؟','السنة الثانية للهجرة','السنة الأولى','السنة الثالثة','السنة الخامسة','في رمضان من السنة الثانية.',2),
Q('متى كان فتح مكة؟','السنة الثامنة للهجرة','السنة السادسة','السنة العاشرة','السنة الثانية','دخلها النبي ﷺ فاتحًا وعفا عن أهلها.',2),
Q('من الصحابي الملقب بسيف الله المسلول؟','خالد بن الوليد','حمزة بن عبد المطلب','سعد بن أبي وقاص','الزبير بن العوام','قائد عسكري لم يُهزم في معركة.',2),
Q('من أول من أسلم من النساء؟','خديجة بنت خويلد','عائشة بنت أبي بكر','فاطمة بنت محمد','سمية بنت خياط','أم المؤمنين خديجة رضي الله عنها.',1),
Q('كم عدد أشهر السنة الهجرية؟','١٢ شهرًا','١٠ أشهر','١١ شهرًا','١٣ شهرًا','أولها محرم وآخرها ذو الحجة.',1),
Q('ما الشهر الذي فيه الحج؟','ذو الحجة','رمضان','محرم','ربيع الأول','يوم عرفة في التاسع من ذي الحجة.',1),
Q('أين تقع الكعبة المشرفة؟','مكة المكرمة','المدينة المنورة','القدس','الطائف','في المسجد الحرام بمكة.',1),
Q('من النبي الذي بنى السفينة؟','نوح عليه السلام','إبراهيم عليه السلام','موسى عليه السلام','يوسف عليه السلام','نجا بها المؤمنون من الطوفان.',1),
Q('من النبي الملقب بخليل الله؟','إبراهيم عليه السلام','إسماعيل عليه السلام','يعقوب عليه السلام','أيوب عليه السلام','وهو أبو الأنبياء.',2),
Q('من النبي الذي ابتلعه الحوت؟','يونس عليه السلام','يوسف عليه السلام','هود عليه السلام','صالح عليه السلام','ودعا في الظلمات: لا إله إلا أنت سبحانك إني كنت من الظالمين.',1),
Q('ما ليلة خير من ألف شهر؟','ليلة القدر','ليلة النصف من شعبان','ليلة عرفة','ليلة الإسراء','في العشر الأواخر من رمضان.',1),
Q('كم عدد أبواب الجنة كما ورد في الحديث؟','٨ أبواب','٧ أبواب','٩ أبواب','١٠ أبواب','منها باب الريان للصائمين.',3)];
function mathQuestion(diff){ const ops=diff===1?['+','-']:diff===2?['+','-','×']:['+','-','×','÷'];
  const op=choice(ops); let a,b,ans;
  const max=diff===1?20:diff===2?60:120;
  if(op==='+'){ a=2+rnd(max); b=2+rnd(max); ans=a+b; }
  else if(op==='-'){ a=5+rnd(max); b=1+rnd(a-1); ans=a-b; }
  else if(op==='×'){ a=2+rnd(diff===2?9:15); b=2+rnd(9); ans=a*b; }
  else{ b=2+rnd(11); ans=2+rnd(12); a=b*ans; }
  const wrongs=new Set();
  while(wrongs.size<3){ const w=ans+choice([-10,-5,-2,-1,1,2,5,10]);
    if(w!==ans&&w>=0)wrongs.add(w); }
  return {q:'كم يساوي '+a+' '+op+' '+b+' ؟',a:''+ans,w:[...wrongs].map(String),
    exp:a+' '+op+' '+b+' = '+ans,lvl:diff}; }

/* ================= REGISTRATION ================= */
Object.assign(R,{
  'chess-ai':chessGame,
  'checkers-ai':checkersGame,
  'backgammon':backgammonGame,
  'ludo':ludoGame,
  'solitaire':solitaireGame,
  'spider-solitaire':spiderGame,
  'freecell':freecellGame,
  'memory-levels':memoryLevelsGame,
  'dominoes':dominoesGame,
  'alwan-cards':alwanGame,
  'blackjack':blackjackGame,
  'poker-draw':pokerGame,
  'rummy':rummyGame,
  'wordle-ar':wordleGame,
  'crossword-ar':crosswordGame,
  'word-search-ar':wordSearchGame,
  'anagram-ar':anagramGame,
  'proverbs-ar':proverbsGame,
  'hangman-ar':hangmanGame,
  'word-chain':wordChainGame,
  'yahtzee-dice':yahtzeeGame,
  'bingo-numbers':bingoGame,
  'simon-colors':simonGame,
  'guess-number':guessNumberGame,
  'quiz-general':()=>quizEngine('🧠 معلومات عامة',QUIZ_GENERAL),
  'quiz-geography':()=>quizEngine('🌍 جغرافيا',QUIZ_GEO),
  'quiz-science':()=>quizEngine('🔬 علوم',QUIZ_SCIENCE),
  'quiz-football':()=>quizEngine('⚽ كرة قدم',QUIZ_FOOTBALL),
  'quiz-history':()=>quizEngine('🏛️ تاريخ',QUIZ_HISTORY),
  'quiz-movies':()=>quizEngine('🎬 أفلام ومسلسلات',QUIZ_MOVIES),
  'quiz-riddles':()=>quizEngine('🧩 ألغاز ذكاء',QUIZ_RIDDLES),
  'quiz-quran':()=>quizEngine('📖 قرآن كريم',QUIZ_QURAN),
  'quiz-animals':()=>quizEngine('🦁 حيوانات',QUIZ_ANIMALS),
  'quiz-capitals':()=>quizEngine('🏙️ عواصم العالم',QUIZ_CAPITALS),
  'quiz-flags':()=>quizEngine('🏳️ أعلام الدول',QUIZ_FLAGS),
  'quiz-math-fast':()=>quizEngine('➗ رياضيات سريعة',null,mathQuestion),
  'quiz-english-kids':()=>quizEngine('🔤 إنجليزي للأطفال',QUIZ_ENGLISH_KIDS),
  'quiz-islamic':()=>quizEngine('🕌 أسئلة دينية عامة',QUIZ_ISLAMIC)
});
})();
