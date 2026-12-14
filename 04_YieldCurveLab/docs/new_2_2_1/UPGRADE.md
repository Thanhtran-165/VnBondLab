# NEW 2.2.1 — tối ưu runtime, build NEW2-20261214-02

Bản riêng: `src/VN_YieldCurveLab_NEW_2_2_1.pine`, Pine v6, SHA-256 `c78708d71884c60cc0571405f6cb409f00a8262eee228decf8774a59272f981d`. Giữ nguyên NEW 2.1, 2.2, v3.4.0 và bằng chứng cũ. Không tự chuyển layout vận hành sang bản mới.

## Thay đổi lưu trữ và chi phí tính toán

- `History`/`IntHistory` lưu ring với `data`, `cursor` (ô ghi tiếp), `count`. Back `i` đọc `(cursor−1−i+capacity)%capacity` khi `0≤i<count`; giữ CAP=840 cho tenor/metric/clock/state, diffs=63. Không còn `array.shift`, vẫn ghi đủ mọi ô NA và ngày nguồn.
- Prefix ring 62 ô chứa tổng số cohort được nhận, có ô 0 ban đầu. Độ phủ 1/5/10/20/60P lấy hiệu prefix qua 2/6/11/21/61 ô, O(1), chỉ tiến cùng commit. Warmup và hai endpoint giữ nguyên; không dùng nến đang mở để tạo ô mới.
- Cache mỗi Δ5/20 của tenor một lần, đếm cả ba ngưỡng trong cùng lượt. Hàm phân loại, ngưỡng và phép so sánh giữ nguyên. Giữ cập nhật groupRuns để không làm mất các run dài hơn CAP.
- Δ1/60 chỉ tính ở ảnh cuối; dốc đoạn lấy từ các ledger cuối thay vì lưu thêm hai lịch sử. Score/rank vẫn tính ở ảnh cuối. Episode dùng lại coverage 5/10/20; luật ngày 3, loại chồng >20P, split trước/từ 2023 và cách lấy mẫu không đổi.
- Hai view thêm số bước đã commit; Báo cáo thêm ngày đầu. Đây là số bước đã đóng, không phải số ngày dữ liệu hợp lệ hay số mẫu thống kê.

## Kiểm tra trực tiếp TradingView

Ngày chạy **14/12/2026**, TVC:VN10Y, 1D chuẩn, không Replay, inputs **2/5/25bp**, `calc_bars_count=0`. Nguồn TPCP TradingView/TVC chốt **11/12/2026**, tuổi 3 ngày; không lấy giờ gọi công cụ làm giờ nguồn.

**Cả Báo cáo và Nghiên cứu nguyên gốc đã chạy thành công trên gói Basic**, QA PASS, TEST **70/70**, hiển thị **4540 bước đã đóng từ 03/07/2007 đến 11/12/2026**. “Full” ở đây là toàn bộ lịch sử chart được cấp trong phiên kiểm tra, không khẳng định mọi dữ liệu TVC có thể tồn tại ngoài giới hạn chart/tài khoản.

Full Research: base n20P S1…S6 = **16/35/30/30/35/7**; ba cấu hình nhận **154/154/156**, bỏ chồng **321/315/302**, chờ **1/0/0**, cửa sổ lỗi **9/9/6**.

**Cửa sổ lỗi không phải native TEST thất bại.** Khi chân trời 5/10/20P đã đáo hạn nhưng endpoint thiếu hoặc coverage<80%, cửa sổ bị loại khỏi Outcome và `invalid` tăng một lần cho chân trời đó. Một Episode có thể có nhiều chân trời lỗi. NA/quarantine trong lịch sử được giữ nguyên; không vá, nén ngày hay thay luật để giảm bộ đếm này. Các số này mô tả vintage TVC hiện có, không bảo đảm nhà cung cấp không sửa lịch sử.

Profiler full vẫn vượt giới hạn Basic ở cả hai view. Chạy thường full thành công không có nghĩa Profiler full đã được nghiệm thu. Ảnh UI chỉ nằm trong gói bàn giao local, không đưa lên GitHub; ảnh full Research ở viewport hiện tại cắt các dòng cuối, không dùng để tuyên bố đã nhìn đủ mọi dòng.

## Đối chiếu 1000 bar và timing

Bản tạm chỉ đổi `calc_bars_count=0` thành 1000, không sửa canonical. SHA sau chuẩn hóa LF: `d14e736e88f44e36721ccf8db98223074d1d401f1da1bcfcc28241fe4ccb1b04`. Header đếm **999 commit đã đóng**, do cửa sổ 1000 chart bar gồm 1 nến hiện tại chưa đóng. Tooltip Profiler báo 1000 executions của điều kiện commit; không đồng nhất hai bộ đếm.

Các số hiển thị khớp NEW 2.2 trong ảnh đối chiếu cùng ngày nguồn/cửa sổ: level 4.2068%, slope 0.7215 điểm %, pressure75.5, Δ20P +1.1 = +5.1−4.0 điểm; S1:1P; ranks/6 tenor/groups/QA và base Episode20P n **6/2/6/9/11/0**; nhận **35/34/34**, bỏ **58/60/57**, chờ **1/0/0**, lỗi **0/0/0**. Ảnh NEW 2.2 tham chiếu là từ lượt kiểm tra trước trong cùng ngày 14/12, nguồn 11/12; không suy từ ảnh 1000 sang số mẫu full.

| 1000 chart bar | NEW 2.2 total script (ms), lượt tham chiếu | NEW 2.2.1 total script (ms), ba lần quan sát |
|---|---|---|
| Báo cáo | 268.6 / 211.6 / 220.9 | 202.1 / 202.1 / 202.1 |
| Nghiên cứu | 226.4 / 226.8 / 226.8 | 215.9 / 215.9 / 215.9 |

Total lấy từ tooltip `…ms from …ms total`, không lấy riêng khối commit. Các lượt đổi mode có thể dùng lại cache Profiler; số trùng không là ba mẫu độc lập và không đủ chứng minh mức tăng tốc ổn định. Kết quả thực dụng chính là hai mode chạy thường full đã hoàn tất, với mô hình giữ nguyên.

## Hồi quy tái lập

Từ root repo:

```bash
python3 -m unittest discover -s 04_YieldCurveLab/tests -p test_new_2_2.py -v
cd 04_YieldCurveLab/tests/runtime
npm ci --ignore-scripts --no-audit --no-fund
npm test
```

PineTS **0.13.1**, dependency khóa trong package-lock. `npm test` dùng dữ liệu giả, tắt fetch mạng và chỉ thay adapter/input trong bộ nhớ; không ghi đè Pine. Chạy 2605 bar (>3 vòng CAP), cả hai view, có missing đơn/nhiều ngày, lệch ngày, shock rộng/cục bộ, S0…S6 và qua mốc 2023. So **531 metric×2605×2 = 2.766.510** giá trị, kể cả NA, sai số 1e−8: **0 khác biệt**. Bao gồm rank/score/phân rã, delta, clock/state, Episode, 63 Outcome slots và early/late n+sum. Các Δ1/60 last-only được probe bằng giá trị hàm tương đương ở từng bar, không yêu cầu cache nội bộ của hai bản giống nhau ở bar không hiển thị.

Harness trả exit1 khi khác biệt/lỗi; summary ở `.results/results.json`, trace tùy chọn `YCL_WRITE_TRACES=1`. Test mock không thay TradingView Compiler, Profiler, dữ liệu TVC độc lập hoặc Bar Replay realtime. Native 70/70 đã thực thi trên TradingView; Bar Replay các ca missing/quarantine/PARTIAL chưa hoàn tất.

## Phục hồi

Tab thử đã đóng, tải lại saved layout gốc: chỉ NEW 2.1, `All changes saved`, Autosave khôi phục **true**. Không Save script/layout tạm, không publish, không mua gói. Muốn thử bản mới, thêm source như chỉ báo riêng trên chart TVC:VN10Y 1D; xác minh build, QA, ngày nguồn và TEST70/70. Rollback dùng nguyên NEW 2.1 đã lưu.
