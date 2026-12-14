# Phương pháp FINAL4.0 R7

## Các dữ liệu nền

Sáu kỳ hạn là 1/2/3/5/7/10 năm từ TradingView. Cohort được QA đồng thời; một slot bị loại làNA ở cả sáu kỳ hạn, không nén lịch. Level=(2Y+5Y+10Y)/3; ngắn=mean 1Y/2Y; trung=mean 3Y/5Y; dài=mean 7Y/10Y. Yield đầu vào là%, biến động và gap hiển thị bằngbp.

Δh cần đủ hai endpoint và ít nhất 80% trong h+1 slot. D20 có 21 ô, tối thiểu 17 hợp lệ. Rank midrank loại current bằng offset 1, cần đủ chiều dài cửa sổ+offset và ít nhất 90% giá trị hợp lệ;252/756 tương ứng 227/681. Rank là vị trí trong mẫu của chính chuỗi, không phải xác suất hay định giá.

## Historical Analogs

Archive riêng giữ mọi slot trên toàn bộ lịch sử tính toán, gồmNA. Mỗi điểm có sáu Δ 20, Level, mean 1/2, dốc 10−2, signed belly 5Y so nội suy 2Y/10Y và gap 5−3. Chỉ điểm có cohort và sáu Δ 20 đầy đủ mới đủ feature. Prefix số slot hợp lệ phục vụ kiểm coverage outcome.

Các quy ước được khóa trước khi đọc outcome 4.0:

| Thành phần | Khoảng cách RMS chuẩn hóa |
|---|---|
| Hình dạng | Chênh dốc 10−2/25 bp, signed belly/10 bp, gap 5−3/25 bp |
| Động lực | Sáu chênh Δ 20/5 bp, trọng số bằng nhau |
| Môi trường yield | Chênh Level/50 bp và mean 1/2/50 bp |
| Tổng | RMS của ba thành phần trên, trọng số bằng nhau |

Cổng gồm cùng dấu dốc (âm/dương/đúng 0), từng thành phần≤3 và tổng≤2. Không dùng rolling rank trên mọi bar trong module này; mức yield chuẩn hóa giảm chi phí Basic. “Môi trường” không đại diện cho toàn bộ vĩ mô.

Chỉ scan khi bar cuối và page Analog active: một scan archive, rồi tối đa năm scan pool đã qua cổng. Chọn điểm thấp nhất; trong EPS chọn ngày sớm hơn. Mốc sau cách mọi mốc đã chọn>20 slot. Kết quả có thể 0–5; không nới cổng để đủ mẫu. Thứ hạng khoảng cách không phải độ tin cậy.

Ngày đích mặc định là slot đóng mới nhất trong nguồn. Khi dùng input ngày khác, chỉ prefix đến ngày đó được xét; ngày không có slot dùng ngày gần nhất không sau yêu cầu. Không lùi qua một slot NA để kiếm target hợp lệ. Chọn mốc trước khi đọc outcome. Mỗi mốc cách đích >20 slot, vì vậy endpoint+20 phải chốt **trước ngày đích**, kể cả mốc xếp hạng 1. Outcome+5/+10/+20 dùng coverage/endpoints như Δh; thiếu giữNA, không thay mốc. Ngày đích chỉ tác động Analog, không chuyển toàn bộ Báo cáo/Transition về ngày đó.

Khoảng cách, target thiếu, chưa đủ lịch sử và không có mốc qua cổng là các trạng thái khác nhau. Cửa sổ không chồng không chứng minh độc lập kinh tế.

## Regime Transition

Theo nhãn base×1. Ghi xác nhận đúng ngày run==3, không gán ngược về hai ngày trước. Nhãn xác nhận gần nhất được giữ đến khi một nhãn khác đủ 3; candidate 1–2 không đổi nhãn xác nhận. UI hiển thị candidate/run hiện tại riêng, tránh gọi nhãn gần nhất là nhãn hiện tại đã xác nhận.

State 0 reset chuỗi; không nối transition qua khoảng thiếu. Ma trận 6×6 chỉ đếm đổi nhãn khác nhau, diagonal 0, event ghi ngày xác nhận mới. Số đổi 60P đếm trong 60 slot clock, kể cả slot thiếu mang event 0.

Interval là số slot từ ngày xác nhận một nhãn tới trước ngày xác nhận nhãn khác, **không phải độ dài run**. Chỉ interval hoàn tất vào n/median/min/max. Loại interval đầu mỗi đoạn (left censoring), interval bị thiếu cắt và interval cuối đang mở. Interval mở chỉ là cận dưới, không vào phân bố hoàn tất. Candidate ngắn quay về cùng nhãn chưa xác nhận không restart interval hoặc tạo diagonal transition.

Ứng viên bắt đầu khi một state hợp lệ mới xuất hiện. Đạt run 3 là xác nhận; đổi sang nhãn hợp lệ khác trước 3 là kết thúc ngắn. Run 1–2 bị state 0 cắt là censored; run 1–2 hiện đang mở cũng ngoài mẫu số. Tỷ lệ mô tả=confirmed/(confirmed+valid-ended-short), không phải xác suất dự báo.

Return A→B→A dùng ba nhãn xác nhận liên tiếp, reset khi thiếu. Công bố số lần và số cơ hội cóA/B, không dùng candidate ngắn để tạo quay lại giả.

## Tối ưu và kiểm định

Model, QA, diffs 63, native series, Episode và module archive vẫn chạy mọi slot. Render-ring chỉ lưu 841 bar cuối; đủ 840 nến đóng khi nến cuối còn mở. Sáu plot đọc native yield toàn lịch sử với guard nến đóng. Episode tái dựng Level từ ba native yield ở endpoint, không đọc render-ring trên phần lịch sử cũ. Đây không cắt mẫu model hoặc dùng tương lai để chọn nhãn/mốc/outcome.

Kiểm định gồm diagnostic 532 metric, canonical production parity, sáu plot với nến mở/đóng, active-page hooks, fixture độc lập và ledger thật. Diagnostic có override **chỉ guard lưu render-ring** để so buffer trung gian; canonical production được kiểm riêng không override. Ngoại lệ 1 ULP tại mép tolerance chỉ dành cho group 5/20, không áp dụng state/run/Episode/outcome. Xem README_400 và COMPARISON_PRECISION.

Ledger xác minh có 4.540 slot,4.217 cohort accepted, SHA `1ee15cd93122d4b50a7db07a0a41a1f768496a09307e65154731b0d9f92cb771`. Không commit feed hoặc ảnh tài khoản. Oracle dựng lại state từ yield, không phải dump state trực tiếp. Khi tái tạo phép so float 9 của Pine, toàn bộ 36 ô matrix khớp UI:308 chuyển, khác 304 của oracle binary cũ; đây là sửa oracle, không đổi model.

Không dùng thống kê mô tả để suy lợi nhuận trái phiếu, nhân quả, term premium hoặc dự báo VNINDEX. Không có vintage lịch sử bảo toàn; provider có thể sửa dữ liệu hồi tố.
