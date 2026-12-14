// So sánh từng bar bằng dữ liệu giả; chỉ sửa adapter/input trong bộ nhớ.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const resultDir=process.env.YCL_TEST_OUTPUT || path.join(__dirname,'.results','310');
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
function mockSource(source,view){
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
 source+='\n'+Object.entries(probes).map(([k,e])=>{if(ring&&k==='historySize')e='levels.count';if(ring&&/^cover\d+$/.test(k))e=`f_coverage(acceptedPrefix,processedSlots,${k.slice(5)})`;const d=k.match(/^d(1|60)_(\d)$/);if(ring&&d)e=`f_delta_covered(array.get(bond,${d[2]}).values,${d[1]},coverage${d[1]})`;return `plot(${e},"D_${k}")`;}).join('\n');
 return source;
}
function equal(a,b){return a==null&&b==null || Number.isNaN(a)&&Number.isNaN(b) || typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<=1e-8 || a===b;}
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
let activeEngine;
(async()=>{
 const files=process.argv.slice(2);if(files[0]==='--new31-only'){if(files.length!==2)throw Error('Expected --new31-only candidate.pine');const result=await run31Fixtures(fs.readFileSync(files[1],'utf8'));console.log(JSON.stringify({passed:result.passed,new31Checks:result.checks},null,2));return;}if(files[0]==='--helpers-only'){if(files.length!==2)throw Error('Expected --helpers-only candidate.pine');const result=await runHelperFixtures(fs.readFileSync(files[1],'utf8'));console.log(JSON.stringify({passed:result.passed,helperChecks:result.checks,report:path.join(resultDir,'helper-fixtures.json')},null,2));return;}if(files.length!==2)throw Error('Expected baseline and candidate paths');
 const sources=files.map(f=>fs.readFileSync(f,'utf8'));
 const report={bars:N,tolerance:1e-8,mockAdapter:true,sourceHashes:files.map((f,i)=>({file:path.basename(f),bytes:Buffer.byteLength(sources[i]),sha256:crypto.createHash('sha256').update(sources[i]).digest('hex')})),views:[]};
 for(const view of ['Báo cáo','Nghiên cứu']){
  const runs=[];
  for(const [sourceIndex,file] of files.entries()){activeEngine=new PineTS(data,'TVC:VN10Y','D',N);const ctx=await activeEngine.run(mockSource(sources[sourceIndex],view));const traces=Object.fromEntries(Object.keys(probes).map(k=>[k,ctx.plots['D_'+k].data.map(v=>v.value)]));runs.push(traces);}
  const diff=[];let differenceCount=0;for(const k of Object.keys(probes)){if(runs[0][k].length!==N||runs[1][k].length!==N)throw Error('Truncated trace '+k);for(let i=0;i<N;i++)if(!equal(runs[0][k][i],runs[1][k][i])){differenceCount++;if(diff.length<30)diff.push({metric:k,bar:i,before:runs[0][k][i],after:runs[1][k][i]});}}
  if(runs.some(r=>view==='Nghiên cứu' ? r.episodesSize.at(-1)!==3||r.outcomesSize.at(-1)!==63 : r.episodesSize.at(-1)!==0||r.outcomesSize.at(-1)!==0))throw Error('View guard not exercised: '+view);
  const counts=runs.map(r=>r.states_1.reduce((a,s)=>(a[s]=(a[s]||0)+1,a),{}));
  report.views.push({view,metrics:Object.keys(probes).length,comparisons:N*Object.keys(probes).length,differenceCount,differences:diff,stateCounts:counts,tail:runs.map(r=>Object.fromEntries(Object.entries(r).filter(([k])=>!k.startsWith('o')).map(([k,v])=>[k,v.at(-1)])))});
  if(process.env.YCL_WRITE_TRACES==='1')fs.writeFileSync(path.join(resultDir,view==='Báo cáo'?'report':'research')+'-traces.json',JSON.stringify(runs));
 }
 report.helperFixtures=await runHelperFixtures(sources[1]);
 report.new31Fixtures=await run31Fixtures(sources[1]);
 report.sourceUnchanged=files.every((f,i)=>fs.readFileSync(f,'utf8')===sources[i]);
 report.passed=report.sourceUnchanged&&report.views.every(v=>v.differenceCount===0)&&report.views.every(v=>v.tail.every(t=>t.nativeTestsComplete===1));
 fs.writeFileSync(path.join(resultDir,'results.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({passed:report.passed,helperChecks:report.helperFixtures.checks,new31Checks:report.new31Fixtures.checks,bars:N,metricsPerView:Object.keys(probes).length,comparisons:report.views.reduce((n,v)=>n+v.comparisons,0),differences:report.views.reduce((n,v)=>n+v.differenceCount,0),report:path.join(resultDir,'results.json')},null,2));
 if(!report.passed)process.exitCode=1;
})().catch(e=>{fs.writeFileSync(path.join(resultDir,'transpiled-failure.js'),String(activeEngine?.transpiledCode));console.error(e.stack);process.exitCode=1});
