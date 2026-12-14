# Differential local NEW 2.2.1 → NEW 3.0

Bộ kiểm thử PineTS chỉ dùng dữ liệu giả và sửa adapter/input trong bộ nhớ. Không sửa Pine trong `src/`, không gửi mã nguồn qua mạng và không thao tác TradingView.

## Chạy

Từ thư mục repo `04_YieldCurveLab`, dùng dependency `pinets` được khóa phiên bản trong `tests/runtime/package-lock.json`:

```sh
npm ci --prefix tests/runtime --ignore-scripts --no-audit --no-fund
node tests/runtime/differential_300.cjs src/VN_YieldCurveLab_NEW_2_2_1.pine src/VN_YieldCurveLab_NEW_3_0.pine
```

Chỉ cần Node.js và dependency local. Sau khi cài dependency, bộ thử không dùng mạng; `fetch` bị chặn. Có thể truyền hai đường dẫn tuyệt đối nếu chạy từ thư mục khác.

- Kết quả mặc định: `tests/runtime/.results/300/results.json`; đổi bằng `YCL_TEST_OUTPUT`.
- Xuất toàn bộ trace bằng `YCL_WRITE_TRACES=1`.
- Exit code khác 0 khi có khác biệt, trace bị thiếu, source thay đổi trong khi chạy, self-check cuối không đủ, hoặc lỗi PineTS.
- SHA256 và số byte được tính từ source đã chụp trước khi chạy; source được kiểm lại lúc kết thúc.

## Phạm vi

2.605 bar liên tục, hai view Báo cáo/Nghiên cứu; không cắt lịch sử input hoặc trace. CAP840 của chương trình vẫn giữ nguyên. Fixture sáu tenor có missing đơn, gap tám bar, shock diện rộng và riêng một tenor, ngày nguồn lệch; pha sóng tạo đủ S0–S6.

Các bất biến giữa hai phiên bản được so tại từng bar: delta 1/5/20/60P, nhóm, level/slope/belly, rank252/756, score/decomposition, prefix coverage, đuôi clock/stateHistory qua nhiều vòng ring, state/run, thuộc tính Episode và n/sum/latest của 63 Outcome slots; early/late n/sum cũng được so. Delta1/60 được tính thêm bằng function mỗi bar, không dùng cache chỉ cập nhật ở bar cuối. Self-check được so bằng trạng thái hoàn thành, không yêu cầu hai phiên bản có cùng số test.

Dung sai tuyệt đối `1e-8`; NA phải khớp. Báo cáo đếm toàn bộ khác biệt và chỉ lưu tối đa 30 ví dụ.

## Giới hạn

Đây là kiểm tương đương lõi trên dữ liệu giả với PineTS, không phải kiểm nguồn dữ liệu thật, bảng hiển thị hoặc runtime TradingView. Source adapter `request.security` được thay bằng sáu series giả trong bộ nhớ. Các tính năng NEW3 mới cần fixture riêng, không thể được xác nhận chỉ bằng việc bất biến cũ khớp.

Các trang Chi tiết và sáu trang Nghiên cứu cần được kiểm trên TradingView riêng; differential này so hai nhánh xử lý Báo cáo/Nghiên cứu, không chứng minh cách trình bày của từng trang.

## Kiểm tra harness trước khi có NEW3

Smoke NEW2.2.1 so với chính nó: 532 metric × 2.605 bar × 2 view = 2.771.720 phép so, 0 khác biệt, exit code 0. Đây chỉ xác minh harness hoạt động; chưa phải kết quả NEW3.


## Fixture helper NEW3

Mặc định, sau differential harness trích nguyên thân bảy helper `f_quantile7`, `f_rate3`, `f_extreme_means`, `f_shape` từ candidate và chạy 72 kiểm tra độc lập bằng PineTS. Các giá trị kỳ vọng được khai báo trực tiếp, không tính lại bằng một bản sao thuật toán Pine. Có thể chạy riêng:

```sh
node tests/runtime/differential_300.cjs --helpers-only src/VN_YieldCurveLab_NEW_3_0.pine
```

Kết quả: `.results/300/helper-fixtures.json`; exit code khác 0 khi bất kỳ case nào sai.

- Q25/50/75 theo type7: mảng rỗng, n=1/n=2, dữ liệu chẵn/lẻ, âm, ties, chưa sắp xếp; p=0/1 và p ngoài [0,1].
- Tỷ lệ ba vùng với biên dương 5bp: đúng −5 thuộc vùng giảm, đúng +5 thuộc vùng tăng, bên trong là khoảng mở; ví dụ [-6,−5,0,5,6] → [40,20,40]%. Có case mảng rỗng và singleton.
- Loại cực trị là **hai phép riêng**: [-100,−4,0,4,100] → mean bỏ min =25, mean bỏ max =−25; kiểm n<2, ties, giá trị bất đối xứng và cực trị trùng.
- Shape: âm/0/dương/NA; slope=0 phải PHẲNG. Kiểm hai đầu input sau quantile/extreme để phát hiện sửa mảng gốc.

Các helper công chúng được thử thêm với dữ liệu thiếu, không kỳ hạn qua biên, một/hai hướng, chênh0/âm/dương.

Các mảng outcome vận hành chỉ chứa quan sát hợp lệ; fixture không khẳng định cách helper xử lý NA nằm bên trong một mảng hoặc threshold không dương.

## Kết quả NEW3 cuối

Candidate `VN_YieldCurveLab_NEW_3_0.pine`,59.009 bytes, SHA256 `da372f285d63001be4997f45d269a710b2f0cb2bd71a6dfb18d45f635d1aa77d`, so với NEW2.2.1 SHA256 `c78708d71884c60cc0571405f6cb409f00a8262eee228decf8774a59272f981d`:

- 532 metric×2.605 bar×2 view = **2.771.720 phép so**,0 khác biệt,exit0; kiểm đủ chiều dài trace và NA.
- Phủ S0/S1/S2/S3/S4/S5/S6 lần lượt68/225/582/565/171/214/780 bar ở cả hai phiên bản.
- **72 fixture helper độc lập** PASS, gồm63 kiểm thống kê +9 kiểm câu công chúng: nguồn thiếu không0/6, cả6 dưới biên, một/hai hướng, gap0 chính xác và hai dấu chênh lệch.
- Adapter phải thay đúng một input chế độ, hỗ trợ cả nhãn cũ “Chế độ bằng chứng” và mới “Chế độ xem”; cuối trace Research buộc có3 Episode/63 Outcome, Report0/0. Không cho phép nhầm hai view mà vẫn báo PASS.
- Source không đổi trong lúc chạy; self-check cuối cả hai bản hoàn thành. Không sửa Pine hoặc cắt input để đạt kết quả.
- Kết quả được đưa vào `docs/new_3_0/REGRESSION_RESULT.json`. Trong lượt chạy cuối file scratch ghi `.results300`; sau đó đường dẫn mặc định của harness đổi sang `.results/300` để giữ nguyên `.gitignore` và manifest2.2.1. Chỉ đường dẫn output đổi, logic thử giữ nguyên.
