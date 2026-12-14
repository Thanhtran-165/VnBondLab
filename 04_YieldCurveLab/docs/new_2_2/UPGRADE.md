# NEW 2.2 — ứng viên kiểm thử, build NEW2-20261214-01

Ngày sửa: 14/12/2026. Nguồn: NEW 2.1 build NEW2-20260924-02 trong repo. Attachment `Văn bản đã dán.txt` trùng toàn bộ 808 dòng sau chuẩn hóa CRLF/LF. Không tải dữ liệu thị trường mới; không thay thế dữ liệu TVC bằng SSI. Không sửa NEW 2.1, v3.4.0 hoặc bằng chứng cũ. NEW 2.1 vẫn là release vận hành được nghiệm thu gần nhất.

## Thay đổi

- Bỏ suy luận phủ định “chưa phải lợi suất giảm rộng” từ riêng phân rã chỉ số; dẫn người đọc về mục độ rộng.
- Xác nhận hiện tại chỉ khi S>0 và run≥3. Xác nhận gần nhất kèm ngày đạt run=3, không tự cập nhật ngày theo từng bước giữ nhãn.
- Đường plot dùng ô ledger hiện tại, `plot.style_linebr`; ngày thiếu/quarantine/nến chưa đóng trả NA.
- Gate chung: thiếu lõi → STOP; đủ lõi nhưng thiếu Δ1P → PARTIAL; đủ cả → PASS. PARTIAL vẫn dừng phát hành. Research nêu gate, QA cohort và ngày nguồn; ẩn đối chiếu nhãn hiện tại khi QA chưa PASS hoặc chưa xác nhận. Lịch sử toàn bộ nhãn vẫn hiển thị như dữ liệu mô tả.
- Research phân biệt ngày 3 được nhận đợt, ngày 3 bị loại vì chồng cửa sổ, và ngày sau 3. Nhóm lịch sử giữ nguyên luật run==3, cách đợt >20P, chân trời 5/10/20P, coverage≥80%, cách chia trước/từ 2023.
- Cohort sáu ledger cùng nhận/bỏ cho phép dùng chung coverage 1/5/20/60P: quét 2+6+21+61=90 ô/commit thay cho 621 ô cho tenor+group. Đây là số ô vòng lặp theo mã, chưa phải benchmark thời gian TradingView.
- Bỏ max_bars_back=5000; vẫn giữ CAP=840 và chỉ [1] ở adapter. Chỉ khởi tạo 63 Outcome và 3 Episode, xử lý audit khi chọn Nghiên cứu; đổi input làm Pine chạy lại lịch sử.
- Native TEST tăng theo từng fixture vượt qua: 64 fixture. Không dùng literal gán 58. Rank chưa gộp để giữ phạm vi thay đổi nhỏ; gate Báo cáo dùng lại rank đã tính, không quét trùng.

## Kiểm tra local

Tại root repository:

```bash
python3 -m unittest discover -s 04_YieldCurveLab/tests -p test_new_2_2.py -v
cd 04_YieldCurveLab
python3 tests/test_v34_contract.py src/VN_YieldCurveLab_v3_4_0.pine
python3 tests/test_v34_semantics.py
python3 tests/verify_release.py
shasum -a 256 -c SHA256SUMS.txt
```

Kết quả local 14/12/2026: NEW 2.2 9/9 tests, gồm 41.040 so sánh delta từ hàm Pine được chuyển dịch trực tiếp, biên coverage, missing/warmup, fixture Episode 75 bước (đợt vào/chồng/lỗi cửa sổ), bảo toàn mã classifier/quarantine/Episode. V3.4: contract 19/19; semantic 8/8; release 15/15. Không khẳng định đã thực thi native 64/64 trên TradingView.

## Nghiệm thu TradingView còn thiếu

**CHƯA biên dịch, Replay hoặc đo Profiler TradingView.** Không chuyển NEW 2.2 thành bản vận hành trước khi hoàn tất:

1. Mở chart chuẩn TVC:VN10Y 1D, thêm NEW 2.2 như bản riêng; giữ input 2bp/5bp/25bp. Xác nhận compiler Pine v6 và TEST 64/64.
2. So cùng dữ liệu/input với 2.1: giá trị/rank/pressure, trạng thái S/run, entered/skipped/invalid và n/TB/TV 5/10/20P của cả ba cấu hình. Research phải khớp lịch sử baseline; Báo cáo không chạy Episode.
3. Replay các ngày thiếu, quarantine, phục hồi sau thiếu, chuyển nhãn run1/2/3/4, ngày3 chồng20P/không chồng21P, nến đang mở. Xác nhận plot đứt, PARTIAL thiếu Δ1P, STOP thiếu lõi, không đối chiếu S0/chưa xác nhận.
4. Chụp đủ Báo cáo và Nghiên cứu, kiểm tra dòng XN không bị tràn, nguồn/ngày chạy tách riêng. Đo Profiler hai chế độ trên cùng chart trước khi kết luận cải thiện runtime.

Rollback: xóa chỉ báo NEW 2.2, dùng nguyên `src/VN_YieldCurveLab_NEW_2_1.pine` build đã nghiệm thu; không sửa layout vận hành tự động.
