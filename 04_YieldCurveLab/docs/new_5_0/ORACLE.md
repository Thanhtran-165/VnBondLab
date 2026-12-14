# Oracle ledger độc lập NEW5.0

Nguồn: `outputs/lich-su-analog/tradingview-qa-ledger-2007-2026.csv`; SHA256 `1ee15cd93122d4b50a7db07a0a41a1f768496a09307e65154731b0d9f92cb771`. 4,540 slot, 4,217 cohort accepted; giữ NA, không nén lịch. Yield đầu vào %, Δ và ngưỡng bp. Thời điểm cuối ledger: 2026-12-11. Không phải dữ liệu tải mới.

## Tương đồng

“Z90 prior” ở đây là **252 slot trước, ít nhất 227/252 hợp lệ (≥90%)**, sigma population; không phải cửa sổ 90 phiên, không percentile. Các mốc lịch sử dùng phân phối tại chính mốc; không nhìn dữ liệu sau đích. Scale/cổng giữ source: absolute 4.0; relative RMS3≤2/mỗi phần≤3+cùng dấu slope; dynamics RMS6 Δ 20/5≤2 không cổng hình/mức/dấu dốc.

| Đích | Kiểu | ≤1/năm | Feature | Qua cổng | Top 5 ngày (theo hạng) |
|---|---|---:|---:|---:|---|
| 2026-12-11 | Tuyệt đối | Tắt | 4000 | 430 | 2026-11-04; 2026-09-14; 2026-07-30; 2026-05-18; 2026-04-17 |
| 2026-12-11 | Tuyệt đối | Bật | 4000 | 430 | 2026-11-04; 2019-01-02; 2017-11-06; 2018-10-10; 2025-09-23 |
| 2026-12-11 | Tương đối z | Tắt | 3810 | 1267 | 2024-08-20; 2024-09-20; 2026-11-11; 2019-01-02; 2026-10-08 |
| 2026-12-11 | Tương đối z | Bật | 3810 | 1267 | 2024-08-20; 2026-11-11; 2019-01-02; 2018-10-10; 2022-12-21 |
| 2026-12-11 | Chỉ động lực | Tắt | 4000 | 1107 | 2024-08-16; 2021-12-01; 2019-06-13; 2013-12-03; 2024-07-08 |
| 2026-12-11 | Chỉ động lực | Bật | 4000 | 1107 | 2024-08-16; 2021-12-01; 2019-06-13; 2013-12-03; 2011-08-31 |
| 2026-06-30 | Tuyệt đối | Tắt | 3882 | 251 | 2026-04-20; 2026-05-29; 2026-03-10; 2026-02-09; 2019-05-09 |
| 2026-06-30 | Tuyệt đối | Bật | 3882 | 251 | 2026-04-20; 2019-05-09; 2017-05-17; 2025-10-02; 2018-10-18 |
| 2026-06-30 | Tương đối z | Tắt | 3692 | 1123 | 2025-06-06; 2026-05-29; 2025-02-04; 2026-04-20; 2025-07-15 |
| 2026-06-30 | Tương đối z | Bật | 3692 | 1123 | 2025-06-06; 2026-05-29; 2024-05-03; 2015-08-13; 2016-01-26 |
| 2026-06-30 | Chỉ động lực | Tắt | 3882 | 983 | 2022-11-07; 2024-05-03; 2026-04-10; 2025-07-15; 2018-11-21 |
| 2026-06-30 | Chỉ động lực | Bật | 3882 | 983 | 2022-11-07; 2024-05-03; 2026-04-10; 2025-07-15; 2018-11-21 |

Feature/qua cổng đếm mốc i với i+20<đích; checkbox năm chỉ lọc bước chọn, không đổi pool. Greedy≤5, EPS1e−10 hòa chọn sớm; cách mọi mốc đã chọn>20 slot. Không ép đủ, selector không đọc outcome.

## Độ bền tại 11/12/2026

Ngưỡng cơ sở 5 bp. Rộng≥ceil(2 n/3), không kỳ hạn ngược vượt biên; phải đủ mọi kỳ hạn giữ lại. Cùng 5 bp cho 15/20/30P; không tự scale theo chân trời.

| Ca | Kết luận | ↑ / ↓ / n | MeanΔ bp |
|---|---|---|---:|
| 15P | CỤC BỘ 1 KỲ HẠN | 0 / 1 / 6 | -1.0367 |
| 20P ×1 | CỤC BỘ 1 KỲ HẠN | 0 / 1 / 6 | -1.3233 |
| 30P | CỤC BỘ / TRÁI CHIỀU | 0 / 2 / 6 | -1.8467 |
| 20P bỏ 1Y | CỤC BỘ 1 KỲ HẠN | 0 / 1 / 5 | -1.7080 |
| 20P bỏ 2Y | CỤC BỘ 1 KỲ HẠN | 0 / 1 / 5 | -1.5940 |
| 20P bỏ 3Y | CỤC BỘ 1 KỲ HẠN | 0 / 1 / 5 | -2.1060 |
| 20P bỏ 5Y | CỤC BỘ 1 KỲ HẠN | 0 / 1 / 5 | -1.6080 |
| 20P bỏ 7Y | CỤC BỘ 1 KỲ HẠN | 0 / 1 / 5 | -0.6640 |
| 20P bỏ 10Y | CHƯA VƯỢT BIÊN | 0 / 0 / 5 | -0.2600 |
| 20P biên×.75 | CỤC BỘ / TRÁI CHIỀU | 0 / 2 / 6 | -1.3233 |
| 20P biên×1.25 | CỤC BỘ 1 KỲ HẠN | 0 / 1 / 6 | -1.3233 |
| 20P bỏ phiên mạnh nhất | CỤC BỘ / TRÁI CHIỀU | 0 / 2 / 6 | -2.9817 |

Phiên mạnh nhất theo tổng|Δ 1| chung 6 kỳ hạn trong 20P: **2026-12-01**; bỏ cùng contribution ngày đó trên cả 6. Chưa vượt biên/cục bộ không được chấm “vững hướng rộng”. 12 ca là kịch bản liên quan, không mẫu độc lập hay xác suất.

## Giới hạn kiểm chứng

Oracle Python đọc ledger QA đã xuất, chưa so native screenshot/compile của 5.0. Phép tính float Python có thể khác vài ULP Pine; không nới cổng để khớp. Kết quả as-of causal trên feed hiện được lưu, không chứng minh dữ liệu vintage chưa sửa. Không suy lợi nhuận trái phiếu, nhân quả hay dự báo. Chưa là kiểm định toàn bộ giai đoạn trước/từ 2023; hai đích chỉ là hai mốc đối chiếu.
