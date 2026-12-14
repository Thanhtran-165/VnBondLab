# VN YieldCurveLab FINAL4.0 — R7

Một file Pine v 6: `src/VN_YieldCurveLab_NEW_4_0.pine`. Kế thừa NEW3.1 tại commit `11ff8ad13abd6a1ddafd8d9948923b1ed5075e38`, trên nhánh riêng `codex/ycl-new-4-0`; không sửa main. Build `FINAL4-20261214-07`, shorttitle `YCL4 R7`, `calc_bars_count=0`,131 self-check. SHA chuẩn xem manifest cùng thư mục.

## Cài và dùng

Mở chart chuẩn `TVC:VN10Y`,1D, không Replay; dán toàn bộ file vào chỉ báo mới. Giữ Calculated bars bằng 0, kiểm đúng nhãn `YCL4 R7`, build 07, QA và số phiên đã xử lý. Chỉ nến đóng vào ledger; sáu plot giữ NA và không nối qua dữ liệu bị loại. Không ghi đè chỉ báo cũ, không cần publish chỉ báo.

Ba chế độ trong Inputs:

- **Báo cáo** mặc định: headline qua biên 20P, xác nhận/độ rộng,5P, vị trí Level/ngắn theo rank 756,10Y, Level và hai đầu ngắn/dài. Số ngày tăng/giảm/ít đổi luôn là **TB2/5/10**, ghi rõ cửa sổ ngày và dải±bp; không đổi theo lựa chọn chuỗi ở trang Phân tích. Rank 50/50 là vùng giữa, không phải nhãn S6.
- **Phân tích**: giữ sáu trang 3.1, thêm Đường đi từng ngày; Tám đoạn dốc; Tái định giá; Tiền tệ độc lập.
- **Nghiên cứu**: giữ bảy trang Episode 3.1, thêm Tương đồng lịch sử và Chuyển trạng thái. Transition có ba trang con Ma trận/Khoảng xác nhận/Kiểm toán chuyển. Module chỉ xử lý khi đúng page active.

## Đường đi, chênh dốc và tái định giá

Path 20 cần đủ 21/21 mức và 20 cặp ngày tăng thời gian. Có net, tổng|Δngày|, |net|/tổng|Δ|, tỷ trọng max|Δngày|, số ngày/streak mỗi hướng và ngày ảnh hưởng lớn nhất. Tổng bằng 0 thì các tỷ lệ/ngày ảnh hưởng NA. Đồng hạng theo EPS giữ ngày sớm nhất và công bố ties. Dải ít đổi chỉ phân loại hướng/streak; không xóa Δ khỏi net/gross.

“Net 20 trừ riêng Δngày” là phép trừ số học, không dựng lại đường đi giả định và không suy nhân quả. Δh riêng vẫn dùng≥80% trong h+1 slot và đủ endpoints; không đồng nhất với path 21/21.

Tám gap là 2−1,3−2,5−3,7−5,10−7,5−2,10−5,10−2 năm. Đây là chênh yield theo kỳ hạn danh nghĩa, không phải forward hoặc term premium.

D20=Δ 20 mean 7/10−Δ 20 mean 1/2, đơn vịbp; có hai đầu và rank 252/756 riêng, offset 1,min 90%. D<0 chỉ nói đầu dài thay đổi thấp hơn đầu ngắn; không tự chứng minh đầu nào giảm.

## Analog và Transition

Xem `METHODS.md` cho scale/cổng khóa trước outcome, không lookahead, khoảng cách khác độ tin cậy, mẫu NA/censoring và denominator. Analog không dùng rolling rank mỗi bar: environment dùng Level/mean 1/2 theo mức bp chuẩn hóa. Có thể không có mốc qua cổng và không ép đủ 5.

**Ngày đích Analog** mặc định là mốc đóng mới nhất trong nguồn. Tắt lựa chọn này để chọn ngày. Nếu ngày không có slot, dùng slot gần nhất không sau yêu cầu; nếu slot đó NA thì giữ thiếu, không lùi tiếp để kiếm mốc đẹp. Chỉ prefix dữ liệu đến ngày đích được xét. Mỗi candidate cách đích >20 slot, nên outcome+20 của cả mốc gần nhất phải chốt **trước ngày đích**, không phải chỉ trước hôm nay. Thay ngày đích có thể đổi pool, picks và outcome được phép hiển thị. Kết quả trước ngày đầu nguồn trả không có lịch sử, không tự thay target.

## Tiền tệ tách biệt

Mặc định OFF. Khi bật mới yêu cầu thêm `ECONOMICS:VNINBR` và `ECONOMICS:VNINTR`; giữ requests trên các bar, chỉ quy ngày khi render. Hai feed không vào classifier, QA hay gate của bond. Có QA thiếu/cũ/tương lai/miền kỹ thuật 0..100, và kiểm cả mức đầu kỳ trước Δ. So hai chuỗi chỉ khi hai endpoint quan sát trùng nhau. Thiếu/ngoài miền không thành 0.

Không gắn VNINBR là qua đêm khi feed không ghi kỳ hạn. Ngày feed là ngày quan sát, không suy ngày công bố/hiệu lực hoặc thời điểm thay đổi chính sách. Đây không phải mô hình truyền dẫn, dự báo chính sách hoặc VNINDEX.

## Tối ưu full-history

R7 dùng native series[5]/[20] cho sáu tenor và ba nhóm; prefix cumulative cùng các khoảng lịch. QA, diffs 63, model, xác nhận, Episode và archive module vẫn tiến trên mọi slot kể cảNA. Ring chỉ cần cho render được ghi trong 841 bar cuối, đủ 840 nến đóng kể cả khi nến cuối mở. Sáu plot dùng native series với guard nến đóng, không bị mất lịch sử chart. Episode dựng Level từ ba native yield ở endpoint, không phụ thuộc ring render bị gác.

Đây là tối ưu lưu trữ/triển khai, không cắt mẫu model. Không dùng `last_bar_index` để chọn nhãn, mốc analog hoặc outcome. Ngày Việt Nam trong phạm vi 2007+ quy về UTC+7 bằng số học, đã kiểm với timezone oracle; không suy áp dụng cho lịch sử đổi múi giờ xa hơn.

## Giới hạn

Tất cả là mô tả trên vintage nguồn hiện có. Không chồng cửa sổ không bảo đảm độc lập. n≥10 chỉ là quy ước hiển thị. Không có xác suất dự báo, khuyến nghị giao dịch, nhân quả hoặc lợi nhuận trái phiếu. Basic đã có các lượt timeout trong quá trình nghiệm thu; đọc `VALIDATION.md` để phân biệt bản/source/mode và kết quả retry, không bảo đảm mọi lần chạy đều dưới hạn mức.
