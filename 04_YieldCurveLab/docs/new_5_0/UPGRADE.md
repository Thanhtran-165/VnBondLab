# Cài đặt và nâng cấp 5.0

Nguồn duy nhất để cài là `src/VN_YieldCurveLab_NEW_5_0.pine`, Pine v 6. Baseline 4.0 R7 được giữ nguyên; 5.0 ở nhánh riêng `codex/ycl-new-5-0` từ commit `fe0edc9`. Không ghi đè main, không tự thay chỉ báo cloud và không tự publish.

1. Mở chart chuẩn `TVC:VN10Y`, khung 1D, không Replay.
2. Tạo chỉ báo Pine mới, dán toàn bộ file, Add to chart. Kiểm tra đúng nhãn/build của bản bàn giao và số self-check. Chờ hết compile/runtime trước khi đọc bảng, không đọc bảng còn sót từ source cũ.
3. Chọn Báo cáo để đọc nhanh; Phân tích để xem vị trí nhiều cửa sổ, ma trận và từng cặp tái định giá; Nghiên cứu để đối chiếu lịch sử và độ bền.
4. Ngày đích chỉ áp dụng Analog. Mặc định dùng mốc đóng mới nhất. Khi chọn ngày quá khứ, selector và outcome chỉ đọc prefix tới ngày đích; ngày không có slot dùng slot cuối không sau yêu cầu.
5. Checkbox “mỗi năm tối đa 1 mốc” mặc định tắt, áp dụng riêng vào danh sách của mỗi kiểu analog. Bật checkbox có thể làm thiếu mốc, không là lỗi.

Giữ các input ngưỡng mặc định nếu muốn đối chiếu bảng oracle. Thay ngưỡng làm đổi nhãn/mô tả theo quy tắc công khai; không gọi đây là tối ưu hay kiểm định ngoài mẫu. Tiền tệ là tùy chọn mặc định tắt, có QA độc lập, không tham gia gate của sáu trái phiếu.

Nếu Basic timeout, không kết luận lỗi dữ liệu hay bảng đã cập nhật; chờ lượt kết thúc rồi thử lại, giữ đúng `calc_bars_count=0`. Không đổi xuống 1000 rồi tuyên bố đã kiểm full-history. Các giới hạn native thực nghiệm được ghi riêng trong VALIDATION sau nghiệm thu.

Đọc [READING.md](READING.md) trước để phân biệt mức yield, động lực và bằng chứng. Đọc [METHODS.md](METHODS.md), [MODULES.md](MODULES.md), [ORACLE.md](ORACLE.md) để xem quy ước, cửa sổ, coverage, chọn mẫu và giới hạn.
