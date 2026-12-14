# Release Manifest — FINAL 5.0 R7

Canonical `src/VN_YieldCurveLab_NEW_5_0.pine`, 143.257 bytes, SHA256 `0ec9482e75538c651608304b7ba505ce94635e61caf5ee1d37dfca62f3f4eec3`, build `FINAL5-20261214-07`, `YCL5 R7`, 117 native checks + 35 fixture chuyển offline, `calc_bars_count=0`.

Baseline 4.0 R7 tại commit `fe0edc9254052dbd8c2b87ee5ff036b3bf28f7fd`, SHA256 `e79f37d0b82a478f42a2bda081928116c10031123def04e4763c793acd0f4cc1`. Nhánh `codex/ycl-new-5-0`; không merge main hoặc publish chỉ báo.

Công khai: Pine, metadata release, docs/new_5_0 (phương pháp/cách đọc/nghiệm thu/hai phản biện/oracle/kết quả regression/hash), tests/runtime (differential_500.cjs, fixtures_500.cjs, oracle_500.py, legacy_selftests_500.pine, README_500.md). PineTS 0.13.1 dùng lockfile hiện có, không commit node_modules.

Không công khai: CSV feed, ảnh/log tài khoản TradingView, dump runtime, scratch build và ZIP local. ZIP patch chỉ gồm thay đổi từ baseline fe0edc9; ZIP validation riêng giữ ảnh/biên bản local.

Full-history Basic có các lượt PASS ở ba mode, ba analog và 12 ca độ bền; có timeout/retry. Không bảo đảm mọi lượt mở trang đều thành công, không tuyên bố dư tài nguyên. Chi tiết chính xác cấu hình/coverage trong VALIDATION.md; không suy toàn bộ chỉ báo thành walk-forward.
