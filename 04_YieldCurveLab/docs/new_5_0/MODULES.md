# Modules NEW5.0

## Bàn giao tích hợp

`relative_defs.pine`, `robust_defs.pine` đặt sau definitions V4. `hooks.pine` là hướng dẫn vị trí; không nối nguyên xi vì có phần input/global/hook riêng. `render.pine` đặt trong last-bar render hiện có. Không thay v 4 a_distance/v 4 a_select; không đổi QA/classifier/state/Episode.

`v5r_select(archive,zArchive,targetIndex,onePerYear,mode)` mode 0 tuyệt đối, mode 1 tương đối, mode 2 chỉ động lực. Mode 0/2 không đọc zArchive; có thể truyền na. Default tuyệt đối không giới hạn năm tiếp tục dùng v 4 a_select 4.0 để giữ hồi quy. Checkbox năm dùng chung 3 kiểu. Input ngày của 4.0 dùng chung; prefix đích giới hạn selector và outcome.

## Tương đồng

Tuyệt đối giữ cả scale/cổng 4.0. Tương đối: từng feature Level, short 1/2, slope 10−2, signed belly, gap 5−3 được chuẩn hóa bằng trung bình/sigma population của chính chuỗi tại 252 bar TRƯỚC từng mốc. Yêu cầu đủ 252 bar tồn tại và≥227 giá trị hợp lệ; NA chiếm slot, không mở cửa sổ để kiếm đủ 252 giá trị. Dùng native math.sum tổng/số lượng/tổng bình phương, variance âm do float clipped 0; sigma 0→NA. Đây là **rolling z-score, không percentile/rank**; không suy luận phân phối chuẩn. Z được tính mỗi bar khi page tương đối active, sau QA commit; nguồn na khi không commit hoặc cohort fail. Lưu Z từng mốc, tuyệt đối không chuẩn hóa lại lịch sử bằng phân phối tại đích.

RMS ba z hình dạng; RMS hai z môi trường; động lực độc lập là RMS sáu chênhΔ 20/5 bp. Tổng RMS3; từng phần≤3,tổng≤2,cùng dấu slope như 4.0. Chỉ động lực bỏ toàn bộ cổng hình/mức/dấu slope: RMS6 Δ 20/5 bp≤2. Cổng/scale khóa trước outcome.

Tối đa 5 mốc, chọn greedy khoảng cách nhỏ nhất (EPS hòa chọn sớm hơn); mỗi mốc cách mọi mốc đã chọn>20 slot; nếu checkbox bật thì tối đa 1 mốc mỗi năm lịch Việt Nam. Không ép đủ. Mốc i phải i+20<targetIndex để outcome 20 đã đóng TRƯỚC đích. Selector không đọc outcome; render mới đọc outcome qua archive prefix. Target NA không lùi tìm target đẹp hơn. Hạng khoảng cách không phải độ tin cậy; sự tách cửa sổ không chứng minh độc lập kinh tế.

## Độ bền hướng

Chỉ áp dụng tại ngày cuối nguồn đóng. Đây là kiểm độ nhạy **hướng biến động lợi suất rộng**, không kiểm trọn bộ classifier 4.0 và không cho xác suất. Mỗi kỳ hạn lấy endpointΔh(bp), đủ endpoint và≥80% trong h+1 slot. Full 6 hoặc bỏ 1 còn 5 phải đủ toàn bộ kỳ hạn giữ lại; thiếu→THIẾU, không rút mẫu số để biến thiếu thành đồng thuận. Rộng khi≥ceil(2 n/3) cùng vượt biên và không có kỳ hạn ngược vượt biên. Cục bộ 1 kỳ hạn, cục bộ/trái chiều, chưa vượt biên phân biệt rõ; không gọi các trường hợp này Vững.

12 ca duy nhất:15/20/30P (biên bp chung noise 20, không tự scale theo horizon); bỏ lần lượt 1/2/3/5/7/10Y tại 20P; biên×.75 và×1.25 (×1 đã có trong baseline 20); bỏ một phiên mạnh nhất trong 20P. Phiên mạnh nhất được chọn theo tổng|Δ 1| trên sáu kỳ hạn, nếu hòa lấy sớm hơn; bỏ cùng ngày khỏi cả 6, không bỏ riêng ngày đẹp nhất từng tenor. Cần đủ tất cả cặp ngày liên tiếp trong 20P để bỏshock; không nối qua NA. Đây là phép loại contribution, không là một cửa sổ 19P mới.

Chỉ kết luận hướng rộng giữ qua 12/12 khi baseline có hướng rộng và toàn bộ 12 ca đủ, cùng hướng; nếu thiếu nêu thiếu; nếu đổi nêu nhạy giả định. Baseline cục bộ không chấm độ bền hướng rộng. 12 ca là các kịch bản liên quan nhau, không 12 quan sát độc lập và không xác suất.

## Lịch sử và giới hạn

Module tương đồng dùng archive 4.0 toàn lịch sử với ngày đích prefix. So sánh một ngày trước/từ 2023 bằng input ngày **chỉ đổi tương đồng**, không đưa report/robust/state hiện tại về quá khứ. Chưa có module thống kê riêng split 2023 trong hai snippet này; không được gọi kết quả tại một ngày là toàn bộ thống kê giai đoạn. Bổ sung split/transition bằng bộ 4.0 nếu UI đã có, giữ cùng định nghĩa và công bố mẫu từng kỳ. Feed TradingView có thể bị sửa hồi tố, không có kho vintage; causal prefix không bảo đảm dữ liệu vintage.

## Kiểm định

`python3 work/v500_modules/test_fixtures.py`:6 fixtures độc lập PASS: chuẩn hóa không đọc tương lai/current reference;≥227/252 vàsigma 0; spacing/year/not-force/strict outcome cutoff; rộng chống kỳ hạn đơn và ngược; ngưỡng và bỏ 10Y; bỏshock chung. Đây là kiểm định toán độc lập, **chưa chứng minh compile/runtime Pine**. Cần Pine compiler và active-page runtime với ledger thực bởi integrator. Chưa có benchmark riêng; chi phí native 5 features O(bars) khi relative active, selector 1 scan+≤5 scan pool last-only; robustness archive 31 slot,≤12×31×6 phép toán, không request mới.
