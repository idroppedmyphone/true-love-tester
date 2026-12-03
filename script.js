'use strict';

// Port of the original LoveLogic module and MainFunction percentage/result logic.
const SIGNS = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
const ELEMENTS = {aries:'fire',leo:'fire',sagittarius:'fire',taurus:'earth',virgo:'earth',capricorn:'earth',gemini:'air',libra:'air',aquarius:'air',cancer:'water',scorpio:'water',pisces:'water'};
const ELEMENT_SCORE = {
  fire:{fire:85,air:78,earth:55,water:40}, air:{fire:78,air:82,earth:60,water:55},
  earth:{fire:55,air:60,earth:80,water:75}, water:{fire:40,air:55,earth:75,water:88}
};
const SIGN_NUDGE = {'aries:leo':6,'leo:sagittarius':5,'taurus:virgo':6,'cancer:pisces':6,'libra:aquarius':5,'scorpio:cancer':5,'aries:cancer':-6,'leo:scorpio':-5,'gemini:virgo':-5,'aquarius:taurus':-4};
const NAME_BOOSTS = {};
const FIXED_PAIRS = {};
const themes = [
  {name:'Red',color:'#ff3426'}, {name:'Orange',color:'#ff5500'}, {name:'Green',color:'#59d836'},
  {name:'Blue',color:'#1444a3'}, {name:'Pink',color:'#ff33c2'}, {name:'Cyan',color:'#34ffe1'},
  {name:'Water',gradient:'linear-gradient(90deg,#30ccb5,#2ce3ff)'},
  {name:'Galaxy',gradient:'linear-gradient(90deg,#009320,#ff4e41)'},
  {name:'Fire',gradient:'linear-gradient(90deg,#ffad20,#ff0000)'},
  {name:'Ocean',gradient:'linear-gradient(90deg,#1958cc,#50aaff)'},
  {name:'Lime',gradient:'linear-gradient(90deg,#4dbb2f,#75ff35)'},
  {name:'Black',gradient:'linear-gradient(90deg,#000000,#767676)'}
];
const resultRows = [
  [5,'You barely know each other.'],[10,'Not much of a friendship yet.'],[15,'Still pretty distant.'],[20,'Just acquaintances.'],[25,'A small connection.'],
  [30,'Starting to get to know each other.'],[35,'Could become friends.'],[40,"There's some friendship potential."],[45,'Getting closer.'],[50,'A decent friendship.'],
  [55,'Pretty good friends.'],[60,'A growing friendship.'],[65,'Strong friendship forming.'],[70,'Good friends for sure.'],[75,'Great friends!'],[80,'Really strong bond!'],
  [85,'Best friend material!'],[90,'Super close friends!'],[95,'Almost inseparable!'],[100,'Ultimate best friends!']
];
const pairCache = new Map(); // Replaces the removed Roblox DataStore for this browser session.
const stats = {total:0,sum:0,highest:0,nameCounts:{}};
let testing = false;
let toastTimer;

function cleanName(value) { return String(value ?? '').toLowerCase().replace(/[^a-z0-9\s]/g,'').replace(/\s+/g,' ').slice(0,20); }
function hashName(value) { let h=0; for (let i=0;i<value.length;i++) h=(h*31+value.charCodeAt(i))%2147483647; return h; }
function makeKey(a,b) { return [cleanName(a),cleanName(b)].sort().join(':'); }
function getSign(name) { const n=cleanName(name); if(!n) return 'aries'; return SIGNS[(hashName(n)%SIGNS.length)]; }
function computeBase(a,b) {
  const n1=cleanName(a), n2=cleanName(b), key=makeKey(n1,n2);
  if (Object.hasOwn(FIXED_PAIRS,key)) return Math.max(1,Math.min(100,FIXED_PAIRS[key]));
  const s1=getSign(n1), s2=getSign(n2), e1=ELEMENTS[s1], e2=ELEMENTS[s2];
  const signKey=[s1,s2].sort().join(':');
  const salt=hashName(n1)+hashName(n2), wiggle=(salt%11)-5;
  const base=(ELEMENT_SCORE[e1]?.[e2] ?? 60)+(SIGN_NUDGE[signKey] ?? 0)+(NAME_BOOSTS[n1] ?? 0)+(NAME_BOOSTS[n2] ?? 0)+wiggle;
  return Math.max(1,Math.min(100,Math.floor(base+0.5)));
}
function rollPercent(a,b) {
  const key=makeKey(a,b);
  if(pairCache.has(key)) return pairCache.get(key);
  const base=computeBase(a,b);
  const lucky=Math.floor(Math.random()*100)+1;
  const combined=Math.floor(base*.45+lucky*.55+.5);
  const value=Math.max(1,Math.min(100,combined));
  pairCache.set(key,value);
  return value;
}
function resultText(percent) { return resultRows.find(([threshold])=>percent<=threshold)?.[1] ?? 'This is the best friendship! 100%!'; }
function showToast(message) {
  const el=document.getElementById('toast'); el.textContent=message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2600);
}
function burstConfetti() {
  const host=document.getElementById('confetti');
  const colors=['#ff5c5c','#ffd85c','#5cff78','#5cc3ff','#c05cff','#ff91ea'];
  for(let i=0;i<30;i++) {
    const piece=document.createElement('i'); piece.className='confetti-piece';
    piece.style.left='50%'; piece.style.top='62%'; piece.style.background=colors[Math.floor(Math.random()*colors.length)];
    piece.style.setProperty('--dx',`${Math.cos(Math.random()*Math.PI*2)*(100+Math.random()*150)}px`);
    piece.style.setProperty('--dy',`${Math.sin(Math.random()*Math.PI*2)*(100+Math.random()*150)-50}px`);
    piece.style.animationDelay=`${Math.random()*.12}s`; host.append(piece); setTimeout(()=>piece.remove(),1800);
  }
}
function updateStats(a,b,percent) {
  stats.total++; stats.sum+=percent; stats.highest=Math.max(stats.highest,percent);
  for(const name of [cleanName(a),cleanName(b)]) if(name) stats.nameCounts[name]=(stats.nameCounts[name]||0)+1;
}
function testLove() {
  if(testing) return;
  const a=document.getElementById('name1').value.trim().slice(0,20), b=document.getElementById('name2').value.trim().slice(0,20);
  if(!a||!b) { showToast('Please enter both names!'); return; }
  testing=true;
  const button=document.getElementById('testBtn'), percentage=document.getElementById('percentage'), result=document.getElementById('result');
  button.disabled=true; percentage.textContent=''; result.textContent=''; burstConfetti();
  const value=rollPercent(a,b); const steps=Math.max(1,Math.min(100,value)); let current=0;
  const delay=1000/steps;
  const timer=setInterval(()=>{
    current++; percentage.textContent=`${current}%`;
    if(current>=steps) {
      clearInterval(timer); result.textContent=resultText(value); updateStats(a,b,value);
      showToast(value>=60?'A strong connection!':'Try again with a different pair!');
      testing=false; button.disabled=false;
    }
  },delay);
}
function applyTheme(theme) {
  const game=document.getElementById('game');
  game.style.background=theme.gradient || theme.color;
  document.documentElement.style.setProperty('--page-bg',theme.color || '#fff');
  document.querySelectorAll('.theme-chip').forEach(btn=>btn.classList.toggle('selected',btn.dataset.theme===theme.name));
}
function buildThemes() {
  const grid=document.getElementById('themeGrid');
  themes.forEach(theme=>{
    const btn=document.createElement('button'); btn.type='button'; btn.className='theme-chip'; btn.textContent=''; btn.setAttribute('aria-label',theme.name); btn.title=theme.name; btn.dataset.theme=theme.name;
    btn.style.background=theme.gradient || theme.color; btn.addEventListener('click',()=>applyTheme(theme)); grid.append(btn);
  });
}

document.getElementById('testBtn').addEventListener('click',testLove);
for(const id of ['name1','name2']) document.getElementById(id).addEventListener('keydown',e=>{if(e.key==='Enter')testLove();});
document.getElementById('themesBtn').addEventListener('click',()=>{
  const panel=document.getElementById('themeSelector'); panel.hidden=!panel.hidden;
});
document.getElementById('promoPlay').addEventListener('click',()=>window.open('https://vyzone.dev','_blank','noopener,noreferrer'));
document.getElementById('voteBtn').addEventListener('click',()=>showToast('Voting was disabled in the supplied Roblox project.'));
buildThemes();
