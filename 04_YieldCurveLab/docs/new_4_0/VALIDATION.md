# Nghiệm thu FINAL4.0 R7 — 14/12/2026

## Artifact

`src/VN_YieldCurveLab_NEW_4_0.pine`,120.922 byte, SHA256 `e79f37d0b82a478f42a2bda081928116c10031123def04e4763c793acd0f4cc1`; build `FINAL4-20261214-07`, shorttitle `YCL4 R7`,131 self-check. UI agent copy ngược editor và chuẩn hóa CRLF→LF, khớp SHA này. File chuẩn giữ `calc_bars_count=0`.

## TradingView Basic trực tiếp

Chart chuẩn TVC:VN10Y,1D;4.540 slot đã đóng từ 03/07/2007 đến 11/12/2026; QA/GATE PASS, TEST131/131. Các kết quả sau là đúng R7/full, không dựa vào test 1.000 bar:

| Trang | Bằng chứng đạt |
|---|---|
| Phân tích — Tổng quan | 4.540 slot,131/131, GATE PASS |
| Báo cáo | ĐỦ DỮ LIỆU11/12/2026;20P chỉ 10Y giảm≥5 bp |
| Chuyển — Ma trận | 4.540 slot,308 chuyển;36 ô khớp oracle Pine 9 |
| Chuyển — Khoảng xác nhận/Kiểm toán |469 xác nhận,608 kết thúc ngắn,76 NA-censored; ABA133/271; loại đầu 37, thiếu 89, mở 73 |
| Analog — mới nhất | Đích 11/12/2026;4.540 slot,4.000 đủ feature,430 qua cổng,5 picks |
| Analog — ngày chọn | Đích 30/06/2026;4.422 slot,3.882 đủ feature,251 qua cổng,5 picks |
| Phân bố 20P | n 153; S1…S6=16/35/30/30/35/7; khớp nghiên cứu 3.1 |
| Tái định giá | Ngắn+0,315 bp; dài−5,630 bp; D−5,945 bp |
| Tiền tệ bật | Full retry ProfilerOFF đạt; QA độc lập không chặn bond |

Báo cáo được chụp với tiền tệOFF. Khi bật, feed LNH6,410% ngày quan sát 10/11/2026 và tái cấp vốn 4,500% ngày 31/10/2026 đều cũ theo tuổi 34/7 và 44/7 ngày. Spread/Δ không đối chiếu khi QA không đủ. Không suy ngày công bố/hiệu lực từ các ngày feed.

Có timeout Basic trong quá trình kiểm R7: một lượt Kiểm toán chuyển trước retry đạt; lượt tiền tệON đầu trước retry ProfilerOFF đạt; Profiler full R7 không lấy được timing. Vì vậy không bảo đảm mọi lượt chạy hoặc mọi page đều dưới hạn mức. Các PASS trên chứng minh các lượt thực tế thành công, không phải thử đủ mọi cấu hình đầu vào.

Một số chú thích dài bị cắt ngang ở bề rộng pane nhỏ, dù con số chính đọc được. Không tuyên bố đã đọc đủ toàn bộ chữ ở mọi viewport. UI agent không lưu chỉ báo thử/layout và không đổi gói.

R6/1.000 bar có Profiler 220 ms, nhưng không gán timing này cho R7/full. Các lượt source cũ hoặc input còn xếp hàng không được dùng để kết luận R7. Nhãn R7,131 checks và 4.540 slot là dấu nhận diện bắt buộc.

## Regression local đúng SHA

PineTS 0.13.1, baseline NEW3.1 SHA `cbda0819c8c3e63f37cb0f16f6cd19d93bf555fbd41ebd0ac04eb3ab9151ecc3`:

| Kiểm | Số phép/check | Kết quả |
|---|---:|---|
| Diagnostic 532 ×2.605 ×hai view |2.771.720|Không có sai khác ngoài quy tắc số đã công bố|
| Canonical production, không override guard |1.297.324|Model/state/run/Episode/outcome từng bar và render tại mốc cuối đạt|
| Sáu plot, case đóng và mở |31.268|Toàn lịch sử khớp, nến mở NA và không commit|
| D20/rank trên ledger 4.540 slot |122.580|Coverage 21 ô/endpoints và midrank 252/756 của 10 series đạt|
| Ngày UTC+7 |27.403|4.567 ngày, các biên mili-giây đạt|
| Hook hai page mới |5.279|Đúng active page; archive/model đủ slot; Episode cũ không chạy ở hai page mới|
| Fixture 3.0/3.1 |72/163|Đạt|
| Module Analog/Transition |159|Đạt|
| Module trên ledger thật |424|Picks/components/outcome, target cũ và matrix/interval/counters đạt|
| Path/spread/environment/money |124|Đạt|

Mỗi view diagnostic và lượt production có 54 giá trị group 20 ở đúng mép nominaltol; max `1.000000082740371e−8 bp`, max bù 1 ULP `3.552713678800501e−15 bp`. Chỉ whitelist group 5/20. Không nới comparator state, run, Episode hoặc outcome. Source không đổi trong lượt. Đọc `COMPARISON_PRECISION.md` để thấy khác biệt PineTS/Pine và oracle 304→308; không gọi là bit-identical.

Diagnostic bật lưu render-ring trong bản test ở bộ nhớ để so các buffer trung gian. Canonical được kiểm riêng với guard nguyên trạng; không dùng kết quả diagnostic làm bằng chứng performance. PineTS không thay native Compiler/Basic/UI.

## Bằng chứng và khôi phục

Ảnh và log TradingView nằm trong ZIP validation local, không commit/push. Chúng có thể chứa thông tin tài khoản. Repo chỉ có source, phương pháp và kết quả số đã chọn, không có CSV feed hoặc UI log.

Theo xác nhận bàn giao cuối: cloud layout gốc chỉ còn VN YCL2.1, All changes saved, AutosaveON; tab gốc 433 giữ nguyên. UI agent đóng tab thử 445/448; tab 444 đã được chính upgrade đóng sau xác minh All changes saved. Không publish hoặc ghi đè chỉ báo gốc.
