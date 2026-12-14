# Nghiệm thu FINAL 5.0 R7

Canonical `src/VN_YieldCurveLab_NEW_5_0.pine`, SHA256 `0ec9482e75538c651608304b7ba505ce94635e61caf5ee1d37dfca62f3f4eec3`,143.257 byte, build `FINAL5-20261214-07`, shorttitle `YCL5 R7`,117 native checks, `calc_bars_count=0`.

Baseline 4.0 R7 tại commit `fe0edc9254052dbd8c2b87ee5ff036b3bf28f7fd`, SHA256 `e79f37d0b82a478f42a2bda081928116c10031123def04e4763c793acd0f4cc1`. Main và nguồn 4.0 không sửa.

## Local đúng SHA R7

- 532 metric×2605 bar×2 view =2.771.720 diagnostic;1.297.324 canonical production;31.268 plot cả nến đóng và nến cuối mở. SourceUnchanged=true. Không khác core/state/run/Episode/outcome. Ngoại lệ 1ULP kế thừa bộ 400 không được dùng tới: roundingBoundary.count=0 ở hai view và production.
- Bộ cũ:72 fixture NEW3.0,163 NEW3.1,159 module unit+424 module ledger,122.580 core ledger,5279 page hook,124 path/money,27.403 calendar. Giữ comparator state/run/Episode/outcome.
- Bổ sung:192 rank checks trên 8 chuỗi×4 cửa sổ×6 mốc ledger;1440 z checks gồm warmup 252, đúng 227, thiếu 226 và sigma 0;35 fixture chuyển offline chạy nguyên helper;1 mask THIẾU không in mean/counters;6 trang mới chạy 2605 bar,117 native checks với đúng archive/count/guard, không tạo Episode sai trang.
- Oracle Python portable tái lập đúng 12 tổ hợp analog và 12 ca độ bền, khớp JSON oracle đã rà. Không chứa feed trong source hoặc kết quả công khai.

## Native TradingView Basic

Đã copy ngược editor để xác nhận SHA/source applied, chart chuẩn TVC:VN10Y1D, full `calc_bars_count=0`. Bằng chứng R7:

| Trang/cấu hình | Kết quả ghi nhận |
|---|---|
| Báo cáo, Tổng quan | PASS full 4540 slot,117/117, GATE PASS, nguồn 11/12/2026 |
| Vị trí đa cửa sổ | PASS rank 252/756/1260/2520; số hiện tại khớp oracle |
| Ma trận hiện tại, bốn kiểu tái định giá | PASS; đủ bốn cặp×5/20/60 |
| Tuyệt đối 11/12/2026, năm OFF | PASS4540 slot, feature 4000, pool 430, đủ 5 ngày khớp oracle; ảnh 25 |
| Tuyệt đối 30/06/2026, năm ON | PASS4422 slot, feature 3882, pool 251;5 ngày khớp oracle; ảnh 24 |
| Tương đối 11/12/2026, năm OFF | PASS feature 3810, pool 1267;5 ngày khớp oracle; ảnh 18 |
| Tương đối 30/06/2026, năm ON | PASS feature 3692, pool 1123;5 ngày khớp oracle; ảnh 23 |
| Chỉ động lực 11/12/2026, năm ON | PASS feature 4000, pool 1107;5 ngày khớp oracle; ảnh 20 |
| Độ bền hướng lợi suất | PASS full,12/12 ca đủ dữ liệu; hiện tại cục bộ, không gắn vững hướng rộng; ảnh 22 |

Có timeout, không che bằng các lượt PASS: các lượt absolute mới nhất năm OFF/ON và một lượt relative mới nhất năm ON đã timeout trước các lượt thành công đại diện nêu trên. Biên bản UI local ghi từng lượt và ảnh. Không tuyên bố mọi tổ hợp/ngày đích/checkbox đều được native kiểm hoặc mọi lần mở trang đều thành công. Nếu tiêu chí là mọi lượt mở trang trên Basic đều thành công, tiêu chí ấy **chưa đạt**. Không quy nguyên nhân hoàn toàn cho TradingView; không có bằng chứng đo để nói có dư tài nguyên.

Đủ bằng chứng ba mode full và các chức năng mới đại diện; không lấy compiler PASS làm runtime PASS. Không suy timing Basic từ Node hay dùng input 1000 để tuyên bố full-history. Những tổ hợp không nằm trong bảng chỉ có oracle/local hoặc chưa kiểm native, không tự suy rộng từ cấu hình khác.

## Giới hạn compiler đã xử lý

R2: CE10295 main body dài. R3: CE10117,102.340 tokens vượt 100.256. R4 chuyển 35 fixture thống kê/3.1 sang offline, giữ 117 native trọng yếu. R5/R6: CE10205 if bar cuối dài. R7 tách tám page render thành if độc lập,17 alias context cập nhật duy nhất ở bar cuối. Không đưa quét nặng lên mọi bar, không cắt trang hay cap lịch sử model/plot. Có cảnh báo shadowing kế thừa, không ghi nhận là lỗi blocker.

## Dữ liệu, phản biện và bàn giao

Ledger local chốt 11/12/2026,4540 slot,4217 accepted; SHA256 `1ee15cd93122d4b50a7db07a0a41a1f768496a09307e65154731b0d9f92cb771`. Không phải feed tải mới. NA giữ slot, không điền khoảng trống. Oracle là tái tạo quy tắc, không giả là dump state hàng ngày hoặc dữ liệu vintage chưa sửa.

PineTS0.13.1 không thay TradingView. Các scales/cổng chốt trước outcome. Kiểm theo prefix/timepoint không biến toàn bộ chỉ báo thành walk-forward. Không dự báo, không xác suất, không phân rã kỳ vọng/phần bù kỳ hạn từ sáu yield hiện có. Hai phản biện và điều kiện mở lại được lưu ở REVIEWS.md.

Ảnh/log tài khoản và CSV feed chỉ local, không trong GitHub hay ZIP patch công khai. ZIP validation chứa biên bản UI và bằng chứng riêng; không đưa gói này lên GitHub. Tình trạng restore cuối lấy từ biên bản UI local, không suy từ code hoặc screenshot trung gian.

UI restore đã được tvfinal xác nhận trong biên bản cuối và ảnh26: các tab thử được dọn, Autosave ON, trạng thái cloud gốc được giữ. Không có thao tác save/publish chỉ báo5.0. UI không chạy Profiler hoặc lặp legacy final theo ưu tiên chốt; không bù phạm vi này bằng suy đoán từ regression.
