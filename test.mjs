import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
for(const m of html.matchAll(/<script[^>]*>(.*?)<\/script>/gs)) new vm.Script(m[1]);
const {marker,track,measure,gray}=vm.runInNewContext(html.split('<script id="engine">')[1].split('</script>')[0]+';({marker,track,measure,gray})');
assert.equal(gray([100,100,100,255])[0],100);
const W=180,H=80;
const image=(dx,dy,shake,light=0)=>{
  const data=new Uint8Array(W*H).fill(30+light);
  for(const [cx,cy] of [[43+dx+shake,40+dy],[135+shake,40]]){
    for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++){
      const i=(cy+y)*W+cx+x;
      data[i]=Math.round(122+light+45*Math.sin(x*.47)+40*Math.cos(y*.37)+29*Math.sin((x+y)*.69));
    }
  }
  return data;
};
const first=image(0,0,0);
assert.throws(()=>marker(first,W,H,4,10));
assert.throws(()=>marker(first,W,H,89,40));
const a=marker(first,W,H,43,40),b=marker(first,W,H,135,40);
assert.equal(track(a,new Uint8Array(W*H)),null);
let maxError=0;
const rows=[];
for(let i=0;i<=240;i++){
  const t=i/30,dx=Math.round(6*Math.sin(2*Math.PI*5*t)),dy=Math.round(3*Math.sin(2*Math.PI*3*t));
  const f=image(dx,dy,Math.round(4*Math.sin(2*Math.PI*t)),i%9);
  const p=track(a,f),q=track(b,f);
  assert(p&&q);
  rows.push({t,x:p.x-q.x,y:p.y-q.y});
  maxError=Math.max(maxError,Math.abs(p.x-q.x-dx),Math.abs(p.y-q.y-dy));
}
assert(maxError<0.1);
assert.equal(measure(rows,'x').freq,5);
assert.equal(measure(rows,'y').freq,3);
assert.equal(measure(rows.slice(0,10),'x').freq,null);
assert.equal(measure(rows.map(r=>({...r,x:0})),'x').freq,null);
assert.equal(measure(rows.slice(0,50).concat(rows.slice(80)),'x').freq,null);
assert.equal(measure([rows[0],rows[0]],'x'),null);
for(const rate of [24,30,60])for(const hz of [1.25,3.5,7,9]){
  const data=Array.from({length:rate*8+1},(_,i)=>{
    const t=(i+.14*Math.sin(i))/rate;
    return {t,x:100+2*Math.sin(t*hz*2*Math.PI)+.12*Math.cos(43*t)};
  });
  const stats=measure(data,'x');
  assert(Math.abs(stats.freq-hz)<.04);
  assert(Math.abs(stats.rms-Math.SQRT2)<.04);
}
console.log('Passed 241 synthetic frame pairs and 12 jittered frequency trials.');
console.log('Max error on integer shifts:', maxError.toFixed(4),'px');
