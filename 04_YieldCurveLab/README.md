# VN YieldCurveLab — FINAL4.0 R7

Bản bàn giao trên nhánh riêng `codex/ycl-new-4-0`, kế thừa NEW3.1 tại commit `11ff8ad`. Main và các baseline cũ được giữ nguyên. Một file để cài: **[VN_YieldCurveLab_NEW_4_0.pine](src/VN_YieldCurveLab_NEW_4_0.pine)**.

Build `FINAL4-20261214-07`, shorttitle `YCL4 R7`,131 self-check, `calc_bars_count=0`. Dùng chart chuẩn TVC:VN10Y,1D, không Replay. Kiểm đúng nhãn/build, số slot đã xử lý và gate trước khi đọc số. Không cần publish chỉ báo.

- Báo cáo: quan sát 20P/5P, xác nhận và độ rộng; vị trí Level/ngắn; số ngày tăng/giảm của TB2/5/10 với cửa sổ và dải± rõ ràng.
- Phân tích: giữ sáu trang 3.1; thêm đường đi từng ngày, tám đoạn dốc, tái định giá hai đầu và tiền tệ tùy chọn độc lập.
- Nghiên cứu: giữ bảy trang Episode; thêm Historical Analogs có ngày đích và Regime Transition có matrix/censoring/audit.

R7 đã có các lượt TradingView Basic full-history thành công ở cả ba mode:4.540 slot từ 03/07/2007 đến 11/12/2026, TEST131/131. Có timeout và retry; không bảo đảm mọi lượt dưới hạn mức. Ảnh/log tài khoản chỉ ở ZIP validation local, không nằm trong repo.

Local regression gồm 2.771.720 phép so diagnostic,1.297.324 kiểm canonical production,31.268 kiểm plot với nến mở/đóng,122.580 D20/rank trên ledger thật và các fixture/hook bổ sung. Ngoại lệ số chỉ là 1 ULP ở mép tolerance của group 5/20, được thống kê riêng; không nới comparator state/run/Episode/outcome. Oracle Pine 9 khớp đủ 36 ô ma trận 308 chuyển, thay 304 của oracle binary cũ. Chi tiết ở tài liệu nghiệm thu.

## Tài liệu và kiểm thử

- [Hướng dẫn nâng cấp/cài đặt](docs/new_4_0/UPGRADE.md)
- [Phương pháp](docs/new_4_0/METHODS.md)
- [Nghiệm thu và giới hạn](docs/new_4_0/VALIDATION.md)
- [Đối chiếu precision](docs/new_4_0/COMPARISON_PRECISION.md)
- [Regression tái lập](tests/runtime/README_400.md)
- [Manifest](RELEASE_MANIFEST.md) · [SHA256](docs/new_4_0/SHA256SUMS_NEW_4_0.txt)

```sh
npm ci --prefix tests/runtime --ignore-scripts --no-audit --no-fund
node tests/runtime/differential_400.cjs src/VN_YieldCurveLab_NEW_3_1.pine src/VN_YieldCurveLab_NEW_4_0.pine --ledger /path/ledger.csv
```

Không truyền ledger thì kiểm ledger được ghi skipped; không được tuyên bố lượt đó xác minh dữ liệu thật. Không commit CSV feed hoặc ảnh/log TradingView.

## Baseline lưu trữ

NEW2.1,2.2,2.2.1,3.0,3.1 và v 3.4.0 vẫn ở `src/` để đối chiếu. v 3.4.0 là dòng Dual Engine cũ, không đồng nhất với FINAL4.0. `tests/verify_release.py` chỉ kiểm baseline v 3.4.0, không phải nghiệm thu 4.0. Tài liệu lịch sử ở các thư mục tương ứng trong `docs/`.

Thống kê mô tả trên vintage nguồn hiện có; không dự báo, xác suất giao dịch, nhân quả, term premium hoặc lợi nhuận trái phiếu. Package không tự gán license; repo owner chọn license riêng.
