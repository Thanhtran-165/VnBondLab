# Regression FINAL4.0 R7

Baseline bất biến: NEW3.1 commit `11ff8ad13abd6a1ddafd8d9948923b1ed5075e38`, SHA `cbda0819c8c3e63f37cb0f16f6cd19d93bf555fbd41ebd0ac04eb3ab9151ecc3`.

```sh
cd 04_YieldCurveLab
npm ci --prefix tests/runtime --ignore-scripts --no-audit --no-fund
node tests/runtime/differential_400.cjs src/VN_YieldCurveLab_NEW_3_1.pine src/VN_YieldCurveLab_NEW_4_0.pine --ledger /duong-dan/tradingview-qa-ledger-2007-2026.csv
```

PineTS khóa ở 0.13.1. Không dùng browser hoặc mạng khi chạy; adapter sáu tenor được mock trong bộ nhớ, không sửa Pine trên đĩa. Kết quả mặc định `tests/runtime/.results/400/`; đổi bằng `YCL_TEST_OUTPUT`, lưu trace bằng `YCL_WRITE_TRACES=1`. Source được snapshot/SHA trước lượt và so lại cuối lượt. Exit khác 0 khi có sai khác ngoài quy tắc so số, thiếu bar/metric, view không active thật hoặc fixture thất bại.

## Hai lớp parity cho tối ưu R7

1. Diagnostic 532 metric ×2.605 bar ×hai view Báo cáo/Nghiên cứu =2.771.720 phép so. Chỉ trong bản chạy diagnostic ở bộ nhớ, guard `v4StoreRender` của candidate được bật toàn lịch sử để so được các buffer trung gian trước mốc cuối. Không đổi adapter QA, model, native series, archive hoặc Episode. Đây không phải kết quả performance của canonical.
2. Chạy lại **canonical guard không override**: model/QA/cache 5/20/state/run/Episode/outcome được so từng bar; các buffer chỉ dùng render được so đúng bar cuối. Dữ liệu render cũ không còn cần được ghi mọi bar, nhưng không được thay kết quả hiện tại. Sáu plot được kiểm toàn lịch sử ở cả case tất cả nến đóng và case nến cuối mở; bar mở phải NA và không tăng committedSlots.

Hai page mới có test hook riêng: Analog lưu đủ 2.605 slot gồmNA, Transition xử lý đủ 2.605 slot; Episode cũ 0/0 trên hai page mới và 63/3 trên trang nghiên cứu cũ. Ma trận/counters của hook Transition đối chiếu oracle độc lập từ cùng chuỗi state.

## Độ chính xác khi so số

Nominal tolerance tuyệt đối là `1e-8`. **Chỉ** các trường `group5_*` và `group20_*` được cộng đúng 1 ULP của operand nếu rơi trên mép tolerance do biểu diễn nhị phân. Báo cáo tách số lượng, tên metric, max sai số và maxULP. State, run, Episode và outcome không dùng ngoại lệ này. Không có thay đổi ngưỡng mô hình hoặc nới cổng analog.

PineTS làm tròn một số series trung gian khác mảng, nên có thể tạo chênh 1e−8 bp ở mean-group khi chuyển sang native series. Đây phải được công bố, không gọi là bit-identical. Native Pine còn làm tròn 9 chữ số thập phân khi **so sánh float**; oracle phân loại ledger tái tạo đúng quy tắc đó, không làm tròn dữ liệu hoặc outcome đầu vào. Xem `COMPARISON_PRECISION.md`.

## Fixture và ledger thật

- 72 fixture NEW3.0,163 fixture NEW3.1.
- 159 fixture Analog/Transition: cổng/scale/ties/NA, lịch sử quá ngắn/không có mốc, tách>20, ngày đích và prefix không lookahead, coverage/endpoints, censoring, A→B→A và ring 60.
- 424 kiểm tra trên ledger thật 4.540 slot: năm picks/components/outcome, thêm target 22/12/2022,36 ô matrix, từng interval hoàn tất và counters. Chuỗi state oracle được tái tạo từ yield đãQA với phép so Pine 9; không giả đây là dump state trực tiếp của TradingView.
- 122.580 kiểm tra gọi trực tiếp helper Pine: D20 sáu tenor với coverage đủ 21 ô/endpoints; midrank 252/756 offset 1,min 90% của 10 series, trên toàn 4.540 slot và qua nhiều vòng ring 840.
- 124 fixture đường đi/spread/environment/money:21/21, zero, ties, band không sửa net/gross, trừ riêng Δngày, scale bp, QA ngày/miền 0..100 cho cả mức hiện tại lẫn mức đầu kỳ.
- 27.403 kiểm ngày trên 4.567 ngày nguồn/chart và biên±1 ms, oracle timezone `Asia/Ho_Chi_Minh`; xác nhận UTC+7 trong phạm vi dữ liệu 2007–2026.

Không truyền `--ledger` thì các kiểm ledger được ghi skipped, không thể dùng lượt đó để tuyên bố đã xác minh ledger. CSV là fixture local, **không commit/push feed hoặc ảnh tài khoản**.

Các lệnh tách để điều tra:

```sh
node tests/runtime/differential_400.cjs --modules-only src/VN_YieldCurveLab_NEW_4_0.pine --ledger /path/ledger.csv
node tests/runtime/differential_400.cjs --ledger-core-only src/VN_YieldCurveLab_NEW_4_0.pine --ledger /path/ledger.csv
node tests/runtime/differential_400.cjs --extensions-only src/VN_YieldCurveLab_NEW_4_0.pine
node tests/runtime/differential_400.cjs --pages-only src/VN_YieldCurveLab_NEW_4_0.pine
node tests/runtime/differential_400.cjs --plots-only src/VN_YieldCurveLab_NEW_3_1.pine src/VN_YieldCurveLab_NEW_4_0.pine
```

PineTS không thay TradingView Compiler/Basic/runtime/UI. Không suy thời gian native từ thời gian chạy Node. Bằng chứng native phải gắn đúng SHA, `YCL4 R7`, TEST131/131 và counter 4.540 slot; không dùng bảng từ source cũ hoặc input 1000 để tuyên bố full-history.
