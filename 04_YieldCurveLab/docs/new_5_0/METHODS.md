# Phương pháp FINAL 5.0

Bản 5.0 kế thừa nguyên lõi QA, cohort sáu kỳ hạn, nhãn, run, Episode và outcome của 4.0 R7. Nguồn vẫn là sáu **lợi suất giao dịch** TVC:VN01Y/02Y/03Y/05Y/07Y/10Y trên chart chuẩn TVC:VN10Y, 1D. Đây không phải zero curve. Không fit Nelson–Siegel, không coi chênh dốc là forward rate hoặc term premium, không suy riêng kỳ vọng/chính sách từ lợi suất.

## Vị trí mặt bằng và động lực là hai trục

Mặt bằng là bình quân 2/5/10 năm; đầu ngắn là bình quân 1/2 năm. Trang đa cửa sổ có tám chuỗi: sáu kỳ hạn, mặt bằng và đầu ngắn. Midrank = 100 × (số thấp hơn + 0,5 × số bằng) / số hợp lệ; loại mốc hiện tại, dùng đúng 252/756/1260/2520 slot trước. Cần đủ chiều dài và ít nhất 90% ô hợp lệ; không nén lịch và không điền NA. Thiếu chiều dài, thiếu mức hiện tại hay coverage dưới ngưỡng đều trả NA. Đây là khoảng 1/3/5/10 năm giao dịch, không là năm lịch và không là xác suất.

Vùng cao ≥80, thấp ≤20, giữa (20,80). So với các cửa sổ khác nhau có thể cho kết luận khác nhau, ví dụ cao so với 3 năm nhưng giữa so với 10 năm; phải nêu cửa sổ đi kèm. Báo cáo dùng cửa sổ 756 phiên (khoảng 3 năm giao dịch), không chọn cửa sổ theo kết quả đẹp.

Động lực 20 phiên trên đủ sáu kỳ hạn, biên mặc định ±5 bp: giảm rộng khi ít nhất 4/6 giảm tới biên và không kỳ hạn tăng tới biên; tăng rộng đối xứng; đi ngang khi cả sáu nằm trong biên; còn lại cục bộ/trái chiều. Thiếu một kỳ hạn thì thiếu dữ liệu. Đây là lớp mô tả mới, **không đổi nhãn lõi 4.0**. Xác nhận run≥3 của nhãn cũ không được dùng làm xác nhận cho hướng rộng mới.

## Tái định giá từng cặp

Các cặp 2−1, 5−2, 10−5, 10−2 năm tại 5/20/60 phiên. Mỗi đầu dùng Δ với endpoints hợp lệ và coverage ít nhất 80% của h+1 slot. Δdốc = Δđầu dài − Δđầu ngắn, đơn vị bp. Hai đầu cùng giảm hoặc cùng tăng kết hợp dốc tăng/dốc giảm tạo bốn kiểu; dốc không đổi được ghi song song. Hai đầu trái dấu và một đầu ít đổi được ghi riêng; cả hai trong biên là đi ngang, NA là thiếu.

Biên 5 phiên mặc định ±2 bp; biên 20 và 60 phiên cùng mặc định ±5 bp. Dùng cùng biên cho 60 phiên là quy ước hiển thị công khai, không phải kiểm định tối ưu hay chuẩn hóa thời gian. Input chỉ thay mô tả này theo quy tắc đã nêu, không thay data hoặc tự hiệu chỉnh theo outcome.

## Analog và độ bền

Xem [MODULES.md](MODULES.md) cho ba khoảng cách tuyệt đối / tương đối z / chỉ động lực, checkbox tối đa một mốc mỗi năm, cổng, tách cụm >20 slot, ngày đích, mature outcome và 12 ca độ bền. Xem [ORACLE.md](ORACLE.md) cho số đối chiếu lịch sử độc lập.

Khoảng cách được tính từ dữ liệu đã biết tại mốc, chọn trước khi đọc outcome. Ngày đích khóa prefix; đổi ngày đích có thể đổi mốc đủ trưởng thành và outcome được phép đọc. Đây là đối chiếu theo thời điểm cho module có quy tắc prefix, không là walk-forward cho toàn bộ chỉ báo. Chỉ tận dụng Episode hiện có và phân đoạn trước/từ 2023 ở những trang vốn đã có phương pháp đó; không gọi mọi trang là kiểm định ngoài mẫu.

## Tải và tính nhất quán

Hai vòng Level/short 2521 ô luôn ghi O(1); vòng dài sáu tenor chỉ ghi trên trang rank. Rank dài chỉ quét trên bar cuối. Module nặng chỉ chạy khi trang tương ứng active. Tuyệt đối vẫn dùng selector 4.0 khi checkbox năm tắt. Z chỉ cập nhật native rolling sum/count/sum-squares khi trang tương đối active, không quét percentile mỗi bar. QA, nhãn, run, Episode và sáu plot giữ toàn lịch sử; nến mở không commit.

Không có điểm xác suất, không ước lượng khả năng thị trường cổ phiếu, không hứa thời gian chạy Basic cho mọi lượt. PineTS local kiểm parity, không thay Compiler/runtime/UI TradingView.

Trang độ bền dùng dấu ≤/≥: chạm ngưỡng đã được đếm. “0 ngược chạm biên” không cấm mọi thay đổi nhỏ theo hướng ngược, mà chỉ chặn kỳ hạn ngược chiều đã chạm ngưỡng.
