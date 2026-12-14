# Kiểm chứng NEW 3.0 — 14/12/2026

Source cuối SHA256 `da372f285d63001be4997f45d269a710b2f0cb2bd71a6dfb18d45f635d1aa77d`, BUILD NEW3-20261214-01. Đã copy ngược nội dung Pine Editor qua clipboard và đối chiếu SHA trước khi compile. Sau đó chỉ đổi input hiển thị, không sửa source hoặc giảm mẫu.

## TradingView native Basic

Chrome có đăng nhập, chart chuẩn TVC:VN10Y 1D, `calc_bars_count=0`, viewport thực1512×635. Ngày thử14/12/2026 khoảng19:25–19:39 UTC+7. Profiler xác nhận **tắt**. Không thu total timing cho NEW3; không suy thời gian script từ thời gian chờ UI.

- Bản cuối compile Pine v6 thành công. Báo cáo; Chi tiết Tổng quan/Kỳ hạn & nhóm/Dữ liệu & nhãn; sáu trang Nghiên cứu đều đã chạy và chụp ảnh thành công.
- 4.540 phiên/nến đã đóng xử lý từ03/07/2007 đến11/12/2026. TEST82/82, GATE PASS, QA nguồn PASS. Bản2.2.1 cùng kỳ cũng có4.540 phiên.
- Research cơ sở×1,20P tổng153 outcome, n S1…S6=16/35/30/30/35/7, khớp2.2.1 cùng kỳ. Đợt nhận154/154/156, bỏ chồng321/315/302, chờ1/0/0, cửa sổ lỗi9/9/6, đều khớp đối chiếu trước.
- Một lượt update Research và một lượt Báo cáo sau update, một lượt Độ nhạy và một lượt Đối chứng gặp giới hạn thời gian Basic. Thử lại nguyên source/full history đã thành công; không cắt `calc_bars_count`, không đổi ngưỡng hay engine. Do vậy kết quả chứng minh chạy thành công từng trang trong phiên thử này, **không bảo đảm mọi lượt chạy đều dưới giới hạn Basic**.
- Lỗi hiển thị nguyên văn: “Your script exceeded your plan's time limit for making calculations. Upgrade to run heavier logic and more conditions in your indicators and strategies.” UI không ghi số giây. Không đổi gói.
- Cả10 trang cuối vừa pane chỉ báo thường trong viewport635px, không maximize, resize viewport hoặc zoom trình duyệt. Báo cáo10 hàng nội dung +1 hàng đệm tránh legend; Chi tiết chia3 trang ngắn, Research14 hàng kể cả đệm. Ảnh phụ thuộc phông/viewport thực của thiết bị.
- Dữ liệu hiện tại S1:1 phiên chưa xác nhận, đối chứng được chặn đúng; Báo cáo nói chưa xác nhận hướng chung, không nói thị trường đứng yên. 20 phiên1/6 kỳ hạn giảm từ5 bp;5 phiên cả6 kỳ hạn đổi dưới2 bp.

### Phân bố20P cơ sở×1, bp, làm tròn1 chữ số trên UI

| Trạng thái | n | Q25 | Trung vị | Q75 |
|---|---:|---:|---:|---:|
| S1 chưa rộng |16|−3,0|+1,0|+8,2|
| S2 giảm rộng |35|−32,7|−23,7|−3,9|
| S3 tăng rộng |30|−6,4|+8,3|+27,1|
| S4 giảm cục bộ |30|−19,1|−3,7|+6,2|
| S5 tăng cục bộ |35|−7,8|+5,2|+11,7|
| S6 phân hóa |7|−14,6|−9,1|+2,0|

n≥10 chỉ là quy ước hiển thị. Những con số này mô tả mẫu đã chọn, không dự báo. Trước/từ2023 n lần lượt S1=10/6,S2=31/3 (1 giao năm),S3=24/6,S4=22/8,S5=24/11,S6=7/0.

## Bằng chứng local, không đưa GitHub

Thư mục deliverable `outputs/tradingview-new-3-0`:

| Ảnh | Nội dung |
|---|---|
|01-bao-cao-full.png|Báo cáo cuối|
|02-chi-tiet-tong-quan-full.png|Chi tiết Tổng quan|
|03-chi-tiet-ky-han-full.png|Sáu kỳ hạn và ba nhóm|
|03b-chi-tiet-du-lieu-nhan-full.png|Đếm phiên,82/82,nguồn,nhãn,coverage|
|04-nghien-cuu-phan-bo-full.png|Sáu trạng thái,153 outcome,Q25/TV/Q75|
|05-nghien-cuu-ty-le-full.png|Ba vùng với biên inclusive|
|06-nghien-cuu-do-nhay-full.png|Trung bình bỏ1 cực trị riêng|
|07-nghien-cuu-giai-doan-full.png|n/median hai giai đoạn,1 giao năm|
|08-nghien-cuu-doi-chung-full.png|Không đối chiếu nhãn chưa xác nhận|
|09-nghien-cuu-kiem-toan-full.png|Đợt/lỗi/QA/native tests|
|10-native-retry-timeout.png|Thông báo hạn mức Basic, trước thử lại|
|11-restored-autosave.png|Chart gốc+Autosave được phục hồi|

Đã đóng tab thử trước khi phục hồi Autosave từfalse vềtrue (giá trị đầu phiên). Reload chart gốc từ cloud: All changes saved, chỉ một chỉ báo VN YCL2.1, không NEW3; Watchlist như ban đầu. Không Save layout, không publish. Pine Editor chỉ dùng draft thử, không lưu đè script gốc.

## Local regression

Các script cũ: NEW2.2 unittest9/9, semantic reference8/8, v3.4 contract19/19, release15/15 PASS. Các release cũ không đổi. Kết quả differential cuối và helper nằm trong REGRESSION_RESULT.json, chi tiết cách chạy tại tests/runtime/README_300.md.
