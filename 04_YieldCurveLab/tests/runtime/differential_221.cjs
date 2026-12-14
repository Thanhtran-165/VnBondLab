// So sánh từng bar bằng dữ liệu giả; chỉ sửa adapter/input trong bộ nhớ.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const resultDir=process.env.YCL_TEST_OUTPUT || path.join(__dirname,'.results');
fs.mkdirSync(resultDir,{recursive:true});
globalThis.fetch=async()=>{throw Error('NETWORK_DISABLED_LOCAL_TEST')};
const {PineTS}=require('pinets');
const N=2605,day=86400000,base=Date.UTC(2018,0,1),ids=['01','02','03','05','07','10'];
function y(i,j){
 if(i===1000||(i>=1400&&i<=1407)||i===2598)return NaN;
 const phase=Math.floor(i/400)%3===1?j*Math.PI/3:0;
 let x=2+j*.2+.22*Math.sin(i*2*Math.PI/80+phase);
 if(i>=1200&&i<=1204)x+=.6;
 if(i>=1700&&i<=1702&&j===0)x+=.4;
 return x;
}
const data=Array.from({length:N},(_,i)=>{const v=y(i,5);return {open:v,high:y(i,0),low:y(i,1),close:y(i,2),volume:y(i,3),hl2:y(i,4),openTime:base+i*day,closeTime:base+(i+1)*day-1};});
// Sáu trường OHLCV làm sáu series tenor giả. HL2 không thể cấp trực tiếp vì engine tính lại,
// nên tenor 7Y lấy biểu thức độc lập từ bar_index trong mock.
const probes={ok:'bondOK ? 1:0',level:'f_tail(levels,0)',slope:'f_tail(slopes,0)',belly:'f_tail(bellies,0)',rank252:'f_rank(levels,f_tail(levels,0),REF,1)',rank756:'f_rank(levels,f_tail(levels,0),LONG_REF,1)',levelD20:'f_delta(levels,20)',coverage:'f_valid_count(levels,61,0)',historySize:'array.size(levels)',outcomesSize:'array.size(outcomes)',episodesSize:'array.size(episodes)'};
for(let j=0;j<6;j++)for(const h of [1,5,20,60])probes[`d${h}_${j}`]=`array.get(delta${h},${j})`;
for(let j=0;j<3;j++){
 for(const n of ['group5','group20','states','runs','groupStates','groupRuns'])probes[`${n}_${j}`]=`array.get(${n},${j})`;
 for(const n of ['startIndex','sourceDate','state','entered','overlapSkipped','invalid'])probes[`ep${j}_${n}`]=`array.size(episodes)>${j} ? array.get(episodes,${j}).${n} : na`;
}
for(const span of [2,6,11,21,61])probes['cover'+span]=`f_valid_count(levels,${span},0)`;
probes.clockTail='f_tail_int(clock,60)';probes.stateHistoryTail='f_tail_int(stateHistory,20)';
for(let i=0;i<63;i++)for(const kind of ['n','sum'])probes[`o${i}_${kind}`]=`array.size(outcomes)>${i} ? ${kind==='n'?'array.size':'array.sum'}(array.get(outcomes,${i}).changes) : na`;
for(let i=0;i<63;i++)probes[`o${i}_tail`]=`array.size(outcomes)>${i} and array.size(array.get(outcomes,${i}).changes)>0 ? array.get(array.get(outcomes,${i}).changes,array.size(array.get(outcomes,${i}).changes)-1) : na`;
for(let i=0;i<63;i++)for(const period of ['early','late'])for(const kind of ['n','sum'])probes[`o${i}_${period}_${kind}`]=`array.size(outcomes)>${i} ? ${kind==='n'?'array.size':'array.sum'}(array.get(outcomes,${i}).${period}) : na`;
probes.signedBelly='f_tail(signedBellies,0)';
probes.signedBellyD20='f_bp_difference(signedBellies,20)';
probes.frontSlope='100*(f_tail(array.get(bond,3).values,0)-f_tail(array.get(bond,1).values,0))/3';
probes.backSlope='100*(f_tail(array.get(bond,5).values,0)-f_tail(array.get(bond,3).values,0))/5';
probes.slopeRank='f_rank(slopes,f_tail(slopes,0),REF,1)';
probes.bellyRank='f_rank(bellies,f_tail(bellies,0),REF,1)';
const score='f_pressure_ref(levels,slopes,bellies,f_tail(levels,0),f_tail(slopes,0),f_tail(bellies,0),1)';
const oldNow='f_pressure_ref(levels,slopes,bellies,f_tail(levels,0),f_tail(slopes,0),f_tail(bellies,0),21)';
const oldOld='f_pressure_ref(levels,slopes,bellies,f_tail(levels,20),f_tail(slopes,20),f_tail(bellies,20),21)';
probes.score=score;probes.oldRefNow=oldNow;probes.oldRefOld=oldOld;
probes.scoreD20=`${score}-${oldOld}`;
probes.valueEffect=`${oldNow}-${oldOld}`;
probes.referenceEffect=`${score}-${oldNow}`;
function mockSource(source,view){
 const ring=source.includes('type History');
 // Giá giả tính inline trong Pine, không phụ thuộc request.security.
 const mock=`mock(int j) =>\n    bool missing = bar_index == 1000 or (bar_index >= 1400 and bar_index <= 1407) or bar_index == 2598\n    float phase = int(math.floor(bar_index/400))%3 == 1 ? j*math.pi/3 : 0\n    float v = missing ? na : 2+j*0.2+0.22*math.sin(bar_index*2*math.pi/80+phase)\n    v += bar_index >= 1200 and bar_index <= 1204 ? 0.6 : 0\n    v += bar_index >= 1700 and bar_index <= 1702 and j == 0 ? 0.4 : 0\n    int t = bar_index == 1900 ? time-86400000 : time\n    [v,t,time_close,v[1],time[1],time_close[1]]\n`;
 let count=0;
 source=source.replace(/^.*= request.security\("TVC:VN(\d+)Y".*$/gm,(line,n)=>{count++;return line.slice(0,line.indexOf('=')+1)+` mock(${ids.indexOf(n)})`;});
 if(count!==6)throw Error(`Mock adapter expected6, got${count}`);
 source=source.replace('// SOURCE ADAPTER',mock+'// SOURCE ADAPTER');
 source=source.replace('input.string("Báo cáo", "Chế độ bằng chứng"',`input.string("${view}", "Chế độ bằng chứng"`);
 source+='\n'+Object.entries(probes).map(([k,e])=>{if(ring&&k==='historySize')e='levels.count';if(ring&&/^cover\d+$/.test(k))e=`f_coverage(acceptedPrefix,processedSlots,${k.slice(5)})`;const d=k.match(/^d(1|60)_(\d)$/);if(ring&&d)e=`f_delta_covered(array.get(bond,${d[2]}).values,${d[1]},coverage${d[1]})`;return `plot(${e},"D_${k}")`;}).join('\n');
 return source;
}
function equal(a,b){return a==null&&b==null || Number.isNaN(a)&&Number.isNaN(b) || typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<=1e-8 || a===b;}
let activeEngine;
(async()=>{
 const files=process.argv.slice(2);if(files.length!==2)throw Error('Expected baseline and candidate paths');
 const report={bars:N,sourceHashes:files.map(f=>({file:path.basename(f),bytes:fs.statSync(f).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')})),views:[]};
 for(const view of ['Báo cáo','Nghiên cứu']){
  const runs=[];
  for(const file of files){activeEngine=new PineTS(data,'TVC:VN10Y','D',N);const ctx=await activeEngine.run(mockSource(fs.readFileSync(file,'utf8'),view));const traces=Object.fromEntries(Object.keys(probes).map(k=>[k,ctx.plots['D_'+k].data.map(v=>v.value)]));runs.push(traces);}
  const diff=[];for(const k of Object.keys(probes)){if(runs[0][k].length!==N||runs[1][k].length!==N)throw Error('Truncated trace '+k);for(let i=0;i<N;i++)if(!equal(runs[0][k][i],runs[1][k][i])){diff.push({metric:k,bar:i,before:runs[0][k][i],after:runs[1][k][i]});if(diff.length>=30)break;}}
  const counts=runs.map(r=>r.states_1.reduce((a,s)=>(a[s]=(a[s]||0)+1,a),{}));
  report.views.push({view,metrics:Object.keys(probes).length,comparisons:N*Object.keys(probes).length,differences:diff,stateCounts:counts,tail:runs.map(r=>Object.fromEntries(Object.entries(r).filter(([k])=>!k.startsWith('o')).map(([k,v])=>[k,v.at(-1)])))});
  if(process.env.YCL_WRITE_TRACES==='1')fs.writeFileSync(path.join(resultDir,view==='Báo cáo'?'report':'research')+'-traces.json',JSON.stringify(runs));
 }
 report.passed=report.views.every(v=>v.differences.length===0);
 fs.writeFileSync(path.join(resultDir,'results.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({passed:report.passed,bars:N,metricsPerView:Object.keys(probes).length,comparisons:report.views.reduce((n,v)=>n+v.comparisons,0),differences:report.views.reduce((n,v)=>n+v.differences.length,0),report:path.join(resultDir,'results.json')},null,2));
 if(!report.passed)process.exitCode=1;
})().catch(e=>{fs.writeFileSync(path.join(resultDir,'transpiled-failure.js'),String(activeEngine?.transpiledCode));console.error(e.stack);process.exitCode=1});
