const P=require('./engine.js'),A=require('assert');
const c=s=>s.match(/../g).map(x=>P.R.indexOf(x[0])*4+'shdc'.indexOf(x[1]));
const part=process.argv[2]||'all',on=p=>part==='all'||part===p;
if(on('eval')){
// evaluator against exhaustive 7-card category counts on a random 5-card enumeration (known frequencies)
const cnt={};for(let a=0;a<52;a++)for(let b=a+1;b<52;b++)for(let d=b+1;d<52;d++){const m=P.masks([a,b,d]);for(let e=d+1;e<52;e++)for(let f=e+1;f<52;f++){const k=Math.floor(P.evalPlus(m,e,f)/2097152);cnt[k]=(cnt[k]||0)+1}}
A.deepEqual(Object.values(cnt),[1302540,1098240,123552,54912,10200,5108,3744,624,40]);console.log('5-card category counts match the known values');
const gt=(x,y)=>A(P.score(c(x))>P.score(c(y)),x+' > '+y),eq=(x,y)=>A.equal(P.score(c(x)),P.score(c(y)));
gt('AsAhKdKcQs2h3d','AsAhKdKcJs2h3d');gt('AsAhAdKcKsKhQd','AsAhAdQcQsKhJd');gt('6s5h4d3c2sKhKd','As5h4d3c2sKhKd');eq('AsKsQdJcTh2h3d','AhKhQdJcTh4c4d');gt('AsAhAdKcQs2h3d','AsAhAdKcJs2h3d');eq('AsAhKdKcQsQh3d','AsAhKdKcQsJh3d');
}
if(on('equity')){
// known equities
const near=(x,y,t,l)=>{console.log(l,x.toFixed(4),'expected',y);A(Math.abs(x-y)<t)};
// published figures average over suits, so average over every opposing combo
const one=(h,v)=>P.simulate(c(h),P.COMBOS[v].filter(([a,b])=>!c(h).includes(a)&&!c(h).includes(b)).map(([a,b])=>({a,b})),P.rng(1),1500000);
near(one('AsAh','KK'),.8195,.002,'AA v KK');near(one('AsKs','QQ'),.4605,.004,'AKs v QQ');near(one('AsKh','JJ'),.4325,.004,'AKo v JJ');near(one('7s7h','AKo'),.5525,.006,'77 v AKo');
{const[a,b]=c('KdKc');near(P.equities(c('AsQs'),c('Ks7s2d'),[{a,b}])[0],.2566,.02,'flush draw v set')}
}
const sts=['Preflop','Flop','Turn','River'].filter(on);
if(sts.length){
let t=Date.now(),max=0,best={},gaps=[],n=0;
for(const st of sts)for(const ty of ['nit','reg','station','maniac','cast:will','cast:hannah:parth','cast:hannah:parth:2','cast:ben::2','cast:alex:eli'])for(let s=0;s<60;s++){const q=Date.now(),x=P.makeSpot(s*977+13,st,ty);max=Math.max(max,Date.now()-q);n++;
 const key=st+' '+x.kind;(best[key]??={});best[key][x.best.id]=(best[key][x.best.id]||0)+1;
 if(ty.startsWith('cast')){const[,me,foe]=ty.split(':'),b=v=>v.replace('2','');A(Object.values(x.cast).every(v=>b(v)!==me&&P.TYPES[v]));A.equal(new Set(Object.values(x.cast).map(b)).size,6);A.equal(x.cast[x.vill],x.type);if(foe)A.equal(b(x.type),foe)}
 A.equal(new Set([...x.hand,...x.board]).size,2+x.board.length);
 for(const o of x.opts){A(isFinite(o.ev)&&o.F>=0&&o.F<=1&&o.eq>=0&&o.eq<=1&&o.risk<=x.stack+1e-9,JSON.stringify(o));
  A(!('d' in o));if(o.risk&&o.frac)A.equal(typeof o.stay,'boolean');
  if(o.groups){const g=o.groups;A(Math.abs(g.reduce((t,x)=>t+x[1],0)-1)<1e-9);A(Math.abs(g.reduce((t,x)=>t+x[1]*x[2],0)-o.eq)<1e-9);A(Math.abs(1-o.cont/o.tot-o.F)<1e-9);if(o.frac)A(Math.abs(o.frac-o.cont/o.tot)<1e-9)}
  if(o.callers){const k=o.callers;A(Math.abs(1-k.reduce((t,x)=>t+x[2],0)-o.F)<1e-9);A(Math.abs(o.F*o.P+k.reduce((t,x)=>t+x[2]*(x[3]*x[4]-o.risk),0)-o.ev)<1e-9)}
  if(o.id!='fold'){A(o.groups||o.callers);const pr=[o.F,(1-o.F)*o.eq,(1-o.F)*(1-o.eq)];A(Math.abs(pr[0]*o.P+pr[1]*(o.fin-o.risk)-pr[2]*o.risk-o.ev)<1e-9)}}
 { const all=[...x.hand,...x.board,...x.show.flatMap(q=>q.h)];A.equal(new Set(all).size,all.length);A(x.show.every(q=>q.eq>=0&&q.eq<=1&&x.seats[q.p].st==='in')); }
 if(s<5)A.equal(JSON.stringify(P.makeSpot(s*977+13,st,ty)),JSON.stringify(x));}
console.log(n,'spots, avg ms',((Date.now()-t)/n).toFixed(0),'max',max);console.log(best);
if(part==='all')for(let s=1;s<9;s++){const x=P.makeSpot(s,'Any','any');console.log(x.street,x.hero,'v',x.vill,x.type,x.hand.concat(x.board).map(k=>P.R[k>>2]+'shdc'[k&3]).join(' '),x.pot,x.opts.map(o=>`${o.label}: ${o.ev.toFixed(2)} (F${(o.F*100).toFixed(0)} eq${(o.eq*100).toFixed(0)})`).join(' | '))}}
if(on('reveal')){ // over many independent hands, the cards shown must continue and win as often as the EV assumes
 for(const [st,N] of [['River',2500],['Turn',1500],['Flop',400]]){let a=0,f=0,v=0,q=0,e=0,m=0;
  for(let i=0;i<N;i++){const x=P.makeSpot((i*2654435761)>>>0,st,'cast:will::2'),o=x.opts.find(o=>o.stay!=null),c=x.opts.find(o=>o.id==='call'||o.id==='check');
   if(o){a+=o.stay;f+=1-o.F;v+=o.F*(1-o.F)}q+=x.show[0].eq;e+=c.eq;m++}
  const z=(a-f)/Math.sqrt(v),d=(q-e)/m/(.5/Math.sqrt(m));console.log(st,'revealed hands: continue z',z.toFixed(2),'equity z',d.toFixed(2));A(Math.abs(z)<4&&Math.abs(d)<4)}}
