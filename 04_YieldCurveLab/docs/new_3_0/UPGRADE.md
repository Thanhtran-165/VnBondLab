# VN YieldCurveLab NEW 3.0

Nhánh này kế thừa NEW 2.2.1 tại `3335bd20ff717502dedb0a6ffe854241c73edb71`. Đây là dòng **NEW 3.0**, khác release v3.4.0. Không sửa các bản v3.4.0, NEW 2.1/2.2/2.2.1 hoặc evidence cũ.

## Dùng trên TradingView

Dán `src/VN_YieldCurveLab_NEW_3_0.pine` vào chỉ báo Pine v6 mới, thêm vào chart chuẩn `TVC:VN10Y`, khung `1D`. Giữ `calc_bars_count=0`: không cắt lịch sử để tăng tốc. Không cần xuất bản chỉ báo. Nguồn TVC:VN1Y, VN2Y, VN3Y, VN5Y, VN7Y, VN10Y giữ nguyên. Ngày nguồn là ngày quan sát, không phải ngày công bố hay thời điểm gọi công cụ.

Trong **Chế độ xem**:

- **Báo cáo** mặc định: 10 hàng nội dung, thêm một hàng đệm tránh legend. Kết luận lớn bằng tiếng Việt; độ rộng 20 và 5 phiên, mức 10/2/5 năm, chênh 10–2 năm và trung bình 2/5/10 năm. Phiên ở đây là nến ngày đã đóng; 1 bp =0,01 điểm phần trăm. Màu nhận diện dữ liệu, không là tín hiệu mua/bán.
- **Chi tiết** có ba trang Tổng quan, Kỳ hạn & nhóm, Dữ liệu & nhãn. Giữ score quy ước, rank, phân rã, QA, nguồn, coverage, các ngày cửa sổ, trạng thái hiện tại và xác nhận gần nhất. Score không phải xác suất.
- **Nghiên cứu** có sáu trang ngắn: Phân bố 20P; Tỷ lệ 20P; Độ nhạy trung bình; Trước / từ 2023; 5/10/20 & đối chứng; Kiểm toán.

Báo cáo chỉ kết luận khi gate đầy đủ và nhãn hiện tại đã xác nhận. S1 không đồng nghĩa lợi suất đứng yên: có thể có các kỳ hạn tăng/giảm chưa đạt xu hướng rộng. Ngày thiếu/nguồn quá cũ không hiện độ rộng 0/6 từ mặc định hoặc kết luận theo dữ liệu cũ. Hai kỳ hạn bằng nhau chính xác được ghi ngang nhau, không ghi đảo ngược.

## Thống kê được bổ sung

Mỗi hàng của bốn trang đầu nghiên cứu là một trong sáu trạng thái S1–S6, cấu hình ngưỡng cơ sở ×1, outcome = thay đổi trung bình lợi suất 2/5/10 năm sau 20 phiên từ ngày xác nhận thứ ba. Đơn vị outcome là bp; đây không phải lợi nhuận trái phiếu.

- n là số outcome đã trưởng thành và hợp lệ của trạng thái đó. Q25, trung vị, Q75 dùng nội suy **type 7**: sắp mẫu tăng, h=(n−1)p theo chỉ số từ0, nội suy hai thứ tự kề nhau; n=0 trả thiếu, n=1 trả quan sát duy nhất. Cách định nghĩa theo [R quantile, type 7](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/quantile.html).
- Tỷ lệ giảm là Δ≤−noise20; tăng là Δ≥+noise20; đi ngang là −noise20<Δ<+noise20. Mặc định biên5 bp và hai đầu được tính vào vùng giảm/tăng. Ba tỷ lệ cùng mẫu n; có thể lệch tổng100% do làm tròn.
- Độ nhạy trung bình trình bày mean gốc và hai mean riêng: bỏ đúng **một** quan sát nhỏ nhất hoặc bỏ đúng **một** quan sát lớn nhất. Không đồng thời loại cả hai đầu; n<2 để thiếu. Ví dụ [−100,−4,0,4,100] cho25 và−25 bp.
- Trước/từ01/01/2023 theo múi giờ Việt Nam: cả hai đầu cửa sổ cùng thuộc giai đoạn. Cửa sổ giao ranh giới vào cột riêng, không nhập hai giai đoạn; hiển thị n và trung vị riêng.
- Dấu * / nền nâu nhắc n tổng<10 theo từng trạng thái. n≥10 chỉ là quy ước hiển thị, không là bằng chứng ý nghĩa thống kê hoặc tính đại diện.

Quy tắc chọn mẫu, 6/6 cohort, quarantine, ngưỡng/phân loại, score, ngày xác nhận thứ ba, lịch sử Episode, khoảng cách đợt>20 phiên, coverage≥80%, 5/10/20P, ba hệ số ngưỡng, peer và split giữ nguyên. Chỉ Research khởi tạo/chạy Episode. Không đối chiếu trạng thái0 hoặc chưa xác nhận. Các cửa sổ không chồng lấn vẫn không bảo đảm độc lập; không cộng n của ba hệ số.

Cửa sổ “lỗi” trong Kiểm toán là từng outcome5/10/20P thiếu endpoint hoặc coverage<80%, không phải lỗi compiler hay self-check. Đếm riêng từng kỳ hạn outcome nên không bằng số đợt bị loại.

Thống kê mô tả mẫu đã chọn trong nguồn hiện có, có thể có hiệu ứng vintage; không là dự báo, nhân quả, xác suất hoặc mô hình VNINDEX.

## Kiểm thử tái lập

Xem `tests/runtime/README_300.md` để chạy differential PineTS offline sau `npm ci`. Harness so toàn bộ 2.605 bar×2 view,532 metric, giữ NA và kiểm nhiều vòng ring. Các helper mới được thử bằng fixture độc lập, kỳ vọng khai báo sẵn. Đây là dữ liệu giả; kết quả không chứng minh nguồn TVC hoặc UI.

Các kiểm thử cũ vẫn chạy riêng theo đúng giao diện script:

```sh
python3 -m unittest discover -s tests -p test_new_2_2.py -v
python3 tests/test_v34_semantics.py
python3 tests/test_v34_contract.py src/VN_YieldCurveLab_v3_4_0.pine
python3 tests/verify_release.py
```

Không dùng `unittest discover` cho toàn bộ thư mục: `test_v34_contract.py` là script nhận đường dẫn từ argv, không phải module unittest.

Kết quả native cuối và SHA ở `VALIDATION.md` / `REGRESSION_RESULT.json`. Ảnh tài khoản và UI chỉ có trong gói local `outputs/tradingview-new-3-0`, không commit GitHub.
