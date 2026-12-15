// Grid search for the best plan of a sliders mission. usage: node tools/calibrate.js assets/sims/<file> m2|ch [seeds]
const [file, which, n] = process.argv.slice(2);
global.SIMKIT={run:c=>{global.C=c}};require(require('path').resolve(file));
const sp = which==='ch'?C.challenge:C.missions[+which[1]-1];
const R=(s)=>{let a=s;const f=()=>{a=(a*16807)%2147483647;return a/2147483647};for(let i=0;i<8;i++)f();return f};
for(let t=0;t<(+n||1);t++){const ctx=sp.setup?sp.setup(R(1000+t*7919)):{};
 const g=sp.controls.map(c=>c.options?c.options.map(o=>isNaN(+o[0])?o[0]:+o[0]):(()=>{const n=Math.min(c.grid||9,Math.round((c.max-c.min)/(c.step||1))+1);return Array.from({length:n},(_,i)=>+(c.min+(c.max-c.min)*i/Math.max(1,n-1)).toFixed(4))})());
 let best=null,bk,worst=null,all=[];
 (function r(i,cur){if(i==g.length){const m=sp.model(cur,ctx);if(m.valid===false)return;all.push(m.metric);if(best==null||(sp.goal==='max'?m.metric>best:m.metric<best)){best=m.metric;bk=JSON.stringify(cur)}if(worst==null||(sp.goal==='max'?m.metric<worst:m.metric>worst))worst=m.metric;return}for(const x of g[i]){cur[sp.controls[i].id]=x;r(i+1,cur)}})(0,{});
 const def=sp.model(Object.fromEntries(sp.controls.map(c=>[c.id,c.value])),ctx).metric;
 console.log('best',best.toFixed(2),bk,'worst',worst.toFixed(2),'default',def.toFixed(2), ctx.note?ctx.note.slice(0,30):'');}
