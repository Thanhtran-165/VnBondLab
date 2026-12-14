"""Hồi quy công thức Pine được chuyển dịch trực tiếp và hợp đồng NEW 2.2.
Chạy: python3 -m unittest discover -s 04_YieldCurveLab/tests -p test_new_2_2.py -v
Không thay thế Pine Compiler/Replay/Profiler của TradingView.
"""
import hashlib
import math
from pathlib import Path
import random
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
OLD = (ROOT / 'src/VN_YieldCurveLab_NEW_2_1.pine').read_text()
NEW = (ROOT / 'src/VN_YieldCurveLab_NEW_2_2.pine').read_text()


def function(source, name):
    return re.search(r'^' + name + r'\([^\n]+=>\n((?:    [^\n]*\n|\n)+)', source, re.M).group(1).rstrip()


def translate(source, name, arguments, namespace):
    """Chỉ chuyển tập con Pine đơn giản dùng trong các hàm delta/coverage."""
    lines = function(source, name).splitlines()
    result = ['def ' + name + '(' + arguments + '):']
    for index, line in enumerate(lines):
        line = re.sub(r'\b(?:float|int|bool) (\w+)', r'\1', line).replace(':=', '=')
        line = line.replace('array.size(', 'len(').replace('array.get(', 'get(')
        line = line.replace('na(', 'missing(')
        line = re.sub(r'\bna\b', 'None', line)
        if line.strip().startswith('for j = '):
            left, right = line.strip()[8:].split(' to ')
            line = ' ' * (len(line) - len(line.lstrip())) + f'for j in range({left}, ({right})+1):'
        elif line.strip().startswith('if '):
            line += ':'
        elif index == len(lines) - 1:
            line = '    return ' + line.strip()
        result.append(line)
    exec('\n'.join(result), namespace)
    return namespace[name]


def missing(value):
    return value is None or (isinstance(value, float) and math.isnan(value))


def tail(xs, back):
    return xs[-1-back] if 0 <= back < len(xs) else None


NS = {'get': lambda xs, i: xs[i], 'missing': missing, 'f_tail': tail, 'CHANGE_COVERAGE': .8}
COUNT = translate(OLD, 'f_valid_count', 'xs,length,offset', NS)
DELTA = translate(OLD, 'f_delta', 'xs,horizon', NS)
OPT = translate(NEW, 'f_delta_covered', 'xs,horizon,valid', NS)


class Regression(unittest.TestCase):
    def test_baseline_and_sources(self):
        self.assertEqual(hashlib.sha256((ROOT/'src/VN_YieldCurveLab_NEW_2_1.pine').read_bytes()).hexdigest(), '0c64624faa624699d5ce6d8f4af1e1a1712e777e25265e55c45aa10e4b8b8bfe')
        self.assertEqual(re.findall(r'request.security\([^\n]+', OLD), re.findall(r'request.security\([^\n]+', NEW))
        for name in ['f_rank','f_delta','f_bp_difference','f_belly','f_pressure','f_pressure_ref','f_threshold','f_closed','stability','environment','breadthClass','nextRun','canEnter','historicalDelta','peerSummary','peerLine']:
            self.assertEqual(function(OLD,name), function(NEW,name), name)

    def test_cohort_and_quarantine_unchanged(self):
        start = '    // Whole-cohort acceptance;'
        end = '    for j = 0 to 5\n        Ledger leg = array.get(bond,j)\n        float value = bondOK ?'
        self.assertEqual(OLD[OLD.index(start):OLD.index(end)], NEW[NEW.index(start):NEW.index(end)])

    def test_shared_coverage_random_missing_endpoints_and_warmup(self):
        rng = random.Random(20261214)
        cases = 0
        for length in range(0, 95):
            for trial in range(12):
                mask = [rng.random() >= .15 for _ in range(length)]
                ledgers = [[rng.uniform(0,10) if valid else None for valid in mask] for _ in range(6)]
                ledgers += [[None if not mask[j] else (ledgers[2*k][j]+ledgers[2*k+1][j])/2 for j in range(length)] for k in range(3)]
                for horizon in [1,5,20,60]:
                    count = COUNT(ledgers[0],horizon+1,0)
                    for xs in ledgers:
                        baseline = DELTA(xs,horizon)
                        optimized = OPT(xs,horizon,count)
                        self.assertEqual(baseline,optimized)
                        cases += 1
        self.assertEqual(cases,41040)

    def test_coverage_threshold_boundary_and_missing_not_compressed(self):
        for horizon in [1,5,20,60]:
            span = horizon+1
            needed = math.ceil(.8*span)
            for valid in range(span+1):
                xs = [1.0]+[None]*(span-2)+[1.1]
                if valid < 2:
                    xs[-1] = None
                    if valid == 0: xs[0] = None
                else:
                    for j in range(valid-2): xs[j+1] = 1.05
                value = OPT(xs,horizon,COUNT(xs,span,0))
                self.assertEqual(value is not None, valid >= needed and valid >= 2)

    def test_episode_history_algorithm_preserved(self):
        start = '// Sequential episode outcomes'
        end = '// Source lines hold'
        old = OLD[OLD.index(start):OLD.index(end)].rstrip()
        new = NEW[NEW.index(start):NEW.index('// Chỉ vẽ ô cohort')].rstrip()
        new = new.replace('if barstate.isfirst and evidenceView == "Nghiên cứu"','if barstate.isfirst').replace('if commit and evidenceView == "Nghiên cứu"','if commit')
        self.assertEqual(old,new)
        self.assertIn('index-lastEntry > 20', function(NEW,'canEnter'))

    def test_episode_fixture_overlap_maturity_and_missing(self):
        # Sáu khối luân phiên nhãn; ngày 3 của khối kề nhau bị loại vì cách ≤20P.
        levels = [1.0 + i*.01 if not 31 <= i <= 35 else None for i in range(75)]
        entries, skipped, outcomes, invalid = [], [], {5: [],10: [],20: []}, 0
        active = None
        for index in range(75):
            if active is not None:
                elapsed = index-active
                if elapsed in outcomes:
                    change = DELTA(levels[:index+1],elapsed)
                    if change is None: invalid += 1
                    else: outcomes[elapsed].append(change)
                if elapsed >= 20: active = None
            run = index % 12 + 1
            if run == 3:
                if not entries or index-entries[-1] > 20:
                    entries.append(index)
                    active = index
                else: skipped.append(index)
        self.assertEqual(entries,[2,26,50,74])
        self.assertEqual(skipped,[14,38,62])
        self.assertEqual(invalid,3)
        for horizon, values in outcomes.items():
            self.assertEqual(len(values),2)
            for value in values: self.assertAlmostEqual(value,horizon)

    def test_native_count_and_plot_gaps(self):
        count = len(re.findall(r'^    testCount \+= check\(',NEW,re.M))
        self.assertEqual(count,64)
        self.assertIn('const int EXPECTED_TESTS = 64',NEW)
        self.assertNotIn('testCount := 58',NEW)
        self.assertEqual(NEW.count('style=plot.style_linebr'),6)
        self.assertIn('bool plotReady = barstate.isconfirmed and bondOK',NEW)
        self.assertNotIn('max_bars_back',NEW)

    def test_gate_confirmation_and_research_contract(self):
        self.assertIn('not core ? "STOP" : daily ? "PASS" : "PARTIAL: THIẾU Δ1P"',NEW)
        self.assertIn('state > 0 and run >= 3',NEW)
        self.assertIn('bool comparable = qa == "PASS" and currentConfirmed(st,run)',NEW)
        self.assertEqual(NEW.count('comparable ? peerLine('),3)
        self.assertIn('if array.get(runs,k) == 3\n                    confirmedDay := day',NEW)
        self.assertNotIn('CHƯA PHẢI LỢI SUẤT GIẢM RỘNG',NEW)
        report = NEW[NEW.index('if barstate.islast and evidenceView == "Báo cáo"'):NEW.index('bondWindowSummary(')]
        self.assertNotIn('currentQA()',report)

    def test_scan_budget(self):
        self.assertEqual(sum(h+1 for h in [1,5,20,60]),90)
        commit = NEW[NEW.index('if commit\n'):NEW.index('// Sequential episode outcomes')]
        self.assertEqual(commit.count('f_valid_count('),4)
        self.assertEqual(commit.count('f_delta_covered('),6)

if __name__ == '__main__':
    unittest.main(verbosity=2)
