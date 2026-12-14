"""Oracle độc lập từ ledger QA, giữ mọi slot kể cả thiếu."""
import csv, math, hashlib, json, argparse
from pathlib import Path
parser=argparse.ArgumentParser(description='Oracle local 5.0; không tải hay ghi lại feed.')
parser.add_argument('ledger',type=Path)
parser.add_argument('--out',type=Path,default=Path(__file__).parent/'.results'/'500'/'oracle')
args=parser.parse_args()
p=args.ledger
args.out.mkdir(parents=True,exist_ok=True)
rows=list(csv.DictReader(p.open()))
ys=[[None if r['y'+str(j)]=='NA' else float(r['y'+str(j)]) for j in [1,2,3,5,7,10]] for r in rows]
accepted=[r['accepted']=='1' for r in rows]
def rms(xs): return math.sqrt(sum(x*x for x in xs)/len(xs))
def feat(y):
    if any(x is None for x in y): return None
    a,b,c,d,e,f=y
    return [100*(b+d+f)/3,50*(a+b),100*(f-b),100*(d-.625*b-.375*f),100*(d-c)]
f=[feat(y) for y in ys]
d=[]
z=[]
for i in range(len(rows)):
    valid=i>=20 and accepted[i] and accepted[i-20] and sum(accepted[i-20:i+1])>=.8*21
    d.append([100*(ys[i][j]-ys[i-20][j]) for j in range(6)] if valid else None)
    prior=[x for x in f[i-252:i] if x is not None] if i>=252 else []
    if f[i] is not None and len(prior)>=227:
        means=[sum(x[j] for x in prior)/len(prior) for j in range(5)]
        sd=[math.sqrt(max(0,sum(x[j]**2 for x in prior)/len(prior)-means[j]**2)) for j in range(5)]
        z.append([(f[i][j]-means[j])/sd[j] for j in range(5)] if all(x>0 for x in sd) else None)
    else: z.append(None)
def sign(x): return 1 if x>0 else -1 if x<0 else 0
def select(t,mode,cap):
    pool=[]; features=0
    if f[t] is None or d[t] is None or (mode==1 and z[t] is None): return 0,0,[]
    for i in range(t-20):
        if f[i] is None or d[i] is None or (mode==1 and z[i] is None): continue
        features+=1
        dyn=rms([(a-b)/5 for a,b in zip(d[i],d[t])])
        if mode==2:
            if dyn<=2: pool.append((i,dyn))
            continue
        if sign(f[i][2])!=sign(f[t][2]): continue
        if mode==0:
            shape=rms([(f[i][2]-f[t][2])/25,(f[i][3]-f[t][3])/10,(f[i][4]-f[t][4])/25])
            env=rms([(f[i][0]-f[t][0])/50,(f[i][1]-f[t][1])/50])
        else:
            shape=rms([z[i][j]-z[t][j] for j in [2,3,4]])
            env=rms([z[i][j]-z[t][j] for j in [0,1]])
        total=rms([shape,dyn,env])
        if max(shape,dyn,env)<=3 and total<=2: pool.append((i,total))
    chosen=[]
    for _ in range(5):
        best=None
        for i,value in pool:
            if any(abs(i-j)<=20 or (cap and rows[i]['date'][:4]==rows[j]['date'][:4]) for j,_ in chosen): continue
            if best is None or value<best[1]-1e-10 or (abs(value-best[1])<=1e-10 and i<best[0]): best=(i,value)
        if best is not None: chosen.append(best)
    return features,len(pool),chosen

def robust(t,h=20,omit=-1,threshold=5,drop=False):
    kept=[j for j in range(6) if j!=omit]
    vals=[]; valid=True; shock=None
    if drop:
        pairs=[]
        for k in range(t-h+1,t+1):
            changes=[100*(ys[k][j]-ys[k-1][j]) if ys[k][j] is not None and ys[k-1][j] is not None else None for j in kept]
            if any(x is None for x in changes): valid=False
            pairs.append((k,sum(abs(x) for x in changes if x is not None)))
        shock=max(pairs,key=lambda x:x[1])[0]
    for j in kept:
        if ys[t][j] is None or ys[t-h][j] is None or sum(ys[k][j] is not None for k in range(t-h,t+1))<math.ceil((h+1)*.8): valid=False; continue
        move=100*(ys[t][j]-ys[t-h][j])
        if drop and valid: move-=100*(ys[shock][j]-ys[shock-1][j])
        vals.append(move)
    up=sum(v>=threshold for v in vals); down=sum(v<=-threshold for v in vals)
    direction=1 if up>=math.ceil(len(kept)*2/3) and not down else -1 if down>=math.ceil(len(kept)*2/3) and not up else 0
    label='THIẾU' if not valid else 'TĂNG RỘNG' if direction==1 else 'GIẢM RỘNG' if direction==-1 else 'CHƯA VƯỢT BIÊN' if up+down==0 else 'CỤC BỘ 1 KỲ HẠN' if up+down==1 else 'CỤC BỘ / TRÁI CHIỀU'
    return {'valid':valid,'direction':direction,'up':up,'down':down,'n':len(vals),'mean':sum(vals)/len(vals) if vals else None,'label':label,'shock':rows[shock]['date'] if shock else None,'moves':vals}

lines=['# Oracle ledger độc lập NEW5.0','',f"Nguồn: `{p}`; SHA256 `{hashlib.sha256(p.read_bytes()).hexdigest()}`. {len(rows):,} slot, {sum(accepted):,} cohort accepted; giữ NA, không nén lịch. Yield đầu vào %, Δ và ngưỡng bp. Thời điểm cuối ledger: {rows[-1]['date']}. Không phải dữ liệu tải mới.",'','## Tương đồng','', '“Z90 prior” ở đây là **252 slot trước, ít nhất227/252 hợp lệ (≥90%)**, sigma population; không phải cửa sổ90phiên, không percentile. Các mốc lịch sử dùng phân phối tại chính mốc; không nhìn dữ liệu sau đích. Scale/cổng giữ source: absolute4.0; relative RMS3≤2/mỗi phần≤3+cùng dấu slope; dynamics RMS6Δ20/5≤2 không cổng hình/mức/dấu dốc.','', '| Đích | Kiểu | ≤1/năm | Feature | Qua cổng | Top5 ngày (theo hạng) |','|---|---|---:|---:|---:|---|']
result={}
for date in ['2026-12-11','2026-06-30']:
    t=next(i for i,r in enumerate(rows) if r['date']==date)
    result[date]={}
    for mode,name in enumerate(['Tuyệt đối','Tương đối z','Chỉ động lực']):
        for cap in [False,True]:
            features,pool,chosen=select(t,mode,cap)
            value={'features':features,'pool':pool,'picks':[{'date':rows[i]['date'],'distance':v,'slot':i+1} for i,v in chosen]}
            result[date][f'{mode}_{cap}']=value
            lines.append(f"| {date} | {name} | {'Bật' if cap else 'Tắt'} | {features} | {pool} | "+'; '.join(rows[i]['date'] for i,_ in chosen)+' |')
lines+=['','Feature/qua cổng đếm mốc i với i+20<đích; checkbox năm chỉ lọc bước chọn, không đổi pool. Greedy≤5, EPS1e−10 hòa chọn sớm; cách mọi mốc đã chọn>20slot. Không ép đủ, selector không đọc outcome.','', '## Độ bền tại 11/12/2026','', 'Ngưỡng cơ sở5bp. Rộng≥ceil(2n/3), không kỳ hạn ngược vượt biên; phải đủ mọi kỳ hạn giữ lại. Cùng5bp cho15/20/30P; không tự scale theo chân trời.','', '| Ca | Kết luận | ↑ / ↓ / n | MeanΔ bp |','|---|---|---|---:|']
t=next(i for i,r in enumerate(rows) if r['date']=='2026-12-11')
cases=[('15P',15,-1,5,False),('20P ×1',20,-1,5,False),('30P',30,-1,5,False)]+[(f'20P bỏ{tenor}Y',20,j,5,False) for j,tenor in enumerate([1,2,3,5,7,10])]+[('20P biên×.75',20,-1,3.75,False),('20P biên×1.25',20,-1,6.25,False),('20P bỏ phiên mạnh nhất',20,-1,5,True)]
result['robust']={}
for name,h,o,threshold,drop in cases:
    r=robust(t,h,o,threshold,drop);result['robust'][name]=r
    lines.append(f"| {name} | {r['label']} | {r['up']} / {r['down']} / {r['n']} | {r['mean']:.4f} |")
shock=result['robust']['20P bỏ phiên mạnh nhất']['shock']
lines+=['',f'Phiên mạnh nhất theo tổng|Δ1| chung6kỳ hạn trong20P: **{shock}**; bỏ cùng contribution ngày đó trên cả6. Chưa vượt biên/cục bộ không được chấm “vững hướng rộng”. 12ca là kịch bản liên quan, không mẫu độc lập hay xác suất.','', '## Giới hạn kiểm chứng','', 'Oracle Python đọc ledger QA đã xuất, chưa so native screenshot/compile của5.0. Phép tính float Python có thể khác vài ULP Pine; không nới cổng để khớp. Kết quả as-of causal trên feed hiện được lưu, không chứng minh dữ liệu vintage chưa sửa. Không suy lợi nhuận trái phiếu, nhân quả hay dự báo. Chưa là kiểm định toàn bộ giai đoạn trước/từ2023; hai đích chỉ là hai mốc đối chiếu.']
(args.out/'ORACLE.md').write_text('\n'.join(lines)+'\n')
(args.out/'oracle_results.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
print('\n'.join(lines))
