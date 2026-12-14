# VN YieldCurveLab NEW3.1

Kế thừa NEW3.0 tại commit `7b77de05d076e6ce6f848f4ad40272509a6adf4c`, nhánh riêng `codex/ycl-new-3-1`. Giữ nguyên release cũ, sáu nguồn TVC, công thức, ngưỡng phân loại, score quy ước, cohort6/6, quarantine, ring, split, quy tắc xác nhận và lịch sử Episode. Đây là dòng NEW3.1, không phải v3.4.0.

## Dùng

Dán `src/VN_YieldCurveLab_NEW_3_1.pine` vào chỉ báo Pine v6 mới trên chart chuẩn `TVC:VN10Y`,1D. `calc_bars_count=0` giữ toàn bộ lịch sử khả dụng; chỉ nến ngày đã đóng vào ledger. Không publish hoặc ghi đè chỉ báo cũ.

**Báo cáo** mặc định giữ10 hàng nội dung+1 hàng đệm legend. Tiêu đề nói rõ20 phiên và biên mặc định5 bp: “chỉ10 năm giảm≥5 bp” không có nghĩa các kỳ hạn khác không giảm; các kỳ hạn giảm ít hơn biên vẫn ở trong vùng nhiễu quy ước. Dòng kế tiếp phân biệt hướng chung/xác nhận và độ rộngX/6. Quan sát5 phiên có biên riêng2 bp.1 bp=0,01 điểm phần trăm. Màu không là khuyến nghị giao dịch.

**Chi tiết** có6 trang: Tổng quan; Kỳ hạn & nhóm; Dữ liệu & nhãn; Vị trí từng kỳ hạn; Đóng góp & tập trung; Tầng bằng chứng. **Nghiên cứu** có7 trang, thêm Độ bền giai đoạn so với NEW3.0.

## Năm tầng bổ sung

### 1. Midrank riêng từng kỳ hạn

Trang Vị trí từng kỳ hạn tính độc lập cho1/2/3/5/7/10 năm. Hai cửa sổ252 và756 phiên, offset1 loại giá hiện tại khỏi mẫu so sánh; đủ90% số ô hợp lệ (tương ứng ít nhất227/681). Warmup phải có đủ chiều dài cửa sổ+offset. Midrank=100×(số thấp hơn+0,5×số bằng)/số hợp lệ, dùng EPS của lõi. Giá hiện tại thiếu/nguồn cũ hoặc mẫu chưa đủ trảNA.

Chỉ tính trên bar cuối của đúng trang này; không cộng thêm12 lần quét vào Báo cáo hay Research. Không dùng rank Level để khẳng định đường ngắn đang neo cao. Rank là vị trí trong lịch sử của chính kỳ hạn, không xác suất hay ngưỡng định giá.

### 2. Đóng góp số học vào Level20

Level=(y2+y5+y10)/3. Do đó ΔLevel20=Δ2/3+Δ5/3+Δ10/3, tất cả tính bằng bp. Trang Đóng góp & tập trung hiển thị từng phần, cộng ba phần, ΔLevel20 trực tiếp và sai lệch tổng. Thiếu một delta thì cả phép phân rã trảNA. Đây là đẳng thức số học, không quy kết nguyên nhân. Số hiển thị được làm tròn, tổng đối chiếu dùng giá trị chưa làm tròn.

### 3. Tập trung biến động sáu kỳ hạn

Top1=max|Δ20 của sáu tenor|/Σ|Δ20 của sáu tenor|. Hiển thị phần trăm, tên kỳ hạn dẫn đầu, đồng hạng theo EPS; max và tổng có3 số lẻ, tỷ lệ tính trước làm tròn. Tổng=0, thiếu bất kỳ tenor hoặc số phần tử khác6 trảNA, leader “—”,ties0.

Đây là tập trung theo độ lớn tuyệt đối. Khác độ rộng qua biên và khác ba đóng góp Level. Không tự đặt ngưỡng “cao/thấp”, không suy nguyên nhân hay tính bền vững từ Top1.

### 4. Độ bền trước/từ01/01/2023

Mốc theo múi giờ Việt Nam và được ghi ngay trên bảng. Cả hai endpoint phải nằm cùng giai đoạn; cửa sổ giao năm ở cột riêng, không vào hai mẫu. Với mỗi trạng thái cơ sở×1 outcome20P, trình bày n/trung vị từng giai đoạn, Δtrung vị=từ−trước, hướng trung vị từng giai đoạn.

Hướng quy ước theo cùng noise20: trung vị≤−noise20 là Giảm;≥+noise20 là Tăng; khoảng mở ở giữa là Đi ngang. Chỉ nêu cặp hướng khi cả hai n≥10 và median hợp lệ. Nếu một giai đoạn n<10 hoặc medianNA, ưu tiên “Thiếu mẫu” thay vì kể câu chuyện đảo dấu; từng ô n có cảnh báo riêng. n≥10 chỉ là quy ước hiển thị, không chứng minh ý nghĩa thống kê/đại diện/độc lập.

Δtrung vị là chênh mô tả, vẫn có thể được hiển thị khi mẫu mỏng, đi kèm cảnh báo và không có diễn giải hướng. n và dấu* được giữ ở trang Trước/từ2023 cũ để không bỏ dấu vết kiểm toán.

### 5. Tầng bằng chứng tách biệt

Quan sát5/20 phiên qua biên; nhãn hiện tại và run; xác nhận≥3; đồng thuận ba ngưỡng×0,75/×1/×1,25; dữ liệu QA; và mẫu nghiên cứu là các tầng riêng. Đồng thuận nhãn không là xác nhận; đủ mẫu không xác nhận hiện tại; xác nhận hiện tại không bảo đảm đủ mẫu. S1 không đồng nghĩa tất cả kỳ hạn đứng yên. Không dự báo chu kỳ hoặc quy kết nhân quả.

## Mẫu nghiên cứu giữ nguyên

Các trang NEW3.0 vẫn giữ6 trạng thái, Q25/trung vị/Q75 nội suy type7, tỷ lệ ba vùng với biên inclusive, hai mean riêng bỏ1min hoặc bỏ1max,5/10/20P, đối chứng và audit. Chỉ Research chạy Episode. Nhận đợt ngày xác nhận thứ3; cách đợt>20 phiên; outcome yêu cầu endpoint và coverage≥80%. Không đối chiếu S0/chưa xác nhận. Cửa sổ lỗi trong audit là outcome thiếu/không đủcoverage, không phải lỗi native check. Ba hệ số ngưỡng không cộng n, không chồng lấn không bảo đảm độc lập.

Các thống kê mô tả mẫu đã chọn và vintage nguồn hiện có, không là dự báo, lợi nhuận trái phiếu, nhân quả hoặc mô hình VNINDEX. Ngày nguồn không là ngày công bố.

## Kiểm thử

`tests/runtime/README_310.md` có lệnh tái lập offline sau cài dependency PineTS khóa phiên bản. Differential so NEW3.0/3.1 qua2.605 bar,532metric mỗi bar,2view; fixture mới kiểm độc lập rank/offset90%,đóng góp,tập trung/ties/NA,độ bền,mẫu mỏng và tầng bằng chứng. PineTS/mock không thay native compiler/nguồn thật/UI.

Kết quả đúng SHA cuối ở REGRESSION_RESULT.json và VALIDATION.md. UI/account screenshots chỉ có gói local outputs,tránh commit GitHub. Xem docs/new_3_0/UPGRADE.md để đối chiếu định nghĩa type7 và giới hạn mẫu.
