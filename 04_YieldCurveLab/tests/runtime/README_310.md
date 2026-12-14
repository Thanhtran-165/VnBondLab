# Differential local NEW3.0 → NEW3.1

Bộ thử phát triển từ `differential_300.cjs` đã có kiểm input view và guard Episode. Chỉ thay adapter/input trong bộ nhớ; không sửa Pine hoặc dùng browser.

## Chạy

Từ repo `04_YieldCurveLab`:

```sh
npm ci --prefix tests/runtime --ignore-scripts --no-audit --no-fund
node tests/runtime/differential_310.cjs src/VN_YieldCurveLab_NEW_3_0.pine src/VN_YieldCurveLab_NEW_3_1.pine
```

Dependency PineTS được khóa bởi package-lock hiện có; không thay dependency hoặc script300. Sau khi cài dependency, không dùng mạng (`fetch` bị chặn).

Kết quả mặc định `tests/runtime/.results/310/`; đổi bằng `YCL_TEST_OUTPUT`. Bật `YCL_WRITE_TRACES=1` để lưu đầy đủ trace. Exit khác 0 khi thiếu metric/bar, view không được bật thật, source thay đổi, self-check thiếu, fixture sai, hoặc có khác biệt.

## Differential lõi giữ nguyên

2.605 bar × 532 metric × hai view Báo cáo/Nghiên cứu. Input không bị cắt; CAP840 của source giữ nguyên. So toàn bộ delta 1/5/20/60P, level/slope/belly/rank/score/decomposition, prefix coverage, ring tails, state/run, Episode, Outcome n/sum/latest và early/late n/sum. Delta1/60 được tính function mỗi bar. Fixture có missing/gap/shock/ngày nguồn lệch, đủ S0–S6.

Dung sai tuyệt đối `1e-8`, NA phải khớp. Assert view Nghiên cứu thực sự tạo 63 outcomes/3 episodes; Báo cáo không tạo ledger này. Source được chụp và tính SHA trước khi chạy, kiểm lại cuối lượt.

## Fixture độc lập NEW3.1

Harness chạy 72 fixture cũ và thêm **163 kiểm tra NEW3.1**, dùng chính thân helper trích từ candidate. Expected được khai báo độc lập, không lấy output candidate làm chuẩn. Chạy riêng phần mới:

```sh
node tests/runtime/differential_310.cjs --new31-only src/VN_YieldCurveLab_NEW_3_1.pine
```

Kết quả `.results/310/new31-fixtures.json`. Exit khác 0 khi bất kỳ fixture sai.

- **Rank (28 kiểm tra):** sáu tenor với prior 1..756 và current tách riêng, Q252/Q756 gồm 0%,100% và midrank ties. Giá trị current cực lớn phát hiện dùng sai offset0. Kiểm warmup 252/253, history757, NA value, đúng biên đủ 90% ở 252 và756: 25/26 ô thiếu trong252 và75/76 ô thiếu trong756.
- **Đóng góp (32):** d2/3,d5/3,d10/3 và tổng, số âm/dương/0/phân số; chỉ cần một đầu vào NA thì cả bốn output NA. Call site source sử dụng Δ20 indices1/3/5 tương ứng 2Y/5Y/10Y.
- **Tập trung (50):** max|Δ|/sum|Δ| trên đúng sáu kỳ hạn, tên leader và số ties; signed/mixed, tất cả đồng hạng, ties trong/ngoài EPS, zero tổng, NA bất kỳ, kích thước5/7. Zero/thiếu trả NA cùng leader “—”, ties0.
- **Hướng median (6), độ bền giai đoạn (14):** ngưỡng±5 inclusive; đủ n=10 cả hai kỳ mới nêu hướng, n=9/0 hay medianNA ưu tiên “Thiếu mẫu”, kiểm đủ chín cặp hướng.
- **Đồng thuận (8), xác nhận (4), headline (14), status (7):** thiếu nhãn/readyfalse, nhãn bằng/khác qua ba ngưỡng; run2 chưa xác nhận/run3 xác nhận; S1 không đồng nhất đứng yên; headline chỉ mô tả sáu Δ20 qua biên, tách khỏi status xác nhận. Kiểm tên một/hai kỳ hạn, X/6 khi trên hai kỳ hạn, hai hướng, zero/all-under và biên thập phân 2,5 bp. Status phân biệt run2/run3, đồng thời nêu X/6; ready=false không giả thiếu dữ liệu thành 0/6.

Fixture helper dùng threshold dương. Headline hiện có kiểm kích thước đúng sáu và từng giá trị hợp lệ: mảng sai kích thước hoặc có NA phải trả “Chưa đủ dữ liệu để kết luận”, kể cả ready=true. Không khẳng định hành vi các helper khác ngoài hợp đồng đã ghi.

## Kết quả xác minh

Baseline NEW3.0 SHA256 `da372f285d63001be4997f45d269a710b2f0cb2bd71a6dfb18d45f635d1aa77d`, 59.009 bytes. Candidate NEW3.1 SHA256 `cbda0819c8c3e63f37cb0f16f6cd19d93bf555fbd41ebd0ac04eb3ab9151ecc3`, 72.810 bytes.

Lượt tích hợp cuối, đúng SHA cbda nêu trên: **532 metric × 2.605 bar × 2 view = 2.771.720 phép so, 0 khác biệt**, 72 fixture cũ và 163 fixture NEW3.1 đều pass, exit code 0. Source không đổi trong khi chạy. Hai view được assert thật: Báo cáo không tạo ledger; Nghiên cứu có 63 outcomes và 3 episodes. Phủ S0/S1/S2/S3/S4/S5/S6 lần lượt 68/225/582/565/171/214/780 bar ở cả hai phiên bản. `results.json` ghi SHA, fixture và kết quả từng view.

## Giới hạn

Mock adapter/PineTS không xác minh nguồn thật, UI hoặc runtime TradingView. Các trang mới cần kiểm native riêng. Không suy diễn đồng nhất lõi thành bằng chứng cho tính năng mới chưa có fixture.
