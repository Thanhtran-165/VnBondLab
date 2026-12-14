// So sánh từng bar bằng dữ liệu giả; chỉ sửa adapter/input trong bộ nhớ.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const resultDir=process.env.YCL_TEST_OUTPUT || path.join(__dirname,'.results','500');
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
const probes={nativeTestsComplete:'testCount == EXPECTED_TESTS ? 1:0',ok:'bondOK ? 1:0',level:'f_tail(levels,0)',slope:'f_tail(slopes,0)',belly:'f_tail(bellies,0)',rank252:'f_rank(levels,f_tail(levels,0),REF,1)',rank756:'f_rank(levels,f_tail(levels,0),LONG_REF,1)',levelD20:'f_delta(levels,20)',coverage:'f_valid_count(levels,61,0)',historySize:'array.size(levels)',outcomesSize:'array.size(outcomes)',episodesSize:'array.size(episodes)'};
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
function mockSource(source,view,selectedProbes=probes,retainRenderHistory=false){
 if(retainRenderHistory)source=source.replace(/bool v4StoreRender = [^\n]*/,'bool v4StoreRender = true');
 const ring=source.includes('type History');
 // Giá giả tính inline trong Pine, không phụ thuộc request.security.
 const mock=`mock(int j) =>\n    bool missing = bar_index == 1000 or (bar_index >= 1400 and bar_index <= 1407) or bar_index == 2598\n    float phase = int(math.floor(bar_index/400))%3 == 1 ? j*math.pi/3 : 0\n    float v = missing ? na : 2+j*0.2+0.22*math.sin(bar_index*2*math.pi/80+phase)\n    v += bar_index >= 1200 and bar_index <= 1204 ? 0.6 : 0\n    v += bar_index >= 1700 and bar_index <= 1702 and j == 0 ? 0.4 : 0\n    int t = bar_index == 1900 ? time-86400000 : time\n    [v,t,time_close,v[1],time[1],time_close[1]]\n`;
 let count=0;
 source=source.replace(/^.*= request.security\("TVC:VN(\d+)Y".*$/gm,(line,n)=>{count++;return line.slice(0,line.indexOf('=')+1)+` mock(${ids.indexOf(n)})`;});
 if(count!==6)throw Error(`Mock adapter expected6, got${count}`);
 source=source.replace('// SOURCE ADAPTER',mock+'// SOURCE ADAPTER');
 let viewInputs=0;
 source=source.replace(/input\.string\("Báo cáo", "(Chế độ bằng chứng|Chế độ xem)"/g,(_,label)=>{viewInputs++;return `input.string("${view}", "${label}"`;});
 if(viewInputs!==1)throw Error(`Expected one view input, got ${viewInputs}`);
 source+='\n'+Object.entries(selectedProbes).map(([k,e])=>{if(ring&&k==='historySize')e='levels.count';if(ring&&/^cover\d+$/.test(k))e=`f_coverage(acceptedPrefix,processedSlots,${k.slice(5)})`;const d=k.match(/^d(1|60)_(\d)$/);if(ring&&d)e=`f_delta_covered(array.get(bond,${d[2]}).values,${d[1]},coverage${d[1]})`;return `plot(${e},"D_${k}")`;}).join('\n');
 return source;
}
function equal(a,b){const missing=x=>x==null||Number.isNaN(x);return missing(a)&&missing(b)||typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<=1e-8||a===b;}
// Chỉ bù đúng 1 ULP tại mép nominal tolerance của group5/20; KHÔNG áp dụng state/run/Episode/outcome.
function groupUlp(a,b){const x=Math.max(Math.abs(a),Math.abs(b));return x===0?Number.MIN_VALUE:Math.max(Number.MIN_VALUE,Math.pow(2,Math.floor(Math.log2(x))-52));}
function compareMetric(key,a,b){if(equal(a,b))return 0;if(/^group(5|20)_\d$/.test(key)&&Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-8+groupUlp(a,b))return 1;return -1;}
function precisionAudit(){return {count:0,maxDifferenceBp:0,maxUlpBp:0,byMetric:{}};}
function recordPrecision(x,key,a,b){x.count++;x.maxDifferenceBp=Math.max(x.maxDifferenceBp,Math.abs(a-b));x.maxUlpBp=Math.max(x.maxUlpBp,groupUlp(a,b));x.byMetric[key]=(x.byMetric[key]||0)+1;}
// Fixture độc lập dùng chính phần thân helper của candidate, không chép lại thuật toán Pine.
async function runHelperFixtures(source){
 const names=['num','f_quantile7','f_rate3','f_extreme_means','f_shape','f_public_breadth_text','f_public_gap'];
 const lines=source.split('\n');
 const helpers=names.map(name=>{const start=lines.findIndex(x=>x.startsWith(name+'('));if(start<0)throw Error('Missing helper '+name);let end=start+1;while(end<lines.length&&(/^[ \t]/.test(lines[end])||lines[end].trim()===''))end++;return lines.slice(start,end).join('\n');}).join('\n');
 const fixtures=[],statements=[];
 function probe(name,expression,expected){fixtures.push({name,expected});statements.push(`plot(${expression},"U_${name}")`);}
 const quantiles=[['empty','array.new_float()', [null,null,null]],['single','array.from(4.0)',[4,4,4]],['pair','array.from(0.0,10.0)',[2.5,5,7.5]],['unsorted','array.from(100.0,-4.0,0.0,4.0,-100.0)',[-4,0,4]],['even','array.from(0.0,10.0,20.0,30.0)',[7.5,15,22.5]],['ties','array.from(0.0,0.0,10.0,10.0)',[0,5,10]],['three','array.from(1.0,2.0,10.0)',[1.5,2,6]],['negative','array.from(-8.0,-4.0,-2.0,-1.0)',[-5,-3,-1.75]]];
 for(const [name,xs,expected] of quantiles)for(const [i,p] of [.25,.5,.75].entries())probe(`q_${name}_${i}`,`f_quantile7(${xs},${p})`,expected[i]);
 for(const [name,p,expected] of [['min',0,0],['max',1,10],['lowInvalid',-.1,null],['highInvalid',1.1,null]])probe('q_'+name,`f_quantile7(array.from(0.0,10.0),${p})`,expected);
 for(const [i,[xs,expected]] of [['array.from(-6.0,-5.0,0.0,5.0,6.0)',[40,20,40]],['array.from(-5.0,5.0)',[50,0,50]],['array.from(0.0,0.0)',[0,100,0]],['array.from(-5.0)',[100,0,0]],['array.new_float()',[null,null,null]]].entries()){
  statements.push(`[rd${i},ri${i},ru${i}] = f_rate3(${xs},5.0)`);
  for(const [j,n] of ['rd','ri','ru'].entries())probe(`rate${i}_${j}`,n+i,expected[j]);
 }
 for(const [i,[xs,expected]] of [['array.from(-100.0,-4.0,0.0,4.0,100.0)',[25,-25]],['array.from(-10.0,20.0)',[20,-10]],['array.from(4.0)',[null,null]],['array.new_float()',[null,null]],['array.from(1.0,1.0,1.0)',[1,1]],['array.from(0.0,1.0,2.0,100.0)',[103/3,1]],['array.from(0.0,0.0,6.0)',[3,0]]].entries()){
  statements.push(`[emin${i},emax${i}] = f_extreme_means(${xs})`);
  probe(`extreme${i}_min`,'emin'+i,expected[0]);probe(`extreme${i}_max`,'emax'+i,expected[1]);
 }
 for(const [i,[v,expected]] of [['-1.0','ĐẢO NGƯỢC'],['0.0','PHẲNG'],['1.0','DỐC LÊN'],['float(na)','CHƯA ĐỦ']].entries())probe('shape'+i,`f_shape(${v}) == "${expected}" ? 1:0`,1);
 for(const [i,[down,up,ready,expected]] of [[1,0,'true','1/6 kỳ hạn giảm từ 5 bp'],[0,2,'true','2/6 kỳ hạn tăng từ 5 bp'],[0,0,'true','Cả 6 kỳ hạn đổi dưới 5 bp'],[2,1,'true','1/6 tăng, 2/6 giảm từ 5 bp'],[0,0,'false','chưa đủ dữ liệu']].entries())probe('publicBreadth'+i,`f_public_breadth_text(${down},${up},${ready},5.0) == "${expected}" ? 1:0`,1);
 for(const [i,[slope,ready,expected]] of [['0.0','true','10 năm ngang 2 năm'],['0.721','true','10 năm cao hơn 2 năm 72,1 bp'],['-0.721','true','10 năm thấp hơn 2 năm 72,1 bp'],['0.0','false','chưa đủ dữ liệu']].entries())probe('publicGap'+i,`f_public_gap(${slope},${ready}) == "${expected}" ? 1:0`,1);
 statements.push('array<float> untouched = array.from(100.0,-4.0,0.0,4.0,-100.0)','float discardQ = f_quantile7(untouched,0.5)','[discardMin,discardMax] = f_extreme_means(untouched)');
 probe('inputFirst','array.get(untouched,0)',100);probe('inputLast','array.get(untouched,4)',-100);
 const code='//@version=6\nindicator("Fixture NEW3.1 helpers")\n'+helpers+'\n'+statements.join('\n');
 const ctx=await new PineTS([{open:1,high:1,low:1,close:1,volume:0,openTime:base,closeTime:base+day-1}],'TVC:VN10Y','D',1).run(code);
 const cases=fixtures.map(f=>{const raw=ctx.plots['U_'+f.name].data[0].value;const actual=Number.isNaN(raw)?null:raw;return {...f,actual,passed:equal(actual,f.expected)};});
 const result={passed:cases.every(c=>c.passed),checks:cases.length,cases};
 fs.writeFileSync(path.join(resultDir,'helper-fixtures.json'),JSON.stringify(result,null,2));
 if(!result.passed)throw Error('NEW3.1 helper fixture failed: '+cases.filter(c=>!c.passed).map(c=>c.name).join(','));
 return result;
}
// Fixture NEW3.1 có expected khai báo độc lập, dùng nguyên helper candidate.
async function run31Fixtures(source){
 const lines=source.split('\n');
 function extract(head){const start=lines.findIndex(x=>x.startsWith(head));if(start<0)throw Error('Missing block '+head);let end=start+1;while(end<lines.length&&(/^[ \t]/.test(lines[end])||lines[end].trim()===''))end++;return lines.slice(start,end).join('\n');}
 const names=['num(','f_public_evidence_status(','f_fixture(','f_tail(','f_rank(','f_tenor_rank_pair(','f_level_parts(','f_concentration(','f_median_direction(','f_persistence(','f_threshold_agreement(','currentConfirmed(','f_public_summary(','f_public_evidence('];
 const helpers=extract('type History')+'\n'+names.map(extract).join('\n');
 const stm=[],cases=[];
 function check(name,expr,expected){cases.push({name,expected});stm.push(`plot(${expr},"V_${name}")`);}
 function text(name,expr,expected){check(name,`${expr} == ${JSON.stringify(expected)} ? 1:0`,1);}
 // Sáu cửa sổ prior cố định 1..756; current được gán riêng để phát hiện offset0.
 for(const [j,value] of [0,126,378,630,756,10000].entries()){
  stm.push(`array<float> rank${j} = array.new_float()`,'for i = 1 to 756',`    array.push(rank${j},float(i))`,`array.push(rank${j},${value}.0)`,`[r252_${j},r756_${j}] = f_tenor_rank_pair(f_fixture(rank${j}),${value}.0)`);
  const prior252=value<505?0:value>756?100:100*(value-505+.5)/252;
  const prior756=value<1?0:value>756?100:100*(value-1+.5)/756;
  check('rank252_tenor'+j,'r252_'+j,prior252);check('rank756_tenor'+j,'r756_'+j,prior756);
 }
 for(const [j,[size,missing,start,e252,e756,value]] of [[757,0,0,50,50,'4.0'],[252,0,0,null,null,'4.0'],[253,0,0,50,null,'4.0'],[757,25,504,50,50,'4.0'],[757,26,504,null,50,'4.0'],[757,75,0,50,50,'4.0'],[757,76,0,50,null,'4.0'],[757,0,0,null,null,'float(na)']].entries()){
  stm.push(`array<float> tie${j}=array.new_float(${size},4.0)`);
  if(missing)stm.push(`for i = ${start} to ${start+missing-1}`,`    array.set(tie${j},i,float(na))`);
  stm.push(`[t252_${j},t756_${j}] = f_tenor_rank_pair(f_fixture(tie${j}),${value})`);
  check('rankMissing252_'+j,'t252_'+j,e252);check('rankMissing756_'+j,'t756_'+j,e756);
 }
 const levelCases=[['-6.0,0.0,12.0',[-2,0,4,2]],['0.0,0.0,0.0',[0,0,0,0]],['3.0,3.0,3.0',[1,1,1,3]],['float(na),1.0,2.0',[null,null,null,null]],['1.0,float(na),2.0',[null,null,null,null]],['1.0,2.0,float(na)',[null,null,null,null]],['-3.0,-6.0,-9.0',[-1,-2,-3,-6]],['0.3,-0.6,0.9',[.1,-.2,.3,.2]]];
 for(const [j,[args,expected]] of levelCases.entries()){stm.push(`[p2_${j},p5_${j},p10_${j},pt_${j}] = f_level_parts(${args})`);for(const [i,n] of ['p2_','p5_','p10_','pt_'].entries())check('parts'+j+'_'+i,n+j,expected[i]);}
 const concentration=[['array.from(1.0,2.0,3.0,4.0,5.0,6.0)',[6/21,6,21,'10',1]],['array.from(-10.0,2.0,0.0,0.0,0.0,0.0)',[10/12,10,12,'1',1]],['array.from(10.0,-10.0,0.0,0.0,0.0,0.0)',[.5,10,20,'1/2',2]],['array.from(1.0,-1.0,1.0,-1.0,1.0,-1.0)',[1/6,1,6,'1/2/3/5/7/10',6]],['array.new_float(6,0.0)',[null,null,null,'—',0]],['array.from(1.0,2.0,3.0,4.0,5.0,float(na))',[null,null,null,'—',0]],['array.new_float(5,1.0)',[null,null,null,'—',0]],['array.new_float(7,1.0)',[null,null,null,'—',0]],['array.from(1.0,1.00000000005,0.0,0.0,0.0,0.0)',[1.00000000005/2.00000000005,1.00000000005,2.00000000005,'1/2',2]],['array.from(1.0,1.0000000002,0.0,0.0,0.0,0.0)',[1.0000000002/2.0000000002,1.0000000002,2.0000000002,'2',1]]];
 for(const [j,[xs,e]] of concentration.entries()){stm.push(`[cr${j},cm${j},cs${j},cl${j},ct${j}] = f_concentration(${xs})`);for(const [i,n] of ['cr','cm','cs'].entries())check('concentration'+j+'_'+i,n+j,e[i]);text('leaders'+j,'cl'+j,e[3]);check('ties'+j,'ct'+j,e[4]);}
 for(const [j,[v,e]] of [['-5.0','Giảm'],['5.0','Tăng'],['-4.9999','Đi ngang'],['4.9999','Đi ngang'],['0.0','Đi ngang'],['float(na)','Thiếu']].entries())text('direction'+j,`f_median_direction(${v},5)`,e);
 const periods=[['9,-10,20,10','Thiếu mẫu'],['20,-10,9,10','Thiếu mẫu'],['0,-10,0,10','Thiếu mẫu'],['10,float(na),10,5','Thiếu mẫu'],['10,-5,10,float(na)','Thiếu mẫu']];
 for(const [a,ta] of [[-5,'Giảm'],[0,'Đi ngang'],[5,'Tăng']])for(const [b,tb] of [[-5,'Giảm'],[0,'Đi ngang'],[5,'Tăng']])periods.push([`10,${a},10,${b}`,ta+'→'+tb]);
 for(const [j,[args,e]] of periods.entries())text('persistence'+j,`f_persistence(${args},5)`,e);
 for(const [j,[args,e]] of [['1,1,1,true','3/3 cùng nhãn'],['2,2,2,true','3/3 cùng nhãn'],['6,6,6,true','3/3 cùng nhãn'],['1,2,1,true','Nhãn đổi theo ngưỡng'],['0,1,1,true','Chưa đủ dữ liệu'],['1,0,1,true','Chưa đủ dữ liệu'],['1,1,0,true','Chưa đủ dữ liệu'],['1,1,1,false','Chưa đủ dữ liệu']].entries())text('agreement'+j,`f_threshold_agreement(${args})`,e);
 for(const [j,[args,e]] of [['0,100',0],['2,2',0],['2,3',1],['1,3',1]].entries())check('confirmed'+j,`currentConfirmed(${args}) ? 1:0`,e);
 const publicCases=[
 ['2,2','array.from(-5.0,0.0,0.0,0.0,0.0,0.0)','true','20 phiên: chỉ 1 năm giảm ≥5 bp'],
 ['3,1','array.from(0.0,5.0,0.0,0.0,0.0,0.0)','true','20 phiên: chỉ 2 năm tăng ≥5 bp'],
 ['1,1','array.from(-5.0,5.0,0.0,0.0,0.0,0.0)','true','20 phiên: 1/6 tăng, 1/6 giảm ≥5 bp'],
 ['1,1','array.new_float(6,0.0)','true','20 phiên: cả 6 kỳ hạn đổi <5 bp'],
 ['2,3','array.new_float(6,0.0)','true','20 phiên: cả 6 kỳ hạn đổi <5 bp'],
 ['1,3','array.new_float(6,0.0)','true','20 phiên: cả 6 kỳ hạn đổi <5 bp'],
 ['0,0','array.new_float()','false','Chưa đủ dữ liệu để kết luận'],
 ['1,1','array.from(0.0,0.0,0.0,0.0,0.0,-5.0)','true','20 phiên: chỉ 10 năm giảm ≥5 bp'],
 ['1,1','array.from(0.0,0.0,0.0,0.0,-5.0,-6.0)','true','20 phiên: 7/10 năm giảm ≥5 bp'],
 ['1,1','array.from(-5.0,-6.0,-7.0,0.0,0.0,0.0)','true','20 phiên: 3/6 kỳ hạn giảm ≥5 bp'],
 ['1,1','array.from(5.0,6.0,7.0,0.0,0.0,0.0)','true','20 phiên: 3/6 kỳ hạn tăng ≥5 bp'],
 ['0,0','array.new_float(5,0.0)','true','Chưa đủ dữ liệu để kết luận'],
 ['0,0','array.from(0.0,0.0,0.0,0.0,0.0,float(na))','true','Chưa đủ dữ liệu để kết luận']];
 for(const [j,[state,xs,ready,e]] of publicCases.entries())text('publicEvidence'+j,`f_public_evidence(${state},${xs},5,${ready})`,e);
 text('publicEvidenceDecimal','f_public_evidence(1,1,array.from(0.0,0.0,0.0,0.0,0.0,-2.5),2.5,true)','20 phiên: chỉ 10 năm giảm ≥2,5 bp');
 const statusCases=[['2,2,1,0,true','Chưa rõ hướng chung · giảm 1/6'],['2,3,4,0,true','Lợi suất giảm rộng (≥3 phiên) · giảm 4/6'],['1,3,1,0,true','Chưa có xu hướng rộng (≥3 phiên) · giảm 1/6'],['6,3,2,2,true','Các kỳ hạn đi hai hướng (≥3 phiên) · tăng 2/6, giảm 2/6'],['0,0,0,0,false','Chưa đủ dữ liệu'],['1,2,0,0,true','Chưa rõ hướng chung · 0/6 qua biên'],['3,3,0,4,true','Lợi suất tăng rộng (≥3 phiên) · tăng 4/6']];
 for(const [j,[args,e]] of statusCases.entries())text('publicStatus'+j,`f_public_evidence_status(${args})`,e);
 const code='//@version=6\nindicator("Fixture NEW3.1 riêng")\nconst int REF=252\nconst int LONG_REF=756\nconst float EPS=0.0000000001\nconst float REF_COVERAGE=0.90\n'+helpers+'\n'+stm.join('\n');
 const ctx=await new PineTS([{open:1,high:1,low:1,close:1,volume:0,openTime:base,closeTime:base+day-1}],'TVC:VN10Y','D',1).run(code);
 const results=cases.map(c=>{const raw=ctx.plots['V_'+c.name].data[0].value;const actual=Number.isNaN(raw)?null:raw;return {...c,actual,passed:equal(actual,c.expected)};});
 const result={passed:results.every(c=>c.passed),checks:results.length,cases:results};fs.writeFileSync(path.join(resultDir,'new31-fixtures.json'),JSON.stringify(result,null,2));
 if(!result.passed)throw Error('NEW3.1 fixture failed: '+results.filter(c=>!c.passed).map(c=>c.name).join(','));return result;
}
// Oracle độc lập bằng JavaScript; đầu vào duy nhất là ledger thật do người dùng cung cấp.
function oracle400Transition(states){
 const x={matrix:Array(36).fill(0),intervals:Array.from({length:6},()=>[]),recentEvents:[],candidateState:0,candidateRun:0,candidateStarted:0,candidateConfirmed:0,candidateFailed:0,candidateCensored:0,confirmedState:0,beforeConfirmed:0,confirmedStart:null,firstInterval:true,switches:0,returnsABA:0,returnOpportunities:0,firstIntervalsExcluded:0,missingIntervalsExcluded:0};let prior=0,run=0;
 states.forEach((state,i)=>{const slot=i+1;run=state===0?0:state===prior?run+1:1;prior=state;let event=0;
  if(x.candidateState>0&&state!==x.candidateState&&x.candidateRun<3)x[state===0?'candidateCensored':'candidateFailed']++;
  if(state>0&&state!==x.candidateState)x.candidateStarted++;
  if(state>0&&run===3)x.candidateConfirmed++;
  if(state===0){if(x.confirmedState>0)x.missingIntervalsExcluded++;Object.assign(x,{confirmedState:0,beforeConfirmed:0,confirmedStart:null,firstInterval:true});}
  else if(run===3){if(x.confirmedState===0)Object.assign(x,{confirmedState:state,confirmedStart:slot,firstInterval:true});else if(state!==x.confirmedState){const previous=x.confirmedState;x.matrix[(previous-1)*6+state-1]++;x.switches++;event=1;if(x.firstInterval)x.firstIntervalsExcluded++;else x.intervals[previous-1].push(slot-x.confirmedStart);if(x.beforeConfirmed>0){x.returnOpportunities++;if(state===x.beforeConfirmed)x.returnsABA++;}Object.assign(x,{beforeConfirmed:previous,confirmedState:state,confirmedStart:slot,firstInterval:false});}}
  x.recentEvents.push(event);if(x.recentEvents.length>60)x.recentEvents.shift();Object.assign(x,{candidateState:state,candidateRun:run});
 });
 x.recentSwitches=x.recentEvents.reduce((a,b)=>a+b,0);x.recentN=x.recentEvents.length;x.lastSlot=states.length;const denom=x.candidateConfirmed+x.candidateFailed;x.candidateRate=denom?100*x.candidateConfirmed/denom:null;x.openInterval=x.confirmedStart==null?null:states.length-x.confirmedStart+1;return x;
}
function oracle400Ledger(file,targetDate=null){
 const raw=fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''),grid=[];let row=[],cell='',quote=false;
 for(let i=0;i<raw.length;i++){const c=raw[i];if(c==='"'){if(quote&&raw[i+1]==='"'){cell+='"';i++;}else quote=!quote;}else if(c===','&&!quote){row.push(cell);cell='';}else if(c==='\n'&&!quote){row.push(cell.replace(/\r$/,''));if(row.some(x=>x!==''))grid.push(row);row=[];cell='';}else cell+=c;}
 if(quote)throw Error('Ledger CSV chưa đóng quote');if(cell||row.length){row.push(cell.replace(/\r$/,''));grid.push(row);}
 const header=grid.shift();for(const key of ['slot','date','accepted','qa','y1','y2','y3','y5','y7','y10'])if(!header.includes(key))throw Error('Ledger thiếu cột '+key);
 const num=v=>{if(['','na','nan','null','none','—'].includes(v.trim().toLowerCase()))return null;const n=Number(v);if(!Number.isFinite(n))throw Error('Số ledger không hợp lệ '+v);return n;};
 const keys=['y1','y2','y3','y5','y7','y10'];
 let rows=grid.map(values=>{const r=Object.fromEntries(header.map((k,j)=>[k,values[j]??'']));r.slot=Number(r.slot);r.day=Date.parse(r.date+'T00:00:00+07:00');if(!Number.isInteger(r.slot)||!Number.isFinite(r.day))throw Error('Slot/ngày ledger không hợp lệ');if(!['1','0','true','false'].includes(r.accepted.toLowerCase()))throw Error('accepted không rõ');r.accepted=['1','true'].includes(r.accepted.toLowerCase());keys.forEach(k=>r[k]=num(r[k]));if(r.accepted!==keys.every(k=>r[k]!=null))throw Error('Cohort ledger không nhất quán slot'+r.slot);return r;});
 if(targetDate)rows=rows.filter(r=>r.date<=targetDate);
 if(!rows.length||rows[0].slot!==1)throw Error('Ledger phải bắt đầu slot1, giữ cảNA');rows.forEach((r,i)=>{if(i&&(r.slot!==rows[i-1].slot+1||r.day<=rows[i-1].day))throw Error('Ledger thiếu/trùng slot/ngày');});
 function delta(values,h){return values.map((v,i)=>{if(i<h||v==null||values[i-h]==null)return null;const window=values.slice(i-h,i+1);return window.filter(x=>x!=null).length>=(h+1)*.8?100*(v-values[i-h]):null;});}
 const ys=Object.fromEntries(keys.map(k=>[k,rows.map(r=>r[k])])),d20=Object.fromEntries(keys.map(k=>[k,delta(ys[k],20)])),d5=Object.fromEntries(keys.map(k=>[k,delta(ys[k],5)]));
 const group20=[[0,1],[2,3],[4,5]].map(indices=>delta(rows.map(r=>r.accepted?(r[keys[indices[0]]]+r[keys[indices[1]]])/2:null),20));
 let prefix=0;const points=[],states=[],binaryStates=[];
 rows.forEach((r,i)=>{prefix+=r.accepted?1:0;const d=keys.map(k=>d20[k][i]),w=keys.map(k=>d5[k][i]);points.push({day:r.day,date:r.date,levelBP:r.accepted?100*(r.y2+r.y5+r.y10)/3:null,shortBP:r.accepted?50*(r.y1+r.y2):null,slopeBP:r.accepted?100*(r.y10-r.y2):null,bellyBP:r.accepted?100*(r.y5-.625*r.y2-.375*r.y10):null,gap53BP:r.accepted?100*(r.y5-r.y3):null,d,prefix,usable:r.accepted&&d.every(v=>v!=null)});
  function classify(convert){if(!r.accepted||[...d,...w].some(v=>v==null))return 0;const dm=d.filter(v=>convert(v)<=-5).length,um=d.filter(v=>convert(v)>=5).length,dw=w.filter(v=>convert(v)<=-2).length,uw=w.filter(v=>convert(v)>=2).length,gd=group20.filter(v=>v[i]!=null&&convert(v[i])<=-5).length,gu=group20.filter(v=>v[i]!=null&&convert(v[i])>=5).length;return dm>=4&&um===0&&gd>=2&&dw>=3&&uw<=1?2:um>=4&&dm===0&&gu>=2&&uw>=3&&dw<=1?3:dm>=2&&um>=2?6:dm>=2?4:um>=2?5:1;}binaryStates.push(classify(v=>v));states.push(classify(v=>Number(v.toFixed(9))));
 });
 const target=points.at(-1),pool=[];let features=0;
 points.slice(0,-21).forEach((c,index)=>{if(c.usable)features++;if(!c.usable||!target.usable||Math.sign(c.slopeBP)!==Math.sign(target.slopeBP))return;const shape=Math.sqrt((Math.pow((c.slopeBP-target.slopeBP)/25,2)+Math.pow((c.bellyBP-target.bellyBP)/10,2)+Math.pow((c.gap53BP-target.gap53BP)/25,2))/3),dynamics=Math.sqrt(c.d.reduce((sum,v,j)=>sum+Math.pow((v-target.d[j])/5,2),0)/6),environment=Math.sqrt((Math.pow((c.levelBP-target.levelBP)/50,2)+Math.pow((c.shortBP-target.shortBP)/50,2))/2),total=Math.sqrt((shape*shape+dynamics*dynamics+environment*environment)/3);if(Math.max(shape,dynamics,environment)<=3&&total<=2)pool.push({index,date:c.date,total,shape,dynamics,environment});});
 const picks=[];for(let rank=0;rank<5;rank++){let best=null;for(const c of pool){if(picks.some(p=>Math.abs(p.index-c.index)<=20))continue;if(best==null||c.total<best.total-1e-10||Math.abs(c.total-best.total)<=1e-10&&c.index<best.index)best=c;}if(best)picks.push({...best});}
 for(const p of picks)for(const h of [5,10,20]){const end=points[p.index+h],start=points[p.index],coverage=end.prefix-(p.index?points[p.index-1].prefix:0);p['outcome'+h]=start.levelBP!=null&&end.levelBP!=null&&coverage>=(h+1)*.8?end.levelBP-start.levelBP:null;}
 const records=rows.map((r,i)=>[r.day,r.accepted?1:0,...keys.map(k=>r[k]),...points[i].d].map(x=>x==null?'':String(x)).join(',')).join(';');
 const transition=oracle400Transition(states),binaryTransition=oracle400Transition(binaryStates);
 return {rows:rows.length,features,candidates:pool.length,picks,states,transition,records,sourceRows:rows,metadata:{file:path.basename(file),sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),firstDate:rows[0].date,lastDate:rows.at(-1).date,accepted:rows.filter(r=>r.accepted).length,thresholds:'base2/5bp; so sánhfloat tròn9 chữ số như Pine; không dump state gốc TradingView',binaryStrictSwitches:binaryTransition.switches,pine9Switches:transition.switches,stateDaysChangedByComparison:states.filter((v,i)=>v!==binaryStates[i]).length}};
}

async function run400Fixtures(source,ledgerFile){
 const lines=source.split('\n');
 function block(head){const start=lines.findIndex(l=>l.startsWith(head));if(start<0)throw Error('Thiếu definition module '+head);let end=start+1;while(end<lines.length&&(/^[ \t]/.test(lines[end])||lines[end].trim()===''))end++;return lines.slice(start,end).join('\n');}
 const constants=lines.filter(l=>/^const float V4A_/.test(l)).join('\n');
 const types=['type V4APoint','type V4AMatch','type V4ASelection','type V4TIntervals','type V4TTracker'];
 const functions=['v4a_record(','v4a_sign(','v4a_distance(','v4a_outcome(','v4a_target_index(','v4a_select(','v4a_status(','v4t_new(','v4t_step(','v4t_interval_stats(','v4t_candidate_rate(','v4t_open_interval('];
 const moduleSource=constants+'\n'+[...types,...functions].map(block).join('\n');
 const oracle=ledgerFile?oracle400Ledger(ledgerFile):null;
let engine;const fixtures=[],stm=[];
const eq=(a,b)=>a==null&&b==null||Number.isNaN(a)&&b==null||Number.isNaN(a)&&Number.isNaN(b)||typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<=1e-8||a===b;
function p(name,e,expected){fixtures.push({name,expected});stm.push(`plot(${e},"U_${name}")`);}
function tracker(name,seq){stm.push(`V4TTracker ${name}=v4t_new()`,`array<int> ${name}Seq=array.from(${seq.join(',')})`,`int ${name}Prev=0`,`int ${name}Run=0`,`for i=0 to array.size(${name}Seq)-1`,`    int s=array.get(${name}Seq,i)`,`    ${name}Run := s==0 ? 0 : s==${name}Prev ? ${name}Run+1 : 1`,`    ${name}Prev := s`,`    v4t_step(${name},s,${name}Run,i+1,i+1)`);}
const helper=`testPoint(int day,float lev,float sh,float slope,float belly,float gap,float d,bool usable,int prefix)=>\n    V4APoint.new(day,lev,sh,slope,belly,gap,d,d,d,d,d,d,prefix,usable)\n`;
const scoreCases=[['equal','400,400,25,10,25,0,true',[1,0,0,0,0]],['allOne','450,450,50,20,50,5,true',[1,1,1,1,1]],['shapeAtLimit','400,400,100,40,100,0,true',[1,Math.sqrt(3),3,0,0]],['shapeOver','400,400,100.001,40.001,100.001,0,true',[0,null,null,null,null]],['totalAtLimit','500,500,75,30,75,10,true',[1,2,2,2,2]],['totalOver','500.5,500.5,75.25,30.1,75.25,10.05,true',[0,2.01,2.01,2.01,2.01]],['opposite','400,400,-25,10,25,0,true',[0,null,null,null,null]],['missing','400,400,25,10,25,0,false',[0,null,null,null,null]]];
stm.push('V4APoint target=testPoint(1,400,400,25,10,25,0,true,1)');
for(const [name,args,e] of scoreCases){stm.push(`[v_${name},t_${name},s_${name},d_${name},e_${name}]=v4a_distance(testPoint(1,${args},1),target)`);p(name+'_valid',`v_${name} ? 1:0`,e[0]);for(const [j,k]of['t','s','d','e'].entries()){if(e[j+1]!==null)p(name+'_'+k,`${k}_${name}`,e[j+1]);else if(name!=='shapeOver')p(name+'_'+k,`${k}_${name}`,null);}}
// Shape quá cổng vẫn trả khoảng cách có nghĩa, chỉ valid=false.
p('shapeOver_score_finite','not na(t_shapeOver) ? 1:0',1);
for(const [id,h,missing]of[['pass5',5,[1]],['fail5',5,[1,2]],['pass20',20,[1,2,3,4]],['fail20',20,[1,2,3,4,5]],['endpoint',20,[20]]]){
 stm.push(`array<V4APoint> ${id}=array.new<V4APoint>()`,`for i=0 to ${h}`,`    bool ok=not (${missing.map(x=>'i=='+x).join(' or ')})`,`    float y=3.0+i*0.01`,`    v4a_record(${id},i+1,ok,y,y,y,y,y,y,array.new_float(6,0.0))`);
 p(id,`v4a_outcome(${id},0,${h})`,id.startsWith('pass')?h:null);p(id+'_size',`array.size(${id})`,h+1);
}
stm.push('array<V4APoint> selection=array.new<V4APoint>()','for i=0 to 99','    array.push(selection,testPoint(i+1,400,400,25,10,25,0,false,i+1))');
for(const [i,lev]of[[0,410],[10,430],[31,415],[32,410],[52,425],[73,420],[78,450],[79,400],[98,400],[99,400]])stm.push(`array.set(selection,${i},testPoint(${i+1},${lev},${lev},25,10,25,0,true,${i+1}))`);
stm.push('V4ASelection selected=v4a_select(selection)');p('select_status','selected.status',3);p('select_pool','selected.candidateN',7);p('select_count','array.size(selected.picks)',3);
for(const [i,index]of[0,32,73].entries())p('select_pick'+i,`array.get(selected.picks,${i}).index`,index);
stm.push('V4APoint future=array.get(selection,5)','future.levelBP := 10000','V4ASelection selectedAgain=v4a_select(selection)');
for(const [i,index]of[0,32,73].entries())p('select_no_outcome_'+i,`array.get(selectedAgain.picks,${i}).index`,index);
stm.push('array<V4APoint> empty=array.new<V4APoint>()','V4ASelection emptySel=v4a_select(empty)');p('empty_status','emptySel.status',0);
stm.push('array<V4APoint> absent=array.new<V4APoint>()','array.push(absent,testPoint(1,400,400,25,10,25,0,false,1))','V4ASelection absentSel=v4a_select(absent)');p('missing_status','absentSel.status',1);
stm.push('array<V4APoint> shortHist=array.new<V4APoint>()','array.push(shortHist,target)','V4ASelection shortSel=v4a_select(shortHist)');p('short_history_status','shortSel.status',4);
// Input ngày đích cắt prefix trước chọn/outcome; không chọn theo dữ liệu sau đích.
stm.push('int requested=v4a_target_index(selection,79)','array<V4APoint> targetWindow=array.slice(selection,0,requested+1)','V4ASelection dateSelected=v4a_select(targetWindow)');
p('target_latest','v4a_target_index(selection,0)',99);p('target_exact','requested',78);p('target_before','v4a_target_index(selection,-1)',-1);p('target_future','v4a_target_index(selection,1000)',99);p('target_prefix_size','dateSelected.archiveN',79);
for(const [j,index]of[10,52,31].entries()){p('target_pick'+j,`array.get(dateSelected.picks,${j}).index`,index);p('target_outcome_cutoff'+j,`array.get(dateSelected.picks,${j}).index+20<requested ? 1:0`,1);}
stm.push('array<V4APoint> holidays=array.new<V4APoint>()','array.push(holidays,testPoint(100,400,400,25,10,25,0,true,1))','array.push(holidays,testPoint(200,400,400,25,10,25,0,false,2))','array.push(holidays,testPoint(400,400,400,25,10,25,0,true,3))');
p('target_no_future_date','v4a_target_index(holidays,250)',1);p('target_does_not_skip_NA','array.get(holidays,v4a_target_index(holidays,250)).usable ? 1:0',0);
tracker('tr',[1,1,1,2,2,2,3,3,3,2,2,2,4,4,2,2,2,5,5,0,6,6,6,1,1,1,2,2,2]);
const trExpected={switches:5,candidateStarted:10,candidateConfirmed:8,candidateFailed:1,candidateCensored:1,returnsABA:1,returnOpportunities:3,firstIntervalsExcluded:2,missingIntervalsExcluded:1,confirmedState:2,recentSwitches:5};
for(const [k,v]of Object.entries(trExpected))p('tr_'+k,'tr.'+k,v);
p('tr_rate','v4t_candidate_rate(tr)',100*8/9);p('tr_open','v4t_open_interval(tr)',1);
for(let s=1;s<=6;s++){stm.push(`[n${s},med${s},min${s},max${s}]=v4t_interval_stats(tr,${s})`);p('interval_n'+s,'n'+s,s<=3?1:0);for(const k of ['med','min','max'])p('interval_'+k+s,k+s,s<=3?3:null);}
const matrix=Array(36).fill(0);for(const [f,t,n]of[[1,2,2],[2,3,1],[3,2,1],[6,1,1]])matrix[(f-1)*6+t-1]=n;matrix.forEach((x,i)=>p('matrix'+i,`array.get(tr.matrix,${i})`,x));
stm.push('for i=0 to 64','    v4t_step(tr,2,i+4,i+30,i+30)');p('recent_expires','tr.recentSwitches',0);p('recent_size','tr.recentN',60);p('open_not_in_stats','v4t_open_interval(tr)',66);
stm.push('int duplicate=v4t_step(tr,6,3,94,94)');p('duplicate_noevent','duplicate',0);p('duplicate_preserves','tr.confirmedState',2);p('duplicate_switch','tr.switches',5);
tracker('naCut',[1,1,0,2,2]);p('na_excluded_fail','naCut.candidateFailed',0);p('na_censored','naCut.candidateCensored',1);p('na_rate_no_denom','v4t_candidate_rate(naCut)',null);p('na_pending','naCut.candidateRun',2);
tracker('noBridge',[1,1,1,0,2,2,2]);p('no_bridge','noBridge.switches',0);p('gap_censor','noBridge.missingIntervalsExcluded',1);
tracker('shortEnded',[1,2]);p('short_failure','shortEnded.candidateFailed',1);p('short_rate','v4t_candidate_rate(shortEnded)',0);
async function run(code,checks,file){engine=new PineTS([{open:1,high:1,low:1,close:1,volume:0,openTime:1,closeTime:2}],'TVC:VN10Y','D',1);activeEngine=engine;const ctx=await engine.run('//@version=6\nindicator("Module400 tests")\n'+moduleSource+'\n'+code);const result=checks.map(c=>{let actual=ctx.plots['U_'+c.name].data[0].value;if(Number.isNaN(actual))actual=null;return {...c,actual,passed:eq(actual,c.expected)};});const out={passed:result.every(x=>x.passed),checks:result.length,cases:result};fs.writeFileSync(file,JSON.stringify(out,null,2));if(!out.passed)throw Error('Failed '+result.filter(x=>!x.passed).map(x=>x.name));return out;}

 const unit=await run(helper+stm.join('\n'),fixtures,path.join(resultDir,'module400-unit.json'));
 let ledgerResult=null;
 if(oracle){
 const gold=[],code=[];const check=(name,e,expected)=>{gold.push({name,expected});code.push(`plot(${e},"U_${name}")`)};
 code.push('array<V4APoint> real=array.new<V4APoint>()',`array<string> rows=str.split(${JSON.stringify(oracle.records)},";")`,'for i=0 to array.size(rows)-1','    array<string> f=str.split(array.get(rows,i),",")','    array<float> d=array.new_float()','    for k=8 to 13','        array.push(d,str.tonumber(array.get(f,k)))','    v4a_record(real,int(str.tonumber(array.get(f,0))),str.tonumber(array.get(f,1))==1,str.tonumber(array.get(f,2)),str.tonumber(array.get(f,3)),str.tonumber(array.get(f,4)),str.tonumber(array.get(f,5)),str.tonumber(array.get(f,6)),str.tonumber(array.get(f,7)),d)','V4ASelection realSel=v4a_select(real)');
 check('real_archive','realSel.archiveN',oracle.rows);check('real_features','realSel.featureN',oracle.features);check('real_candidates','realSel.candidateN',oracle.candidates);check('real_count','array.size(realSel.picks)',oracle.picks.length);
 for(const [j,c]of oracle.picks.entries()){for(const k of ['index','total','shape','dynamics','environment'])check('real_pick'+j+'_'+k,`array.get(realSel.picks,${j}).${k}`,c[k]);for(const h of [5,10,20])check('real_outcome'+j+'_'+h,`v4a_outcome(real,array.get(realSel.picks,${j}).index,${h})`,c['outcome'+h]);}
 code.push('V4TTracker realTr=v4t_new()',`array<string> states=str.split(${JSON.stringify(oracle.states.join(','))},",")`,'int previous=0','int run=0','for i=0 to array.size(states)-1','    int state=int(str.tonumber(array.get(states,i)))','    run := state==0 ? 0 : state==previous ? run+1 : 1','    previous := state','    v4t_step(realTr,state,run,i+1,i+1)');
 if(oracle.sourceRows.some(r=>r.date==='2022-12-22')){
  const historical=oracle400Ledger(ledgerFile,'2022-12-22');
  code.push(`int historicalIndex=v4a_target_index(real,${Date.parse('2022-12-22T00:00:00+07:00')})`,'array<V4APoint> historicalWindow=array.slice(real,0,historicalIndex+1)','V4ASelection historicalSel=v4a_select(historicalWindow)');
  check('historical_target_index','historicalIndex',historical.rows-1);check('historical_archive','historicalSel.archiveN',historical.rows);check('historical_candidates','historicalSel.candidateN',historical.candidates);check('historical_count','array.size(historicalSel.picks)',historical.picks.length);
  for(const [j,c]of historical.picks.entries()){for(const k of ['index','total','shape','dynamics','environment'])check('historical_pick'+j+'_'+k,`array.get(historicalSel.picks,${j}).${k}`,c[k]);for(const h of [5,10,20])check('historical_outcome'+j+'_'+h,`v4a_outcome(historicalWindow,array.get(historicalSel.picks,${j}).index,${h})`,c['outcome'+h]);check('historical_no_lookahead'+j,`array.get(historicalSel.picks,${j}).index+20<historicalIndex ? 1:0`,1);}
 }
 const tr=oracle.transition;tr.matrix.forEach((v,i)=>check('real_matrix'+i,`array.get(realTr.matrix,${i})`,v));
 for(const k of ['candidateState','candidateRun','candidateStarted','candidateConfirmed','candidateFailed','candidateCensored','confirmedState','beforeConfirmed','switches','returnsABA','returnOpportunities','firstIntervalsExcluded','missingIntervalsExcluded','recentSwitches','recentN','lastSlot'])check('real_'+k,'realTr.'+k,tr[k]);
 check('real_rate','v4t_candidate_rate(realTr)',tr.candidateRate);check('real_open','v4t_open_interval(realTr)',tr.openInterval);
 for(let s=1;s<=6;s++){const samples=tr.intervals[s-1];check('real_intervalN'+s,`array.size(array.get(realTr.intervals,${s-1}).samples)`,samples.length);for(const [j,v]of samples.entries())check('real_interval'+s+'_'+j,`array.get(array.get(realTr.intervals,${s-1}).samples,${j})`,v);}
 const actual=await run(code.join('\n'),gold,path.join(resultDir,'module400-ledger.json'));ledgerResult=actual;

 }
 return {passed:unit.passed&&(!ledgerResult||ledgerResult.passed),unitChecks:unit.checks,ledgerChecks:ledgerResult?.checks||0,ledger:oracle?{...oracle.metadata,rows:oracle.rows,features:oracle.features,candidates:oracle.candidates,picks:oracle.picks,switches:oracle.transition.switches,candidateConfirmed:oracle.transition.candidateConfirmed,candidateFailed:oracle.transition.candidateFailed,candidateCensored:oracle.transition.candidateCensored,returnsABA:oracle.transition.returnsABA}:null,ledgerSkipped:!oracle};
}

// Kiểm trực tiếp helper Pine trên ledger: coverage21+endpoints và midrankoffset1.
async function run400BaseLedger(source,ledgerFile){
 if(!ledgerFile)return {skipped:true,reason:'Chưa cung cấp --ledger'};
 const parsed=oracle400Ledger(ledgerFile),keys=['y1','y2','y3','y5','y7','y10'];
 const ys=parsed.sourceRows.map(row=>keys.map(k=>row[k])),values=ys.map(v=>[...v,v[1]==null?null:(v[1]+v[3]+v[5])/3,v[0]==null?null:(v[0]+v[1])/2,v[1]==null?null:v[5]-v[1],v[1]==null?null:Math.abs(100*(v[3]-(.625*v[1]+.375*v[5])))]);
 const expected=[],seriesN=10;let comparisons=0;
 for(let i=0;i<ys.length;i++){
  const coverage=i>=20?ys.slice(i-20,i+1).filter(v=>v.every(x=>x!=null)).length:0;
  const delta=ys[i].map((v,j)=>i>=20&&v!=null&&ys[i-20][j]!=null&&coverage>=21*.8?100*(v-ys[i-20][j]):null);
  const ranks=[];for(let j=0;j<seriesN;j++)for(const length of [252,756]){let answer=null;const value=values[i][j];if(i>=length&&value!=null){const history=values.slice(i-length,i).map(v=>v[j]).filter(v=>v!=null);if(history.length>=length*.9){let lower=0,tie=0;for(const x of history){if(x<value-1e-10)lower++;if(Math.abs(x-value)<=1e-10)tie++;}answer=100*(lower+.5*tie)/history.length;}}ranks.push(answer);}
  expected.push([i+1,...ys[i],...delta,coverage,...ranks].map(x=>x==null?'':String(x)).join(','));comparisons+=1+6+2*seriesN;
 }
 const srcLines=source.split('\n');function block(head){const start=srcLines.findIndex(l=>l.startsWith(head));if(start<0)throw Error('Thiếu core helper '+head);let end=start+1;while(end<srcLines.length&&(/^[ \t]/.test(srcLines[end])||!srcLines[end].trim()))end++;return srcLines.slice(start,end).join('\n');}
 const constants=['EPS','REF_COVERAGE','CHANGE_COVERAGE'].map(k=>{const line=srcLines.find(l=>new RegExp('^const float '+k+'\\b').test(l));if(!line)throw Error('Thiếu constant '+k);return line;}).join('\n');
 const definitions=['type History','type IntHistory','f_new_history(','f_new_int_history(','f_tail(','f_tail_int(','f_push(','f_push_int(','f_coverage(','f_rank(','f_delta_covered('].map(block).join('\n');
 const statements=[`array<string> records=str.split(${JSON.stringify(expected.join(';'))},";")`,'array<History> histories=array.new<History>()','for j=0 to 9','    array.push(histories,f_new_history(840))','IntHistory prefix=f_new_int_history(62)','f_push_int(prefix,0,62)','int accepted=0','int checked=0','for i=0 to array.size(records)-1','    array<string> fields=str.split(array.get(records,i),",")','    array<float> ys=array.new_float()','    for j=1 to 6','        array.push(ys,str.tonumber(array.get(fields,j)))','    float y1=array.get(ys,0)','    float y2=array.get(ys,1)','    float y3=array.get(ys,2)','    float y5=array.get(ys,3)','    float y7=array.get(ys,4)','    float y10=array.get(ys,5)','    accepted += not na(y1) ? 1:0','    f_push_int(prefix,accepted,62)','    array.push(ys,(y2+y5+y10)/3.0)','    array.push(ys,(y1+y2)/2.0)','    array.push(ys,y10-y2)','    array.push(ys,math.abs(100.0*(y5-(0.625*y2+0.375*y10))))','    for j=0 to 9','        f_push(array.get(histories,j),array.get(ys,j),840)','    int coverage=f_coverage(prefix,i+1,21)','    if coverage!=int(str.tonumber(array.get(fields,13)))','        runtime.error("coverage21 slot="+str.tostring(i+1))','    checked += 1','    for j=0 to 5','        float actual=f_delta_covered(array.get(histories,j),20,coverage)','        float wanted=str.tonumber(array.get(fields,7+j))','        if not v4test_same(actual,wanted)','            runtime.error("delta20 slot="+str.tostring(i+1)+" tenor="+str.tostring(j))','        checked += 1','    for j=0 to 9','        for k=0 to 1','            int length=k==0 ? 252:756','            float actual=f_rank(array.get(histories,j),array.get(ys,j),length,1)','            float wanted=str.tonumber(array.get(fields,14+j*2+k))','            if not v4test_same(actual,wanted)','                runtime.error("rank slot="+str.tostring(i+1)+" series="+str.tostring(j)+" length="+str.tostring(length))','            checked += 1','plot(checked,"checked")'];
 const helper='v4test_same(float actual,float wanted)=>\n    (na(actual) and na(wanted)) or (not na(actual) and not na(wanted) and math.abs(actual-wanted)<=0.00000001)\n';
 activeEngine=new PineTS([{open:1,high:1,low:1,close:1,volume:0,openTime:1,closeTime:2}],'TVC:VN10Y','D',1);const ctx=await activeEngine.run('//@version=6\nindicator("Ledger core4.0")\n'+constants+'\n'+definitions+'\n'+helper+statements.join('\n'));
 const actual=ctx.plots.checked.data[0].value;if(actual!==comparisons)throw Error('Ledger core thiếu phép so');
 const result={passed:true,checks:actual,rows:ys.length,series:['1Y','2Y','3Y','5Y','7Y','10Y','Level','mean1Y2Y','slope10Y2Y','absBelly'],ranks:[252,756],rankOffset:1,rankCoverage:.9,deltaHorizon:20,deltaSpan:21,deltaCoverage:.8,deltaEndpoints:true};fs.writeFileSync(path.join(resultDir,'base-ledger.json'),JSON.stringify(result,null,2));return result;
}

// Tích hợp hai page mới: xác nhận guard/hook thật, không chỉ gọi helper tách rời.
async function run400PageHooks(source,referenceStates){
 const results=[];let checks=0;
 for(const page of ['Tương đồng lịch sử','Chuyển trạng thái']){
  let changed=0;const selected=source.replace(/(string researchPage\s*=\s*input\.string\()"[^"]*"/,(_,prefix)=>{changed++;return prefix+JSON.stringify(page);});if(changed!==1)throw Error('Không bật được researchPage '+page);
  const probes={state:'array.get(states,1)',slots:'processedSlots',episodes:'array.size(episodes)',outcomes:'array.size(outcomes)',archive:'analogActive ? array.size(v4AnalogArchive):0',trSlot:'transitionActive ? (na(v4Transition.lastSlot) ? 0:v4Transition.lastSlot):0',analog:'analogActive ? 1:0',transition:'transitionActive ? 1:0',tests:'testCount==EXPECTED_TESTS ? 1:0'};
  if(page==='Chuyển trạng thái'){for(const k of ['candidateState','candidateRun','candidateStarted','candidateConfirmed','candidateFailed','candidateCensored','confirmedState','beforeConfirmed','switches','returnsABA','returnOpportunities','firstIntervalsExcluded','missingIntervalsExcluded','recentSwitches','recentN'])probes[k]='v4Transition.'+k;for(let j=0;j<36;j++)probes['matrix'+j]=`array.get(v4Transition.matrix,${j})`;probes.rate='v4t_candidate_rate(v4Transition)';probes.open='v4t_open_interval(v4Transition)';}
  activeEngine=new PineTS(data,'TVC:VN10Y','D',N);const ctx=await activeEngine.run(mockSource(selected,'Nghiên cứu',probes));const actual=Object.fromEntries(Object.keys(probes).map(k=>[k,ctx.plots['D_'+k].data.map(x=>x.value)]));
  if(actual.state.length!==N)throw Error('Page trace bị cắt '+page);for(let i=0;i<N;i++){checks++;if(!equal(actual.state[i],referenceStates[i]))throw Error('Page đổi core state '+page+' slot'+i);}
  const tail=Object.fromEntries(Object.entries(actual).map(([k,v])=>[k,v.at(-1)]));
  const expected={slots:N,episodes:0,outcomes:0,archive:page==='Tương đồng lịch sử'?N:0,trSlot:page==='Chuyển trạng thái'?N:0,analog:page==='Tương đồng lịch sử'?1:0,transition:page==='Chuyển trạng thái'?1:0,tests:1};
  if(page==='Chuyển trạng thái'){const model=oracle400Transition(referenceStates);for(const k of Object.keys(probes))if(k in model)expected[k]=model[k];model.matrix.forEach((x,j)=>expected['matrix'+j]=x);expected.rate=model.candidateRate;expected.open=model.openInterval;}
  for(const [k,v]of Object.entries(expected)){checks++;if(!equal(tail[k],v))throw Error('Page hook sai '+page+' '+k+': '+tail[k]+' vs '+v);}
  results.push({page,passed:true,tail});
 }
 const report={passed:true,checks,pages:results};fs.writeFileSync(path.join(resultDir,'page-hooks.json'),JSON.stringify(report,null,2));return report;
}

// Fixture độc lập cho đường đi, chênh dốc, môi trường và tiền tệ tách core.
async function run400ExtraFixtures(source){
 const lines=source.split('\n');function block(head){const start=lines.findIndex(l=>l.startsWith(head));if(start<0)throw Error('Thiếu extension helper '+head);let end=start+1;while(end<lines.length&&(/^[ \t]/.test(lines[end])||!lines[end].trim()))end++;return lines.slice(start,end).join('\n');}
 const constants=['TZ','DAY_MS','EPS','CHANGE_COVERAGE'].map(k=>{const line=lines.find(l=>new RegExp('^const (?:string|int|float) '+k+'\\b').test(l));if(!line)throw Error('Thiếu constant '+k);return line;}).join('\n');
 const definitions=['type History','type IntHistory','type V4Path','f_new_history(','f_new_int_history(','f_fixture(','f_tail(','f_tail_int(','f_push(','f_push_int(','f_delta_covered(','f_age(','v4_path(','v4_spread_delta(','v4_spread_path(','v4_environment(','v4_change(','v4_money_qa(','v4_money_level_valid(','v4_money_delta(','v4_money_same_dates('].map(block).join('\n');
 const stm=['IntHistory dates=f_new_int_history(21)','int baseDay=100*DAY_MS','History linear=f_new_history(21)','History zigzag=f_new_history(21)','History jump=f_new_history(21)','History high=f_new_history(21)','History low=f_new_history(21)','for i=0 to 20','    f_push_int(dates,baseDay+i*DAY_MS,21)','    f_push(linear,float(i),21)','    f_push(zigzag,float(i%2),21)','    f_push(jump,i<6 ? 0.0:10.0,21)','    f_push(high,float(i)*0.02,21)','    f_push(low,float(i)*0.01,21)'];const cases=[];
 function p(name,e,expected){cases.push({name,expected});stm.push(`plot(${e},"X_${name}")`);}function t(name,e,wanted){p(name,`${e}==${JSON.stringify(wanted)} ? 1:0`,1);}
 const fields=['valid','validSteps','net','totalAbs','efficiency','maxShare','up','down','flat','streakUp','streakDown','streakFlat','maxAbs','influenceDay','influenceMove','netWithout','ties'];
 const expected={linear:[1,20,20,20,1,.05,20,0,0,20,0,0,1,101*86400000,1,19,20],flat:[1,20,0,0,null,null,0,0,20,0,0,20,null,null,null,null,0],zigzag:[1,20,0,20,0,.05,10,10,0,1,1,0,1,101*86400000,1,-1,20],jump:[1,20,10,10,1,1,1,0,19,1,0,14,10,106*86400000,10,0,1]};
 stm.push('V4Path pathlinear=v4_path(linear,dates,20,1.0,0.0)','V4Path pathflat=v4_path(f_fixture(array.new_float(21,3.0)),dates,20,100.0,0.0)','V4Path pathzigzag=v4_path(zigzag,dates,20,1.0,0.0)','V4Path pathjump=v4_path(jump,dates,20,1.0,0.0)');
 for(const [name,values]of Object.entries(expected))fields.forEach((field,j)=>p(name+'_'+field,'path'+name+'.'+field+(field==='valid'?' ? 1:0':''),values[j]));
 stm.push('array<float> hole=array.new_float(21,3.0)','array.set(hole,10,float(na))','V4Path missing=v4_path(f_fixture(hole),dates,20,100.0,0.0)');p('hole_valid','missing.valid ? 1:0',0);p('hole_pairs','missing.validSteps',18);p('hole_not_zero','missing.flat',null);p('hole_net','missing.net',null);
 stm.push('array<int> badDays=array.new_int()','for i=0 to 20','    array.push(badDays,baseDay+i*DAY_MS)','array.set(badDays,10,baseDay+9*DAY_MS)','V4Path duplicate=v4_path(linear,IntHistory.new(badDays,0,21),20,1.0,0.0)');p('duplicate_invalid','duplicate.valid ? 1:0',0);p('duplicate_pairs','duplicate.validSteps',19);
 stm.push('V4Path band=v4_path(f_fixture(array.from(0.0,2.0,0.0)),dates,2,1.0,2.0)');for(const [field,wanted]of Object.entries({valid:1,flat:2,up:0,down:0,totalAbs:4,net:0,efficiency:0,maxShare:.5,streakFlat:2,netWithout:-2,ties:2}))p('band_'+field,'band.'+field+(field==='valid'?' ? 1:0':''),wanted);
 stm.push('V4Path spread=v4_spread_path(high,low,dates,20,0.0)');p('spread_valid','spread.valid ? 1:0',1);p('spread_bp','spread.net',20);p('spread_delta','v4_spread_delta(high,low,20,21)',20);p('spread_scale','spread.totalAbs',20);
 const environments=[['80,80','Mặt bằng/ngắn ở vùng cao'],['20,20','Mặt bằng/ngắn ở vùng thấp'],['50,50','Mặt bằng/ngắn ở vùng giữa'],['21,79','Mặt bằng/ngắn ở vùng giữa'],['79,21','Mặt bằng/ngắn ở vùng giữa'],['90,10','Vị trí Level/ngắn khác vùng'],['80,50','Vị trí Level/ngắn khác vùng'],['20,50','Vị trí Level/ngắn khác vùng'],['float(na),50','Chưa đủ lịch sử756 phiên']];environments.forEach(([args,e],i)=>t('env'+i,`v4_environment(${args})`,e));
 const qa=[['0,baseDay,baseDay,0','PASS'],['100,baseDay,baseDay,0','PASS'],['-1,baseDay,baseDay,7','NGOÀI BIÊN'],['101,baseDay,baseDay,7','NGOÀI BIÊN'],['float(na),baseDay,baseDay,7','THIẾU'],['4,int(na),baseDay,7','THIẾU'],['4,baseDay+DAY_MS,baseDay,7','NGÀY TƯƠNG LAI'],['4,baseDay,baseDay+7*DAY_MS,7','PASS'],['4,baseDay,baseDay+8*DAY_MS,7','CŨ'],['4,baseDay,baseDay+DAY_MS,0','CŨ']];qa.forEach(([args,e],i)=>t('moneyQA'+i,`v4_money_qa(${args})`,e));
 for(const [i,[args,e]]of [['1,2,1,2',1],['1,2,0,2',0],['1,2,1,3',0],['1,1,1,1',0],['2,1,2,1',0],['int(na),2,1,2',0]].entries())p('dates'+i,`v4_money_same_dates(${args}) ? 1:0`,e);
 for(const [i,[args,e]]of [['4,3',100],['0,100',-10000],['100,0',10000],['4,float(na)',null],['4,-1',null],['4,101',null],['101,4',null],['-1,4',null],['float(na),4',null],['0,0',0]].entries())p('moneyDelta'+i,`v4_money_delta(${args})`,e);
 activeEngine=new PineTS([{open:1,high:1,low:1,close:1,volume:0,openTime:1,closeTime:2}],'TVC:VN10Y','D',1);const ctx=await activeEngine.run('//@version=6\nindicator("Extensions4.0")\n'+constants+'\n'+definitions+'\n'+stm.join('\n'));const results=cases.map(c=>{let actual=ctx.plots['X_'+c.name].data[0].value;if(Number.isNaN(actual))actual=null;return {...c,actual,passed:equal(actual,c.expected)};});
 const report={passed:results.every(c=>c.passed),checks:results.length,cases:results};fs.writeFileSync(path.join(resultDir,'extension-fixtures.json'),JSON.stringify(report,null,2));if(!report.passed)throw Error('Extension fixture fail '+results.filter(c=>!c.passed).map(c=>c.name));return report;
}

// Kiểm ngày UTC+7 với oracle timezone độc lập, bao gồm biên mili-giây.
async function run400Calendar(source,ledgerFile){
 const dateSet=new Set(['2007-07-03','2012-02-29','2020-12-31','2026-12-11']);
 if(ledgerFile){const ledger=oracle400Ledger(ledgerFile);for(const row of ledger.sourceRows){dateSet.add(row.date);for(const key of ['src1','src2','src3','src5','src7','src10'])if(/^\d{8}$/.test(row[key]||''))dateSet.add(row[key].slice(0,4)+'-'+row[key].slice(4,6)+'-'+row[key].slice(6,8));}}
 const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}),zone=new Intl.DateTimeFormat('en',{timeZone:'Asia/Ho_Chi_Minh',timeZoneName:'longOffset'});const cases=[];
 for(const date of [...dateSet].sort()){const day=Date.parse(date+'T00:00:00+07:00');if(!zone.format(day).includes('GMT+07:00'))throw Error('Timezone không làUTC+7 ở'+date);for(const offset of [-1,0,1,43200000,86399999,86400000]){const stamp=day+offset,parts=Object.fromEntries(formatter.formatToParts(stamp).map(p=>[p.type,p.value]));const expected=Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day))-25200000;cases.push([stamp,expected]);}}
 const lines=source.split('\n'),start=lines.findIndex(l=>l.startsWith('f_day('));let end=start+1;while(end<lines.length&&(/^[ \t]/.test(lines[end])||!lines[end].trim()))end++;if(start<0)throw Error('Thiếu f_day');
 const code='//@version=6\nindicator("Calendar4.0")\nconst string TZ="Asia/Ho_Chi_Minh"\nconst int DAY_MS=86400000\n'+lines.slice(start,end).join('\n')+'\n'+[`array<string> checks=str.split(${JSON.stringify(cases.map(v=>v.join(',')).join(';'))},";")`,'int n=0','for i=0 to array.size(checks)-1','    array<string> fields=str.split(array.get(checks,i),",")','    int stamp=int(str.tonumber(array.get(fields,0)))','    int wanted=int(str.tonumber(array.get(fields,1)))','    if f_day(stamp)!=wanted','        runtime.error("UTC7 mismatch@"+str.tostring(stamp))','    n += 1','if not na(f_day(int(na)))','    runtime.error("NgàyNA không được thành0")','plot(n+1,"checks")'].join('\n');
 activeEngine=new PineTS([{open:1,high:1,low:1,close:1,volume:0,openTime:1,closeTime:2}],'TVC:VN10Y','D',1);const ctx=await activeEngine.run(code);const n=ctx.plots.checks.data[0].value;if(n!==cases.length+1)throw Error('Thiếu kiểm ngày');const result={passed:true,checks:n,distinctDates:dateSet.size,oracle:'Intl Asia/Ho_Chi_Minh; kiểm GMT+07:00 trên mọi ngày nguồn và ±1ms ở biên',domain:'2007+ theo ledger, không claim các đổi múi giờ VN trước đó'};fs.writeFileSync(path.join(resultDir,'calendar.json'),JSON.stringify(result,null,2));return result;
}

// Canonical giữ render-ring 841 bar cuối; model/events so từng bar, render so mốc cuối.
async function run400ProductionParity(source,baseline){
 const isEveryBar=k=>k==='nativeTestsComplete'||k==='ok'||k==='outcomesSize'||k==='episodesSize'||/^d(5|20)_/.test(k)||/^group/.test(k)||/^states_/.test(k)||/^runs_/.test(k)||/^ep/.test(k)||/^o\d+_/.test(k)||/^cover\d+$/.test(k);
 const selected=Object.fromEntries(Object.entries(probes).map(([k,e])=>[k,isEveryBar(k)?e:`barstate.islast ? (${e}):na`]));
 activeEngine=new PineTS(data,'TVC:VN10Y','D',N);const ctx=await activeEngine.run(mockSource(source,'Nghiên cứu',selected,false));let checks=0,count=0,maxNumericDifference=0;const differences=[],rounding=precisionAudit();
 for(const k of Object.keys(selected)){const actual=ctx.plots['D_'+k].data.map(x=>x.value);if(actual.length!==N)throw Error('Production trace thiếu '+k);const indices=isEveryBar(k)?Array.from({length:N},(_,i)=>i):[N-1];for(const i of indices){checks++;const before=baseline[k][i],after=actual[i];if(typeof before==='number'&&typeof after==='number'&&Number.isFinite(before)&&Number.isFinite(after))maxNumericDifference=Math.max(maxNumericDifference,Math.abs(before-after));const relation=compareMetric(k,before,after);if(relation===1)recordPrecision(rounding,k,before,after);if(relation<0){count++;if(differences.length<30)differences.push({metric:k,bar:i,before,after});}}}
 const result={passed:count===0,checks,differenceCount:count,roundingBoundary:rounding,differences,maxNumericDifference,allBarMetrics:Object.keys(selected).filter(isEveryBar).length,tailOnlyMetrics:Object.keys(selected).filter(k=>!isEveryBar(k)).length,note:'Không override canonical guard. Model/QA/caches/events so từngbar; bufferchỉrender so đúng mốc cuối.'};fs.writeFileSync(path.join(resultDir,'production-parity.json'),JSON.stringify(result,null,2));if(!result.passed)throw Error('Production parity fail '+JSON.stringify(differences.slice(0,3)));return result;
}

// So sánh sáu đường vẽ toàn lịch sử và kiểm nến cuối còn mở không bị vẽ.
async function run400Plots(baseline,candidate){
 let checks=0;const cases=[];const titles=['1Y (%)','2Y (%)','3Y (%)','5Y (%)','7Y (%)','10Y (%)'];
 for(const opened of [false,true]){
  const candles=data.map(row=>({...row}));if(opened){candles[N-1].openTime=Date.now()-3600000;candles[N-1].closeTime=Date.now()+86400000;}
  const result=[];for(const source of [baseline,candidate]){activeEngine=new PineTS(candles,'TVC:VN10Y','D',N);const ctx=await activeEngine.run(mockSource(source,'Báo cáo',{ready:'plotReady ? 1:0',slots:'processedSlots'},false));result.push(ctx);}
  for(const title of titles){const a=result[0].plots[title].data,b=result[1].plots[title].data;if(a.length!==N||b.length!==N)throw Error('Plot thiếu lịch sử '+title);for(let i=0;i<N;i++){checks++;if(!equal(a[i].value,b[i].value))throw Error('Plot khác '+title+' bar'+i);}if(opened){checks++;if(!Number.isNaN(b.at(-1).value)&&b.at(-1).value!=null)throw Error('Plot đang vẽ nến chưa đóng');}}
  const closedSlots=result[1].plots.D_slots.data.at(-1).value;checks++;if(closedSlots!==(opened?N-1:N))throw Error('Plot fixture chưa thực sự có bar mở');cases.push({lastBarOpen:opened,bars:N,committedSlots:closedSlots});
 }
 const report={passed:true,checks,cases,notes:'Canonical render guard giữ nguyên; không dùng override lưu ring.'};fs.writeFileSync(path.join(resultDir,'plots.json'),JSON.stringify(report,null,2));return report;
}

let activeEngine;
async function run500Pages(source){
 const result=[];
 for(const page of ['Tương đồng tương đối','Tương đồng động lực','Độ bền hướng lợi suất','Vị trí đa cửa sổ','Ma trận hiện tại','Bốn kiểu tái định giá']){
  const technical=['Vị trí đa cửa sổ','Ma trận hiện tại','Bốn kiểu tái định giá'].includes(page),view=technical?'Phân tích':'Nghiên cứu';
  let selected=source.replace(/input\.string\("Phân bố 20P", "Trang Nghiên cứu"/,`input.string("${technical?'Phân bố 20P':page}", "Trang Nghiên cứu"`).replace(/input\.string\("Tổng quan", "Trang Phân tích"/,`input.string("${technical?page:'Tổng quan'}", "Trang Phân tích"`);
  const probes={slots:'processedSlots',tests:'testCount',episodeN:'array.size(episodes)',outcomeN:'array.size(outcomes)',levelCount:'v5Level.count',shortCount:'v5Short.count'};
  if(page==='Tương đồng tương đối'||page==='Tương đồng động lực'){probes.archive='array.size(v4AnalogArchive)';if(page==='Tương đồng tương đối')probes.zArchive='array.size(v5ZArchive)';}
  if(page==='Độ bền hướng lợi suất')probes.archive='array.size(v5RobustArchive)';
  if(page==='Vị trí đa cửa sổ')probes.tenorCount='array.get(v5Tenors,5).count';
  activeEngine=new PineTS(data,'TVC:VN10Y','D',N);const ctx=await activeEngine.run(mockSource(selected,view,probes));const actual=Object.fromEntries(Object.keys(probes).map(k=>[k,ctx.plots['D_'+k].data.at(-1).value]));
  const expected={slots:N,tests:Number(source.match(/const int EXPECTED_TESTS = (\d+)/)[1]),episodeN:0,outcomeN:0,levelCount:2521,shortCount:2521};
  if('archive' in probes)expected.archive=page==='Độ bền hướng lợi suất'?31:N;if('zArchive' in probes)expected.zArchive=N;if('tenorCount' in probes)expected.tenorCount=2521;
  for(const k of Object.keys(expected))if(actual[k]!==expected[k])throw Error('Page500 '+page+' '+k+':'+actual[k]+'!='+expected[k]);
  result.push({page,passed:true,expected,actual});
 }
 const out={passed:true,sourceSHA256:crypto.createHash('sha256').update(source).digest('hex'),bars:N,cases:result};fs.writeFileSync(path.join(resultDir,'new500-pages.json'),JSON.stringify(out,null,2));return out;
}
(async()=>{
 const files=process.argv.slice(2);if(files[0]==='--500-pages-only'){console.log(JSON.stringify(await run500Pages(fs.readFileSync(files[1],'utf8')),null,2));return;}let ledgerPath=null;const ledgerArg=files.indexOf('--ledger');if(ledgerArg>=0){if(!files[ledgerArg+1])throw Error('Expected CSV after --ledger');ledgerPath=files[ledgerArg+1];files.splice(ledgerArg,2);}if(files[0]==='--plots-only'){if(files.length!==3)throw Error('Expected --plots-only baseline.pine candidate.pine');const r=await run400Plots(fs.readFileSync(files[1],'utf8'),fs.readFileSync(files[2],'utf8'));console.log(JSON.stringify(r,null,2));return;}if(files[0]==='--calendar-only'){if(files.length!==2)throw Error('Expected --calendar-only candidate.pine');const r=await run400Calendar(fs.readFileSync(files[1],'utf8'),ledgerPath);console.log(JSON.stringify(r,null,2));return;}if(files[0]==='--extensions-only'){if(files.length!==2)throw Error('Expected --extensions-only candidate.pine');const r=await run400ExtraFixtures(fs.readFileSync(files[1],'utf8'));console.log(JSON.stringify({passed:r.passed,checks:r.checks},null,2));return;}if(files[0]==='--pages-only'){if(files.length!==2)throw Error('Expected --pages-only candidate.pine');const source=fs.readFileSync(files[1],'utf8');activeEngine=new PineTS(data,'TVC:VN10Y','D',N);const reference=await activeEngine.run(mockSource(source,'Nghiên cứu',{state:'array.get(states,1)'}));const r=await run400PageHooks(source,reference.plots.D_state.data.map(x=>x.value));console.log(JSON.stringify(r,null,2));return;}if(files[0]==='--ledger-core-only'){if(files.length!==2||!ledgerPath)throw Error('Expected --ledger-core-only candidate.pine --ledger ledger.csv');oracle400Ledger(ledgerPath);const r=await run400BaseLedger(fs.readFileSync(files[1],'utf8'),ledgerPath);console.log(JSON.stringify(r,null,2));return;}if(files[0]==='--modules-only'){if(files.length!==2)throw Error('Expected --modules-only candidate.pine');const result=await run400Fixtures(fs.readFileSync(files[1],'utf8'),ledgerPath);console.log(JSON.stringify(result,null,2));return;}if(files[0]==='--new31-only'){if(files.length!==2)throw Error('Expected --new31-only candidate.pine');const result=await run31Fixtures(fs.readFileSync(files[1],'utf8'));console.log(JSON.stringify({passed:result.passed,new31Checks:result.checks},null,2));return;}if(files[0]==='--helpers-only'){if(files.length!==2)throw Error('Expected --helpers-only candidate.pine');const result=await runHelperFixtures(fs.readFileSync(files[1],'utf8'));console.log(JSON.stringify({passed:result.passed,helperChecks:result.checks,report:path.join(resultDir,'helper-fixtures.json')},null,2));return;}if(files.length!==2)throw Error('Expected baseline and candidate paths');
 const sources=files.map(f=>fs.readFileSync(f,'utf8'));
 const report={legacyDiagnosticRetainsRenderHistory:true,bars:N,tolerance:1e-8,mockAdapter:true,sourceHashes:files.map((f,i)=>({file:path.basename(f),bytes:Buffer.byteLength(sources[i]),sha256:crypto.createHash('sha256').update(sources[i]).digest('hex')})),views:[]};
 let candidateStates=null,baselineReference=null;
 for(const view of ['Báo cáo','Nghiên cứu']){
  const runs=[];
  for(const [sourceIndex,file] of files.entries()){activeEngine=new PineTS(data,'TVC:VN10Y','D',N);const ctx=await activeEngine.run(mockSource(sources[sourceIndex],view,probes,true));const traces=Object.fromEntries(Object.keys(probes).map(k=>[k,ctx.plots['D_'+k].data.map(v=>v.value)]));runs.push(traces);}
  const diff=[],rounding=precisionAudit();let differenceCount=0;for(const k of Object.keys(probes)){if(runs[0][k].length!==N||runs[1][k].length!==N)throw Error('Truncated trace '+k);for(let i=0;i<N;i++){const before=runs[0][k][i],after=runs[1][k][i],relation=compareMetric(k,before,after);if(relation===1)recordPrecision(rounding,k,before,after);if(relation<0){differenceCount++;if(diff.length<30)diff.push({metric:k,bar:i,before,after});}}}
  candidateStates=runs[1].states_1;baselineReference=runs[0];
  if(runs.some(r=>view==='Nghiên cứu' ? r.episodesSize.at(-1)!==3||r.outcomesSize.at(-1)!==63 : r.episodesSize.at(-1)!==0||r.outcomesSize.at(-1)!==0))throw Error('View guard not exercised: '+view);
  const counts=runs.map(r=>r.states_1.reduce((a,s)=>(a[s]=(a[s]||0)+1,a),{}));
  report.views.push({view,metrics:Object.keys(probes).length,comparisons:N*Object.keys(probes).length,differenceCount,roundingBoundary:rounding,differences:diff,stateCounts:counts,tail:runs.map(r=>Object.fromEntries(Object.entries(r).filter(([k])=>!k.startsWith('o')).map(([k,v])=>[k,v.at(-1)])))});
  if(process.env.YCL_WRITE_TRACES==='1')fs.writeFileSync(path.join(resultDir,view==='Báo cáo'?'report':'research')+'-traces.json',JSON.stringify(runs));
 }
 report.helperFixtures=await runHelperFixtures(sources[1]);
 report.new31Fixtures=await run31Fixtures(sources[1]);
 report.moduleFixtures=await run400Fixtures(sources[1],ledgerPath);
 report.baseLedger=await run400BaseLedger(sources[1],ledgerPath);
 report.modulePageHooks=await run400PageHooks(sources[1],candidateStates);
 report.extensionFixtures=await run400ExtraFixtures(sources[1]);
 report.calendar=await run400Calendar(sources[1],ledgerPath);
 report.productionParity=await run400ProductionParity(sources[1],baselineReference);
 report.plotParity=await run400Plots(sources[0],sources[1]);
 report.sourceUnchanged=files.every((f,i)=>fs.readFileSync(f,'utf8')===sources[i]);
 report.passed=report.sourceUnchanged&&report.views.every(v=>v.differenceCount===0)&&report.views.every(v=>v.tail.every(t=>t.nativeTestsComplete===1));
 fs.writeFileSync(path.join(resultDir,'results.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({passed:report.passed,helperChecks:report.helperFixtures.checks,new31Checks:report.new31Fixtures.checks,moduleUnitChecks:report.moduleFixtures.unitChecks,moduleLedgerChecks:report.moduleFixtures.ledgerChecks,baseLedgerChecks:report.baseLedger.checks||0,modulePageChecks:report.modulePageHooks.checks,extensionChecks:report.extensionFixtures.checks,calendarChecks:report.calendar.checks,productionChecks:report.productionParity.checks,plotChecks:report.plotParity.checks,bars:N,metricsPerView:Object.keys(probes).length,comparisons:report.views.reduce((n,v)=>n+v.comparisons,0),differences:report.views.reduce((n,v)=>n+v.differenceCount,0),report:path.join(resultDir,'results.json')},null,2));
 if(!report.passed)process.exitCode=1;
})().catch(e=>{fs.writeFileSync(path.join(resultDir,'transpiled-failure.js'),String(activeEngine?.transpiledCode));console.error(e.stack);process.exitCode=1});
