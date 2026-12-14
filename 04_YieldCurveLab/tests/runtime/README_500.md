# Regression 5.0

Baseline bất biến: `VN_YieldCurveLab_NEW_4_0.pine`, commit `fe0edc9254052dbd8c2b87ee5ff036b3bf28f7fd`, SHA256 `e79f37d0b82a478f42a2bda081928116c10031123def04e4763c793acd0f4cc1`.

```sh
cd 04_YieldCurveLab
npm ci --prefix tests/runtime --ignore-scripts --no-audit --no-fund
node tests/runtime/differential_500.cjs src/VN_YieldCurveLab_NEW_4_0.pine src/VN_YieldCurveLab_NEW_5_0.pine --ledger /path/ledger.csv
node tests/runtime/fixtures_500.cjs src/VN_YieldCurveLab_NEW_5_0.pine /path/ledger.csv
node tests/runtime/differential_500.cjs --500-pages-only src/VN_YieldCurveLab_NEW_5_0.pine
```

PineTS được khóa 0.13.1 trong package-lock hiện có. Sau cài dependency, chạy local chặn fetch, mock sáu nguồn trong bộ nhớ, không sửa Pine trên đĩa. Kết quả ở `.results/500`, đổi bằng `YCL_TEST_OUTPUT`. CSV thật chỉ là fixture local, không commit hay đẩy feed lên GitHub.

Bộ parity thừa kế đầy đủ 400. Vì baseline 4.0 cũng có render guard, diagnostic bật giữ buffer render cho **cả hai nguồn trong bộ nhớ**; production và plot dùng canonical guard. Báo cáo có SHA snapshot, sourceUnchanged và exitcode khi thất bại. Tolerance/ngoại lệ 1 ULP cho group 5/20 giữ quy tắc 400, không nới state/run/Episode/outcome.

Lượt parity R7 đúng SHA 0ec9482e: 532 metric × 2605 bar × 2 view = 2.771.720 so sánh diagnostic, production 1.297.324, plot 31.268. Bộ cũ: fixture 72 + 163; module 159 + 424 ledger; core ledger 122.580; page hook 5279; path/money 124; calendar 27.403. Dữ liệu giả có NA, gap nguồn, shock và đủ nhãn. Model/state/run/Episode/outcome không sai khác.

Bổ sung 5.0: R7 giữ 117 native checks, gồm toàn bộ 21 kiểm tra mới và các kiểm QA/model/ring/path/money trọng yếu. 35 fixture thống kê/3.1 được chuyển nguyên văn sang legacy_selftests_500.pine và chạy riêng bằng fixtures_500.cjs để giảm token native; không đếm 35 này hai lần; 192 rank đối chiếu oracle ledger của 8 chuỗi × 4 cửa sổ × 6 mốc; 1440 z checks gồm warmup 252, đúng 227 valid, thiếu 226, sigma 0. Sáu page mới chạy thật trên 2605 bar, kiểm count 2521, full archive 2605, robust 31, không tạo Episode/outcome trên page mới. Native rolling z phải chờ đủ 252 bar lịch, kể cả coverage đã đạt 227 từ trước.

Ledger: 4540 slot, SHA256 `1ee15cd93122d4b50a7db07a0a41a1f768496a09307e65154731b0d9f92cb771`, đến 11/12/2026. Các oracle module độc lập được ghi trong docs/new_5_0/ORACLE.md. Không gọi đây là dump state hàng ngày từ TradingView hay walk-forward toàn hệ thống.

PineTS không chứng minh compile/runtime trên TradingView. UI native phải kiểm đúng SHA/build/source applied, calc 0 và full 4540 slot. Không dùng thời gian Node để suy thời gian Basic. Không dùng kết quả nguồn 4.0 hoặc input 1000 để tuyên bố 5.0 full-history.

R7 tách tám if render độc lập; 17 alias context chỉ cập nhật ở bar cuối, không quét rank/QA nặng trên mọi bar. R2 main quá dài, R3 vượt token, R5/R6 if cuối quá dài là lỗi compiler đã ghi nhận; không dùng các bản đó làm release.
