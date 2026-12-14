# Hồi quy NEW 2.2 → NEW 2.2.1

Node.js và npm; thư mục này không chứa dữ liệu thị trường/tài khoản.

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm test
```

PineTS 0.13.1 được khóa bằng package-lock. Harness đọc hai source, thay sáu adapter request.security bằng fixture trong bộ nhớ, append các probe và so từng bar. Source trên đĩa giữ nguyên. Fetch mạng bị chặn trong quá trình test; cài dependency ban đầu cần npm registry.

531 metric×2605 bar×2 view = 2.766.510 phép so (tol 1e−8, NA phải khớp). Fixture có hơn ba vòng buffer840, đủ S0…S6, holes, lệch ngày, shock và boundary2023. Theo dõi 63 Outcome slots: n/sum/tail của changes, n/sum early/late. Thêm score, old refs/decomp, signed belly và đoạn dốc. Δ1/60 đã hoãn chỉ ảnh cuối được instrument thành giá trị hàm ở mỗi bar để kiểm tra ngữ nghĩa thay vì cache.

Kết quả ở `.results/results.json`; exit1 khi có khác biệt hoặc lỗi. `YCL_WRITE_TRACES=1 npm test` lưu toàn bộ trace để điều tra; `.results/` và node_modules được gitignore. `YCL_TEST_OUTPUT=/đường/dẫn` đổi chỗ lưu kết quả.

Không dùng timing PineTS làm benchmark Pine TradingView. Fixture không kiểm tra được vendor, live bar rollback hoặc toàn bộ hành vi Bar Replay.
