const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../app.js'),'utf8').replace(/\nboot\(\);\s*$/,'');
function fixture(){
  function node(){
    return {children:[],attrs:{},value:'',hidden:false,dataset:{},onchange:null,
      append(...args){for(const n of args){this.children.push(n);n.parent=this}},
      prepend(n){if(n.parent)n.parent.children=n.parent.children.filter(x=>x!==n);this.children.unshift(n);n.parent=this},
      replaceChildren(...args){this.children=[];this.append(...args)},
      setAttribute(k,v){this.attrs[k]=v},
      dispatchEvent(e){if(e.type==='change')this.onchange?.(e)},
      focus(){this.focused=true}
    };
  }
  const names=['trade','market','crypto','bonds','class'];
  const tabs=names.map(tab=>Object.assign(node(),{dataset:{tab}}));
  const els=new Map(),$=id=>{if(!els.has(id))els.set(id,node());return els.get(id)};
  const document={getElementById:$,querySelectorAll:()=>tabs,createElement:node};
  let hash='#page-trade';
  const location={get hash(){return hash},set hash(x){hash=x.startsWith('#')?x:'#'+x}};
  const ctx=vm.createContext({document,location,window:{matchMedia:()=>({matches:false})},Event:class{constructor(type){this.type=type}},rowsOutput:[]});
  vm.runInContext(source+"\nrows=(id,data)=>{rowsOutput.splice(0,rowsOutput.length,...data.map(x=>x[0]))};renderResearchQuote=()=>{};globalThis.api={syncTabs,researchAsset,selectTab,renderMarket};",ctx);
  const chartChanges=[];
  $('historySymbol').onchange=()=>chartChanges.push($('historySymbol').value);
  return {api:ctx.api,location,$,tabs,chartChanges,list:()=>Array.from(ctx.rowsOutput),symbols:()=>$('historySymbol').children.map(n=>n.value)};
}
test('asset routes scope both picker and quote list, remember each selection and preserve Congress',()=>{
  const f=fixture();
  f.api.syncTabs();
  assert.equal(f.symbols().length,75);
  assert.ok(f.list().includes('SPY'));
  assert.ok(!f.list().includes('BTC')&&!f.list().includes('BND'));
  f.location.hash='#page-crypto';f.api.syncTabs();
  assert.equal(f.tabs[2].attrs['aria-selected'],'true');
  assert.deepEqual(f.list(),f.symbols());
  assert.equal(f.symbols().length,10);
  assert.ok(f.list().includes('BTC')&&!f.list().includes('BND'));
  assert.equal(f.$('historySymbol').value,'BTC');
  assert.equal(f.$('asset-workspace').parent,f.$('page-crypto'));
  assert.equal(f.$('congress-details').hidden,true);
  f.api.researchAsset('SOL');assert.equal(f.chartChanges.at(-1),'SOL');
  f.api.researchAsset('TIP');
  assert.equal(f.location.hash,'#page-bonds');
  assert.equal(f.chartChanges.at(-1),'TIP');
  assert.equal(f.symbols().length,11);
  assert.ok(f.list().includes('BND')&&!f.list().includes('BTC'));
  assert.equal(f.$('asset-workspace').parent,f.$('page-bonds'));
  f.api.selectTab('crypto');
  assert.equal(f.$('historySymbol').value,'SOL');
  f.location.hash='#page-congress';f.api.syncTabs();
  assert.equal(f.location.hash,'#page-congress');
  assert.equal(f.tabs[1].attrs['aria-selected'],'true');
  assert.equal(f.$('congress-details').open,true);
  assert.equal(f.$('congress-details').hidden,false);
  assert.equal(f.$('asset-workspace').parent,f.$('page-market'));
  assert.equal(f.$('historySymbol').value,'AAPL');
});
