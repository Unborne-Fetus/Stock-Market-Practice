const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8').replace(/\nboot\(\);\s*$/,'');
const chartPaths=vm.runInNewContext(source+'\nchartPaths;', {document:{getElementById:()=>({})}});
const plot={x:i=>i,y:n=>n};
const commands=(result,key)=>result[key].join(' ');
test('a chart separately colors consecutive gains, losses and flat changes',()=>{
  const result=chartPaths([10,12,13,11,11,14,12],plot);
  assert.equal(commands(result,'gain'),'M0.00 10.00 L1.00 12.00 L2.00 13.00 M4.00 11.00 L5.00 14.00');
  assert.equal(commands(result,'loss'),'M2.00 13.00 L3.00 11.00 M5.00 14.00 L6.00 12.00');
  assert.equal(commands(result,'flat'),'M3.00 11.00 L4.00 11.00');
});
test('missing observations break the path; the benchmark has a separate neutral trace',()=>{
  const values=[10,12,null,20,18,NaN,30,28];
  const result=chartPaths(values,plot);
  assert.equal(commands(result,'loss'),'M3.00 20.00 L4.00 18.00 M6.00 30.00 L7.00 28.00');
  const benchmark=chartPaths(values,plot,true);
  assert.deepEqual(Object.keys(benchmark),['benchmark']);
  assert.equal(commands(benchmark,'benchmark'),'M0.00 10.00 L1.00 12.00 M3.00 20.00 L4.00 18.00 M6.00 30.00 L7.00 28.00');
  assert.deepEqual(Object.keys(chartPaths([null,10,undefined,5],plot)),[]);
});
