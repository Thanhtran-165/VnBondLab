# Release Manifest — FINAL4.0 R7

Canonical: `src/VN_YieldCurveLab_NEW_4_0.pine`,120.922 bytes, SHA256 `e79f37d0b82a478f42a2bda081928116c10031123def04e4763c793acd0f4cc1`, build `FINAL4-20261214-07`, `YCL4 R7`,131 checks, toàn lịch sử (`calc_bars_count=0`).

Baseline: NEW3.1 commit 11 ff 8 ad, SHA `cbda0819c8c3e63f37cb0f16f6cd19d93bf555fbd41ebd0ac04eb3ab9151ecc3`. Nhánh bàn giao `codex/ycl-new-4-0`; main không đổi.

Artifacts công khai:

- Pine canonical và các baseline giữ nguyên.
- `docs/new_4_0/UPGRADE.md`, `METHODS.md`, `VALIDATION.md`, `COMPARISON_PRECISION.md`, `REGRESSION_RESULT.json`, `SHA256SUMS_NEW_4_0.txt`.
- `tests/runtime/differential_400.cjs`, `README_400.md`; dependency PineTS 0.13.1 đã khóa trong package-lock hiện có.
- README, CHANGELOG, VERSION và manifest hash của package.

Không công khai: CSV feed thật, ảnh/UI/log tài khoản TradingView, dump runtime, node_modules, scratch build hoặc các ZIP local. Chúng không được stage/commit.

ZIP patch local được tạo từ baseline 11 ff 8 ad; ZIP TradingView validation local giữ bằng chứng và có thể chứa thông tin tài khoản. Hướng dẫn và SHA outputs đi kèm. Không merge/publish chỉ báo qua bước bàn giao này.
