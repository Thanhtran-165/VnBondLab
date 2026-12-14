# Đối chiếu độ chính xác — FINAL4.0 R7

## 304 và 308 chuyển trạng thái

Ledger thật giữ nguyên SHA `1ee15cd93122d4b50a7db07a0a41a1f768496a09307e65154731b0d9f92cb771`,4.540 slot/4.217 accepted. Oracle cũ so các số double nhị phân trực tiếp nên có 304 chuyển. Pine làm tròn 9 chữ số thập phân khi **so sánh float**. Tái tạo đúng phép so đó cho 308 chuyển và khớp toàn bộ 36 ô ma trận Native UI của R7. Không sửa QA, dữ liệu, ngưỡng 2/5 bp hoặc tracker để ép số khớp.

Có 25 ngày nhãn khác nhau do số ở đúng biên nhưng biểu diễn double lệch rất nhỏ. Ví dụ 14/09/2010 Δ 20 3Y=4.999999999999893 bp được so thành 5 bp, nhãnS4→S6;06/03/2014 Δ 5 5Y=−1.9999999999999574 bp được so thành−2 bp, nhãnS4→S2. Đây không phải thay biên hoặc làm tròn dữ liệu/outcome trước tính toán.

Các ngày ảnh hưởng: 2010-09-14, 2011-09-05, 2012-08-31, 2014-03-06, 2014-06-04, 2014-08-22, 2015-12-30, 2015-12-31, 2016-11-14, 2017-03-28, 2017-11-22, 2019-05-27, 2019-05-29, 2022-02-14, 2022-06-14, 2022-12-09, 2023-08-17, 2024-02-13, 2024-05-09, 2024-08-13, 2025-11-21, 2026-03-03, 2026-04-24, 2026-04-28, 2026-06-05.

| Từ / Đến | S1 | S2 | S3 | S4 | S5 | S6 |
|---|---:|---:|---:|---:|---:|---:|
|S1|0|4|4|6|11|0|
|S2|1|0|1|53|1|1|
|S3|0|0|0|0|51|0|
|S4|12|41|7|0|10|6|
|S5|13|10|38|11|0|8|
|S6|0|4|4|8|3|0|

Counters Pine 9/Native: candidate đã xác nhận 469, kết thúc ngắn 608, bịNA cắt 76; quay lại 133/271 cơ hội; loại interval đầu 37, thiếu cắt 89; interval mở 73; số chuyển 60P=0. Tỷ lệ 469/(469+608)=43,5469% chỉ là thống kê theo định nghĩa mẫu đã giải quyết.

Giới hạn bằng chứng: chưa có dump state Native từng ngày. Bằng chứng hiện có là cùng ledger/QA, quy tắc so số của Pine,25 ngày biên được tái tạo và toàn bộ 36 ô/counters khớp ảnh UI. Không tuyên bố oracle dùng số binary nguyên thủy tương đương Pine.

## Mép tolerance của PineTS

Khi dùng native series thay UDT, PineTS có rounding series trung gian khác mảng.54 giá trị group 20 trong mỗi view ở mép nominaltol 1e−8 bp: group 20_0 có 10,group 20_1 có 44. Max sai khác `1.000000082740371e−8 bp`; max 1 ULP của operand `3.552713678800501e−15 bp`. Ranh giới nominaltol bị vượt chỉ bởi biểu diễn nhị phân, không phải thay mô hình.

Harness chỉ cộng đúng 1 ULP cho `group5_*`/`group20_*` tại mép này, công bố số lượng/max riêng. State, run, Episode và outcome giữ nguyên comparator 1e−8 và không có khác biệt. Không gọi kết quả là bit-identical, không nâng tolerance chung hoặc ngưỡng model.
