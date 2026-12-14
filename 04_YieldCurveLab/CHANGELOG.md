# Changelog

## FINAL 5.0 R7 — 2026-12-14

- Một file kế thừa 4.0 R7 từ commit fe 0edc 9; giữ nguyên QA/model/state/run/Episode/outcome, các baseline và main.
- Rank loại mốc hiện tại trên 252/756/1260/2520 slot trước, coverage 90%, NA rõ; tách vị trí mặt bằng và động lực 20 phiên.
- Báo cáo đọc nhanh với counts giảm/tăng tới biên và điều cần theo dõi; không suy riêng kỳ vọng/chính sách.
- Bốn kiểu tái định giá cùng tăng/cùng giảm × dốc tăng/dốc giảm cho bốn cặp 2−1/5−2/10−5/10−2 tại 5/20/60 phiên; tách song song, trái dấu, ít đổi và thiếu.
- Ba kiểu analog tuyệt đối/tương đối/chỉ động lực, giới hạn mỗi năm một mốc độc lập, khóa ngày đích trước outcome;12 ca độ bền hướng rộng, không xác suất.
- Compiler:117 native checks +35 fixture chuyển offline để tránh trần token; tám if render độc lập, context chỉ tính bar cuối. Không cap lịch sử tính model hoặc plot.
- Regression đúng SHA, core không khác baseline; Native Basic có lượt full ba mode và các module mới. Có timeout/retry, phạm vi cụ thể trong docs/new_5_0/VALIDATION.md.

## FINAL4.0 R7 — 2026-12-14

- Một Pine v 6 từ NEW3.1; ba mode Báo cáo/Phân tích/Nghiên cứu, tiền tệ tùy chọn mặc địnhOFF.
- Path 20 nghiêm 21/21, tám gap, D20 tái định giá, QA hai endpoint tiền tệ; phân biệt vùng giữa của rank với nhãn phân hóa.
- Historical Analogs theo ba khoảng cách công khai và input ngày đích; chọn trước outcome, cách>20 slot, giữNA.
- Transition ghi đúng ngày xác nhận 3, reset thiếu, matrix 6×6, interval hoàn tất có censoring và denominator ứng viên đã giải quyết.
- Native series/dates và ring chỉ dùng render ở 841 bar cuối; QA/model/diffs/Episode/archive vẫn toàn lịch sử. Sáu plot giữ toàn chart, nến mởNA.
- Native R7 có các lượt Basic full 4.540/131 đạt ở ba mode; có timeout/retry, xem VALIDATION. Regression cùng exactSHA và giải thích precision group/Pine 9 trong docs.
- Phát hành qua nhánh riêng từ 11 ff 8 ad, không merge main hoặc publish chỉ báo. Không đưa feedCSV/ảnh tài khoản lên repo.

## NEW 2.1 — 2026-09-24

### Added (so với NEW 2.0)
- Độ cong 5Y **có dấu**: `100 × [y5 − (0,625×y2 + 0,375×y10)]` bp, kèm Δ 20P.
- Độ dốc từng đoạn 2–5Y và 5–10Y theo kỳ hạn danh nghĩa (bp/năm).
- Độ lệch chuẩn dân số của sáu Δ 20P (độ phân tán biến động).
- Nhãn động học level/slope có hướng chỉ khi cả hai trị tuyệt đối ≥ biên 20P.
- Đối chứng trung vị đợt của nhãn hiện tại so với nhãn khác, cùng quy tắc chọn đợt.
- TEST fixture nội bộ 53 → 58.

### Preserved
- Lõi sáu kỳ hạn TPCP, cổng QA, rank, độ dốc, trạng thái S1–S6, nghiên cứu đợt 5/10/20P giữ từ NEW 2.0.
- Không chuỗi tiền tệ (đã bỏ từ NEW 2.0), không VNINDEX, không xác suất/dự báo.

### Packaging / vận hành
- Bản vận hành: `src/VN_YieldCurveLab_NEW_2_1.pine`, build `NEW2-20260924-02`, SHA-256 `0c64624faa624699d5ce6d8f4af1e1a1712e777e25265e55c45aa10e4b8b8bfe`.
- Gói bàn giao 24/09 lưu nguyên trạng tại `docs/new_2_1/` (gồm 2 ảnh bằng chứng nghiệm thu).
- `docs/new_2_1/UNVERIFIED/VN_YieldCurveLab_NEW_2_1_1_DRAFT.pine` (build `20260924-03`) chỉ sửa chữ dòng `CONFIRMED S`; **chưa biên dịch/nghiệm thu** — không dùng vận hành.
- ⚠️ Bản nháp 03 từng dán vào Pine Editor không rõ kết quả → trước lần chạy tay tiếp theo phải kiểm build hiển thị trên layout (02 hay 03).

## v 3.4.0 — 2026-09-05

### Added
- Evidence package cho Bond Engine: component ranks, Pressure decomposition và 1W/1M/3M windows.
- Per-tenor evidence: Yield + 1D + 1W + 1M + 3M cho 1Y/2Y/3Y/5Y/7Y/10Y.
- Liquidity semantics tách IB trend khỏi relative-gap state.
- Gap Driver (`ΔGap = ΔIB - ΔPolicy`) cho 5/20 liquidity events.
- Liquidity event windows và range.
- Full Transmission direction matrix với trạng thái đồng thuận/phân kỳ/Bond-leading.
- Alignment quality và Last Valid Transmission.
- Early Observation, Active Contract và Research Trigger.
- AI benchmark và runtime evidence package.

### Preserved
- Dual Engine + Late Fusion architecture.
- IB lag contract 0–5 ngày.
- No VNINDEX.
- No forecast probability.
- No combined score.
- No causal attribution.

### Known limitations / runtime findings
- Pressure decomposition trên UI có thể có sai khác cộng trừ 0.1 do rounding khi hiển thị một chữ số; backend dùng precision đầy đủ.
- Trạng thái dưới ngưỡng Transmission có thể đi cùng một Gap Driver có hướng rõ; report cần phân biệt raw move với threshold classification.
- Overview đã gần giới hạn chiều cao; ưu tiên thay thế/đóng gói evidence thay vì tiếp tục thêm hàng vô hạn.
- Cần thêm runtime evidence cho Liquidity fresh, policy-only update, divergence và broad Bond shock.
