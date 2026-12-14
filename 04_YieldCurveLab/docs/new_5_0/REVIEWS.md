# Phản biện bản 5.0 R7

Nguồn được đọc lại: SHA256 `0ec9482e75538c651608304b7ba505ce94635e61caf5ee1d37dfca62f3f4eec3`, build `FINAL5-20261214-07`.

## Phản biện vĩ mô — đã xác nhận qua lead

> Tôi đồng thuận dừng mở rộng học thuật ở bản 5.0 R7. Cả ba yêu cầu đã được sửa đúng.

Ba yêu cầu đã xử lý:

- Điều kiện hướng rộng nêu rõ số kỳ hạn cùng chạm ngưỡng và **0 kỳ hạn ngược chiều chạm ngưỡng**. Không diễn giải thành cấm mọi thay đổi nhỏ theo hướng ngược.
- Nhãn 4.0 kết hợp 5+20 phiên được ghi **xét riêng**, không lấy xác nhận run của nhãn đó làm xác nhận cho động lực 20 phiên mới.
- `v5b_line` khi ca không hợp lệ chỉ in **THIẾU**, không in mean hay counters dễ bị hiểu như kết quả đầy đủ.

Dừng mở rộng học thuật ở 5.0: sáu lợi suất giao dịch hiện có không đủ nhận diện riêng kỳ vọng hoặc phần bù kỳ hạn. Chỉ mở lại chủ đề phân rã đó khi có dữ liệu độc lập về kỳ vọng/phần bù kỳ hạn và thiết kế kiểm định riêng; không suy từ nhãn hoặc khoảng cách analog hiện tại.

## Phản biện Pine — đã xác nhận qua lead

> Tôi đồng ý chốt R7 0ec9482e làm điểm dừng 5.0, kèm giới hạn timeout được công bố rõ.

Reviewer đã đọc đúng SHA, source, regression và ảnh tới 25; không trực tiếp thao tác UI. Tách tám render giữ quét cuối bar, không thấy blocker; ảnh 24/25 khớp số cũ và mới. Không kết luận có dư tài nguyên.

> Nếu tiêu chí là mọi lượt mở trang đều thành công trên Basic, tiêu chí ấy chưa đạt.

Giữ đầy đủ cả PASS và timeout trong nghiệm thu. Không quy nguyên nhân hoàn toàn cho TradingView khi chưa có bằng chứng xác định. Bản 5.0 dừng ở phạm vi đã kiểm; thay đổi chức năng, cổng hoặc nguồn phải mở nhiệm vụ mới.
