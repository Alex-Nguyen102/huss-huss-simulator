// One-off: ranks the 169 starting hands by equity against a 30% range and writes the list into engine.js.
const fs=require('fs'),P=require('./engine.js'),r=P.rng(7);
const vs=P.parse('22+,A2s+,K6s+,Q8s+,J8s+,T8s+,98s,87s,A5o+,K9o+,QTo+,JTo');
const o=Object.keys(P.COMBOS).map(n=>{const h=P.COMBOS[n][0];return[n,P.simulate(h,P.expand(vs,new Set(h)),r,150000)]}).sort((a,b)=>b[1]-a[1]);
fs.writeFileSync(__dirname+'/engine.js',fs.readFileSync(__dirname+'/engine.js','utf8').replace(/const ORDER = '[^']*'/,"const ORDER = '"+o.map(x=>x[0]).join(' ')+"'"));
console.log(o.slice(0,20).map(x=>x[0]+x[1].toFixed(3)).join(' '));
