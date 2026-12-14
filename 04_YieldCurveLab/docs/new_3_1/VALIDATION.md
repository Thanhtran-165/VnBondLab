# Kiểm chứng NEW3.1 —14/12/2026

Source cuối72.810bytes, SHA256 `cbda0819c8c3e63f37cb0f16f6cd19d93bf555fbd41ebd0ac04eb3ab9151ecc3`. Copy ngược toàn bộ Pine Editor qua clipboard và đối chiếu đúng SHA trước compile. Comment BUILD NEW31-20261214-01; nhãn hiển thị revision20261214-02. Sau đó chỉ đổi input trang, không sửa source/công thức/threshold hoặc cắt lịch sử.

## Native TradingView Basic

Chrome có đăng nhập, chart chuẩn TVC:VN10Y1D; calc_bars_count=0. Viewport thực1512×635, pane thường, không maximize/resize/zoom. Thử20:11–20:29 UTC+7 ngày14/12/2026. Profiler đọc trực tiếp làfalse; không có timing NEW3.1 và không lấy thời gian chờ UI làm total script time.

Source cuối compile Pine v6 và **14/14 trang** chạy thành công: Báo cáo;6 Chi tiết;7 Nghiên cứu. Các bảng cuối đều vừa pane thường635px, nhìn đủ dòng. Báo cáo10hàng nội dung+1đệm legend. Native TEST105/105,GATE PASS,nguồn PASS.

- Ledger full4.540phiên đóng,từ03/07/2007 đến11/12/2026. Nghiên cứu×1,20P có153outcome,n S1…S6=16/35/30/30/35/7,khớpNEW3.0/2.2.1 cùng kỳ.
- Đợt nhận154/154/156,bỏ chồng321/315/302,chờ1/0/0,cửa sổ lỗi9/9/6 giữ nguyên. Lỗi này là outcome thiếu endpoint/coverage,không phải native test hỏng.
- Hai lượt Kỳ hạn & nhóm của candidate đầu8b071… gặp timeout trước review. Trên SHA cuối, trang đó PASS; một lượt Đối chứng và một lượt Kiểm toán cuối timeout rồi PASS khi thử lại nguyên full. Tổng4timeout trong phiên,2trên SHA cuối. Không đổi calc_bars_count hoặc model để đạt PASS. Kết quả chứng minh có lượt chạy thành công từng trang,**không bảo đảm mọi lượt Basic dưới hạn mức**.
- UI chỉ ghi “Your script exceeded your plan's time limit for making calculations. Upgrade to run heavier logic and more conditions in your indicators and strategies.” Không ghi số giây. Không đổi gói.

## KPI mới quan sát trực tiếp

| Kỳ hạn | Midrank252 | Midrank756 |
|---|---:|---:|
|1năm|94,4|98,1|
|2năm|77,9|92,6|
|3năm|93,6|97,9|
|5năm|65,7|88,6|
|7năm|59,8|86,6|
|10năm|49,8|83,3|

Đây là rank từng kỳ hạn,offset1/90%; không suy ngưỡng “neo cao” từ rank tổng. Phân rã Level20 cho tổng−2,2bp,đối chiếu trực tiếp−2,2bp,sai lệch hiển thị0,000000. Tập trung sáu tenor: max6,640bp,tổng14,580bp,top1=45,5%,dẫn10năm,tính trước làm tròn; không đặt ngưỡng cao/thấp.

Độ bền n trước/từ2023: S1=10/6,S2=31/3 (giao năm1),S3=24/6,S4=22/8,S5=24/11,S6=7/0. ChỉS5 có cảhai n≥10,hướng median Đi ngang→Tăng theo biên5bp,Δmedian+4,9bp. Các trạng thái khác ghi “Thiếu mẫu”,không diễn giải median đổi dấu. n≥10 chỉ là quy ước hiển thị,không chứng minh ý nghĩa thống kê.

Hiện tại S1:1phiên chưa xác nhận; ngưỡng ba cấu hình không cùng nhãn. Báo cáo ghi “20 phiên: chỉ10 năm giảm≥5bp”,dòng dưới “Chưa rõ hướng chung · giảm1/6”; không có nghĩa các kỳ hạn khác không giảm. 5phiên cả6đổi dưới2bp. Đối chứng nhãn hiện tại được chặn đúng.

## Bằng chứng local

Thư mục `outputs/tradingview-new-3-1`,không commit GitHub:

- 01:Báo cáo cuối;02:Tổng quan;03:Kỳ hạn & nhóm cuốiPASS;04:Dữ liệu & nhãn;05:Rank sáu kỳ hạn;06:Đóng góp/tập trung;07:Tầng bằng chứng.
- 08:Phân bố;09:Tỷ lệ;10:Độ nhạy;11:Trước/từ2023;12:Độ bền,mốc01/01/2023;13:Đối chứng cuốiPASS;14:Kiểm toán cuốiPASS.
- 15:Phục hồi chart/Autosave;16:Timeout candidate đầu Kỳ hạn;17:Timeout cuối Đối chứng;18:Timeout cuối Kiểm toán.

Tab thử đóng trước khi khôi phục Autosave false→true như đầu phiên. Reload chart gốc từ cloud: All changes saved,chỉVN YCL2.1,khôngNEW3.1;Watchlist như ban đầu. Không Save layout,publish,lưu đè script gốc hoặc đổi gói. Screenshot/UI tài khoản chỉ nằm trong gói local.

## Local

Differential đúng SHA cuối:532metric×2.605bar×2view=2.771.720phép so,0khác biệt,tolerance1e−8 vàNAkhớp.72fixture cũ+163fixture3.1 PASS,exit0,source unchanged. Guard xác nhận Báo cáo0Outcome/0Episode,Research63/3; không thể nhầm mode mà vẫn báoPASS. Chi tiết tại `tests/runtime/README_310.md` và REGRESSION_RESULT.json.

Byte-match toàn bộ adapter/core engine từ SOURCE ADAPTER tới phần bảng soNEW3.0. NEW2.2unittest9/9,semantic8/8,v3.4contract19/19,release15/15PASS. Manifest v3.4/NEW2.2/2.2.1/3.0 đềuPASS,không sửa tracked file cũ. Fixture PineTS dùng dữ liệu giả,không chứng minh dữ liệuTVC hoặc tính đại diện thống kê.
