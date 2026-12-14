// Fixture độc lập: rank dài trên ledger đã QA, z prior cố định và các nhãn mới.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
globalThis.fetch=async()=>{throw Error('NETWORK_DISABLED_LOCAL_TEST')};
const {PineTS}=require('pinets');
const [sourceFile,ledgerFile]=process.argv.slice(2);
if(!sourceFile||!ledgerFile)throw Error('Cần source.pine và ledger.csv local');
const source=fs.readFileSync(sourceFile,'utf8'),lines=source.split('\n');
function block(head){let a=lines.findIndex(l=>l.startsWith(head));if(a<0)throw Error('Thiếu '+head);let b=a+1;while(b<lines.length&&(/^\s/.test(lines[b])||!lines[b].trim()))b++;return lines.slice(a,b).join('\n');}
function same(a,b){return (a==null||Number.isNaN(a))&&(b==null||Number.isNaN(b))||Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-8||a===b;}
const day=86400000,candle=i=>({open:1,high:1,low:1,close:1,volume:0,openTime:Date.UTC(2020,0,1)+i*day,closeTime:Date.UTC(2020,0,2)+i*day-1});
(async()=>{
 const raw=fs.readFileSync(ledgerFile,'utf8').trim().split(/\r?\n/).map(l=>l.split(',')),heads=raw.shift();
 const vals=raw.map(row=>{const r=Object.fromEntries(heads.map((k,j)=>[k,row[j]]));const y=['y1','y2','y3','y5','y7','y10'].map(k=>r.accepted==='1'&&r[k]!==''?Number(r[k]):null);return [...y,y.every(x=>x!=null)?(y[1]+y[3]+y[5])/3:null,y.every(x=>x!=null)?(y[0]+y[1])/2:null];});
 let stm=[],checks=0;
 for(const index of [755,1259,2519,2520,3000,vals.length-1])for(let j=0;j<8;j++){
  const xs=vals.slice(Math.max(0,index-2520),index+1).map(v=>v[j]);
  stm.push(`array<string> ss${index}_${j}=str.split(${JSON.stringify(xs.map(x=>x==null?'':String(x)).join(','))},",")\narray<float> vs${index}_${j}=array.new_float()\nfor k=0 to array.size(ss${index}_${j})-1\n    array.push(vs${index}_${j},str.tonumber(array.get(ss${index}_${j},k)))\nHistory h${index}_${j}=f_fixture(vs${index}_${j})`);
  for(const n of [252,756,1260,2520]){
   let wanted=null,value=vals[index][j];if(index>=n&&value!=null){const prev=vals.slice(index-n,index).map(v=>v[j]).filter(x=>x!=null);if(prev.length>=n*.9)wanted=100*(prev.filter(x=>x<value-1e-10).length+.5*prev.filter(x=>Math.abs(x-value)<=1e-10).length)/prev.length;}
   stm.push(`if not equal500(f_rank(h${index}_${j},f_tail(h${index}_${j},0),${n},1),${wanted==null?'float(na)':wanted})\n    runtime.error("Rank500 ${index}/${j}/${n}")`);checks++;
  }
 }
 const base='//@version=6\nindicator("Fixture500")\nconst float EPS=0.0000000001\nconst float REF_COVERAGE=0.90\n'+['type History','f_fixture(','f_tail(','f_rank('].map(block).join('\n')+'\nequal500(float a,float b)=>\n    (na(a) and na(b)) or (not na(a) and not na(b) and math.abs(a-b)<=0.00000001)\n';
 let engine=new PineTS([candle(0)],'TVC:VN10Y','D',1);await engine.run(base+stm.join('\n')+'\nplot(1,"done")');
 const zCases=[{name:'đủ252',missing:0},{name:'đúng227',missing:25},{name:'thiếu226',missing:26},{name:'sigma0',missing:0,flat:true}];
 let zChecks=0;
 for(const test of zCases){const n=360,ys=Array.from({length:n},(_,i)=>i>=100&&i<100+test.missing?null:test.flat?4:2+.3*Math.sin(i/11));
  const pine='//@version=6\nindicator("Z500")\n'+block('v5_z(')+`\nfloat x=bar_index>=100 and bar_index<${100+test.missing} ? na : ${test.flat?'4.0':'2+0.3*math.sin(bar_index/11.0)'}\nplot(v5_z(x),"z")`;
  engine=new PineTS(Array.from({length:n},(_,i)=>candle(i)),'TVC:VN10Y','D',n);const ctx=await engine.run(pine),out=ctx.plots.z.data;
  for(let i=0;i<n;i++){let want=null;const prev=ys.slice(Math.max(0,i-252),i).filter(x=>x!=null);if(i>=252&&ys[i]!=null&&prev.length>=227){const mean=prev.reduce((a,b)=>a+b,0)/prev.length;const variance=Math.max(0,prev.reduce((a,b)=>a+b*b,0)/prev.length-mean*mean);if(variance>0)want=(ys[i]-mean)/Math.sqrt(variance);}if(!same(out[i].value,want))throw Error(`Z500 ${test.name} bar${i}: ${out[i].value} != ${want}`);zChecks++;}
 }
 const legacy=fs.readFileSync(path.join(__dirname,'legacy_selftests_500.pine'),'utf8');
 const prefix=source.slice(0,source.indexOf('v5_selftests() =>'));
 engine=new PineTS([candle(0)],'TVC:VN10Y','D',1);
 const legacyCtx=await engine.run(prefix+'\nv5_offline_legacy()=>\n    int localCount=0\n'+legacy+'\n    localCount\nplot(v5_offline_legacy(),"offline")\nplot(v5b_line(V5RCase.new(false,0,0,0,5,3.0))=="THIẾU" ? 1:0,"missingMask")');
 const offlineLegacyChecks=legacyCtx.plots.offline.data[0].value;
 if(offlineLegacyChecks!==35)throw Error('Thiếu fixture chuyển offline');
 if(legacyCtx.plots.missingMask.data[0].value!==1)throw Error('Thiếu phải che mean và counters');
 const result={passed:true,sourceSHA256:crypto.createHash('sha256').update(source).digest('hex'),ledgerSHA256:crypto.createHash('sha256').update(fs.readFileSync(ledgerFile)).digest('hex'),offlineLegacyChecks,missingMaskChecks:1,rankChecks:checks,rankWindows:[252,756,1260,2520],rankSamples:[755,1259,2519,2520,3000,vals.length-1],series:8,zChecks,zCases:zCases.map(x=>x.name),limitation:'PineTS local, không thay TradingView. Ledger chỉ đọc local; không được kèm feed vào Git.'};
 const dir=process.env.YCL_TEST_OUTPUT||path.join(__dirname,'.results','500');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'new500-fixtures.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
