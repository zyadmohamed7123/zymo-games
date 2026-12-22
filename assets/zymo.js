/* ألعاب زيمو v5 — shared JS */
(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var BASE=document.body.getAttribute('data-base')||'';
/* Theme */
var theme=localStorage.getItem('zymo-theme')||'dark';
document.documentElement.setAttribute('data-theme',theme);
window.zymoTheme=function(){theme=theme==='dark'?'light':'dark';document.documentElement.setAttribute('data-theme',theme);localStorage.setItem('zymo-theme',theme);var b=$('#themeBtn');if(b)b.textContent=theme==='dark'?'☀️ فاتح':'🌙 غامق'};
document.addEventListener('DOMContentLoaded',function(){var b=$('#themeBtn');if(b)b.textContent=theme==='dark'?'☀️ فاتح':'🌙 غامق'});
/* Storage helpers */
function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function set(k,v){localStorage.setItem(k,JSON.stringify(v))}
window.Z={get:get,set:set,base:BASE,
 favs:function(){return get('fav',[])},
 toggleFav:function(slug,btn){var f=Z.favs(),i=f.indexOf(slug);
   if(i>=0){f.splice(i,1);toast('اتشالت من المفضلة')}else{f.push(slug);toast('اتضافت للمفضلة ❤️')}
   set('fav',f);$$('[data-fav="'+slug+'"]').forEach(function(b){b.classList.toggle('on',f.includes(slug));b.setAttribute('aria-pressed',f.includes(slug))});return f.includes(slug)},
 recent:function(){return get('zymo-recent',[])},
 pushRecent:function(g){var r=Z.recent().filter(function(x){return x.slug!==g.slug});r.unshift(g);set('zymo-recent',r.slice(0,24))},
 plays:function(){return get('zymo-plays',{})},
 bumpPlay:function(slug){var p=Z.plays();p[slug]=(p[slug]||0)+1;set('zymo-plays',p);return p[slug]}
};
function toast(msg){var t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}
 t.textContent=msg;t.classList.add('open');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('open')},2400)}
window.toast=toast;
/* Card HTML (popularity stars are derived from network ordering score, labeled honestly) */
window.stars=function(score){var n=Math.max(3,Math.min(5,Math.round(3+(score-12)/114*2)));var s='';for(var i=0;i<5;i++)s+=i<n?'★':'☆';return s};
window.cardHTML=function(g){
 var fav=Z.favs().includes(g.slug),plays=Z.plays()[g.slug]||0;
 return '<article class="card"><button class="favbtn'+(fav?' on':'')+'" data-fav="'+g.slug+'" aria-label="المفضلة" aria-pressed="'+fav+'" onclick="event.preventDefault();Z.toggleFav(\''+g.slug+'\')">'+(fav?'❤️':'🤍')+'</button>'
 +(g.score>=110?'<span class="badge gold tagchip">🔥 رائج</span>':'')
 +'<a href="'+BASE+'play/'+g.slug+'.html" aria-label="العب '+g.title.replace(/"/g,'')+'"><div class="thumb"><img loading="lazy" width="512" height="384" src="'+g.thumb+'" alt="'+g.title.replace(/"/g,'')+' - '+g.cat_ar+'"><div class="play-ov"><span>▶</span></div></div>'
 +'<div class="meta"><h3>'+g.title+'</h3><div class="sub"><span class="stars" title="مؤشر شهرة من ترتيب الشبكة">'+stars(g.score)+'</span><span>'+(plays?'لعبتها '+plays+' مرة':g.cat_ar.replace('العاب ',''))+'</span></div></div></a></article>'};
/* Search suggestions */
var liteCache=null;
function loadLite(){if(liteCache)return Promise.resolve(liteCache);
 return fetch(BASE+'data/games-lite.json').then(function(r){return r.json()}).then(function(d){liteCache=d;return d}).catch(function(){return[]})}
window.Z.loadLite=loadLite;
document.addEventListener('DOMContentLoaded',function(){
 var inp=$('#siteSearch'),box=$('#suggest');
 if(inp&&box){var sel=-1,items=[];
  inp.addEventListener('input',function(){var q=inp.value.trim().toLowerCase();sel=-1;
   if(q.length<2){box.classList.remove('open');return}
   loadLite().then(function(G){items=G.filter(function(g){return g.title.toLowerCase().includes(q)||g.tags.toLowerCase().includes(q)}).slice(0,8);
    box.innerHTML=items.length?items.map(function(g){return '<a href="'+BASE+'play/'+g.slug+'.html"><img loading="lazy" src="'+g.thumb+'" alt=""><span>'+g.title+'<small>'+g.cat_ar+'</small></span></a>'}).join('')
     :'<a href="'+BASE+'index.html?q='+encodeURIComponent(q)+'">شوف كل النتائج عن «'+q+'»</a>';
    box.classList.add('open')})});
  inp.addEventListener('keydown',function(e){var links=$$('a',box);
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+links.length)%links.length;
    links.forEach(function(a,i){a.classList.toggle('sel',i===sel)})}
   else if(e.key==='Enter'){if(sel>=0&&links[sel]){location.href=links[sel].href}else{location.href=BASE+'index.html?q='+encodeURIComponent(inp.value.trim())}}
   else if(e.key==='Escape'){box.classList.remove('open')}});
  document.addEventListener('click',function(e){if(!box.contains(e.target)&&e.target!==inp)box.classList.remove('open')});
 }
 /* Cookie consent */
 if(!localStorage.getItem('zymo-cookie')){var c=$('#cookie');if(c)c.classList.add('open')}
 /* GA4 placeholder: loads only if ID configured */
 if(window.GA4_ID){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+window.GA4_ID;document.head.appendChild(s);
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',window.GA4_ID)}
 /* PWA */
 if('serviceWorker' in navigator){navigator.serviceWorker.register(BASE+'sw.js').catch(function(){})}
});
window.zymoCookie=function(ok){localStorage.setItem('zymo-cookie',ok?'yes':'no');var c=$('#cookie');if(c)c.classList.remove('open')};
})();
