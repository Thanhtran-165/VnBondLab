# VN YieldCurveLab — FINAL 5.0

Một file Pine v6 hoàn chỉnh: **[VN_YieldCurveLab_NEW_5_0.pine](src/VN_YieldCurveLab_NEW_5_0.pine)**. Kế thừa 4.0 R7 tại commit `fe0edc9`; main và các bản cũ được giữ nguyên. Nhánh riêng `codex/ycl-new-5-0`.

Dùng chart chuẩn `TVC:VN10Y`, 1D, không Replay. Toàn lịch sử (`calc_bars_count=0`). Kiểm ngày nguồn, đúng build/nhãn đang chạy, số phiên và gate trước khi đọc bảng; không đọc bảng còn sót từ source cũ trong lúc compile.

- **Báo cáo:** mặt bằng so với khoảng 3 năm giao dịch, động lực hiện tại ở đầu ngắn/đầu dài, số kỳ hạn giảm/tăng tới biên và điều cần theo dõi. Không dùng vị trí mặt bằng làm áp lực hiện tại hoặc suy chính sách.
- **Phân tích:** giữ các trang cũ; thêm rank 252/756/1260/2520 loại mốc hiện tại, ma trận vị trí × động lực và bốn kiểu tái định giá cho 2−1/5−2/10−5/10−2 năm, tại 5/20/60 phiên. Có mixed, một đầu ít đổi, đi ngang và thiếu dữ liệu riêng.
- **Nghiên cứu:** giữ Episode, trước/từ 2023 và Transition của 4.0; thêm ba kiểu analog tuyệt đối/tương đối/chỉ động lực, checkbox mỗi năm tối đa một mốc và 12 ca kiểm độ bền hướng rộng. Ngày đích khóa prefix, chọn mốc trước outcome, không ép đủ mốc.

Lợi suất giao dịch không phải zero curve. Không fit Nelson–Siegel, không gán xác suất, không suy riêng kỳ vọng/chính sách hay coi Δ lợi suất là lợi nhuận trái phiếu. Khoảng cách analog không phải độ tin cậy.

## Tài liệu

- [Cách đọc nhanh](docs/new_5_0/READING.md)
- [Cài đặt/nâng cấp](docs/new_5_0/UPGRADE.md)
- [Phương pháp](docs/new_5_0/METHODS.md) và [module analog/độ bền](docs/new_5_0/MODULES.md)
- [Oracle lịch sử](docs/new_5_0/ORACLE.md)
- [Nghiệm thu/giới hạn](docs/new_5_0/VALIDATION.md)
- [Kiểm thử tái lập](tests/runtime/README_500.md)

Kiểm thử local có mock adapter, đối chiếu core từng bar, nến mở/đóng, coverage, rank và module. PineTS không thay compiler/runtime/UI TradingView. Xem biên bản nghiệm thu để biết đúng SHA và phạm vi native đã kiểm; không suy thời gian Basic từ Node hoặc bảo đảm mọi lượt tránh timeout.

CSV feed thật, ảnh/log tài khoản và ZIP validation chỉ local, không được commit/push. Bản bàn giao không tự publish chỉ báo hoặc sửa chỉ báo cloud.
