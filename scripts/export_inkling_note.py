#!/usr/bin/env python3
"""Write the numbers of the NVFP4-lane note from the result files of the Inkling 2 Small study.

  python3 scripts/export_inkling_note.py /path/to/inkling2-core-study

Outputs:
  src/app/model-on-chip/studies/inkling-2-small-inner-loop-silicon/data.ts   every number the page shows
  docs/studies/inkling-note-factsheet.md              one row per number: value, condition,
                                                      evidence class, where it comes from

Nothing is modelled here. A row is either read from a result file of the study, or it is plain
arithmetic on such rows, and then the formula is in the row. The evidence classes:

  laid out    report of the place-and-route tools on the routed design
  simulated   RTL or gate-level simulation
  counted     arithmetic on the headers of the published checkpoint
  spec        the definition of the block (rtl/nvfp4/SPEC.md); the script checks the text is there
  arithmetic  computed in this script from other rows
  assumed     an input the study chose, with its public basis
  modelled    output of the study's system simulator; shown only to say what is withdrawn
"""

from __future__ import annotations

import json
import math
import re
import subprocess
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
OUT_TS = SITE / "src/app/model-on-chip/studies/inkling-2-small-inner-loop-silicon/data.ts"
OUT_MD = SITE / "docs/studies/inkling-note-factsheet.md"

FACTS: list[dict] = []


def fact(key, value, unit, claim, condition, klass, source):
    assert key not in {f["key"] for f in FACTS}, key
    FACTS.append(dict(key=key, value=str(value), unit=unit, claim=claim, condition=condition,
                      klass=klass, source=source))
    return value


def n0(x):
    return f"{round(x):,}"


def nf(x, d):
    return f"{x:,.{d}f}"


def pct(x, d=0):
    return f"{100 * x:.{d}f}"


def main() -> int:
    study = Path(sys.argv[1]).resolve()
    R = study / "results"
    sil = json.loads((R / "silicon.json").read_text())
    S = sil["silicon"]
    V = sil["verification"]
    ink = json.loads((R / "inkling.json").read_text())
    W = json.loads((R / "phase0_workload.json").read_text())
    scaled = json.loads((R / "silicon_scaled.json").read_text())
    cal = json.loads((R / "calibration_llama.json").read_text())
    spec = (study / "rtl/nvfp4/SPEC.md").read_text()
    report = (study / "rtl/nvfp4/REPORT.md").read_text()
    # The commit the note cites: given on the command line (the commit on the public branch that holds
    # these results), or else the last commit of the checkout that changed a result or the block.
    if "--commit" in sys.argv:
        commit = sys.argv[sys.argv.index("--commit") + 1]
    else:
        commit = subprocess.run(["git", "-C", str(study), "log", "-1", "--format=%h", "--", "results", "rtl/nvfp4"],
                                capture_output=True, text=True).stdout.strip()

    run = S["runs"]["rel:1800"]
    H = S["headline"]["reloadable"]
    wl = run["workloads"]["w13_row0"]
    LAID = "results/silicon.json silicon.runs['rel:1800']"
    COND = "ASAP7 RVT, typical corner, 0.70 V, 25 C, 1,800 ps clock, after routing"

    # ---- the routed block
    assert S["library"].startswith("asap7sc7p5t RVT") and "0.70 V, 25 C" in S["library"]
    assert run["timing_closed"] and run["route_drc_violations"] == 0
    assert run["post_route_netlist_bit_exact"] is True
    period = run["clock_period_constraint_ps"]
    lib = re.search(r"TT corner \(([\d.]+) V, (\d+) C\)", S["library"])
    fact("volt", lib.group(1), "V", "supply voltage of the library corner", "typical corner", "laid out", "results/silicon.json silicon.library")
    fact("temp", lib.group(2), "°C", "temperature of the library corner", "typical corner", "laid out", "results/silicon.json silicon.library")
    con = S["constraints"]
    assert "0.2 * $clk_period" in con["sdc"]
    fact("ioPct", "20", "%", "input and output delay as a share of the clock period", "SDC of every design", "laid out", "results/silicon.json silicon.constraints.sdc")
    assert "uncertainty" not in con["sdc"] and "derate" not in con["sdc"]
    fact("clockMargin", "none", "", "clock uncertainty or derating in the constraint", "the SDC sets the clock and the port delays only", "laid out", "results/silicon.json silicon.constraints.sdc")
    fact("utilTarget", n0(con["core_utilization_percent"]), "%", "target core utilization", "floorplan", "laid out", "results/silicon.json silicon.constraints.core_utilization_percent")
    fact("clockPs", n0(period), "ps", "clock period the block closes timing at", COND, "laid out", LAID + ".clock_period_constraint_ps")
    fact("clockMhz", nf(H["clock_mhz"], 0), "MHz", "the same as a frequency", "1e6 / period in ps", "arithmetic", "silicon.headline.reloadable.clock_mhz")
    fact("setupSlack", nf(run["setup_wns_ps"], 1), "ps", "worst setup slack", COND, "laid out", LAID + ".setup_wns_ps")
    fact("holdSlack", nf(run["hold_wns_ps"], 1), "ps", "worst hold slack", COND, "laid out", LAID + ".hold_wns_ps")
    p16 = S["fmax"]["rel"]["points"][0]
    assert p16["constraint_ps"] == 1600.0 and not p16["closed"]
    fact("failPs", n0(p16["constraint_ps"]), "ps", "tighter clock that was tried", "same flow and constraints", "laid out", "silicon.fmax.rel.points[0].constraint_ps")
    fact("failSlack", nf(-p16["setup_wns_ps"], 1), "ps", "setup violation at that clock", "after routing", "laid out", "silicon.fmax.rel.points[0].setup_wns_ps")
    fact("failArea", nf(p16["cell_area_um2"], 1), "µm²", "cell area of that run", "after routing", "laid out", "silicon.fmax.rel.points[0].cell_area_um2")
    fact("failAreaExtra", n0(p16["cell_area_um2"] - run["cell_area_um2"]), "µm²", "cell area the tools added at the tighter clock", "failArea - cellArea", "arithmetic", "same")
    fact("cellArea", nf(run["cell_area_um2"], 1), "µm²", "standard-cell area without fill and tap cells", COND, "laid out", LAID + ".cell_area_um2")
    fact("cells", n0(run["cells"]), "cells", "standard cells without fill and tap cells", COND, "laid out", LAID + ".cells")
    fact("flops", n0(run["sequential_cells"]), "flip-flops", "sequential cells", COND, "laid out", LAID + ".sequential_cells")
    fact("synthArea", nf(run["synth_cell_area_um2"], 1), "µm²", "cell area after synthesis, before placement", "Yosys and ABC, flattened", "laid out", LAID + ".synth_cell_area_um2")
    fact("coreArea", nf(run["core_area_um2"], 1), "µm²", "core area of the floorplan", "50% target utilization, square core", "laid out", LAID + ".core_area_um2")
    fact("dieSide", nf(math.sqrt(run["die_area_um2"]), 1), "µm", "side of the square die outline", "sqrt(die_area_um2)", "arithmetic", LAID + ".die_area_um2")
    fact("utilPct", pct(run["cell_area_um2"] / run["core_area_um2"]), "%", "cell area over core area", "cellArea / coreArea; the flow's own figure also counts the tap cells", "arithmetic", LAID)
    a = run["area_by_class_um2"]
    clock_tree = a["clock_buffer"] + a["clock_inverter"]
    classes = {"areaComb": ("multi_input_combinational_cell", "combinational cells"),
               "areaFlops": ("sequential_cell", "flip-flops"),
               "areaInv": ("inverter", "inverters"),
               "areaRepair": ("timing_repair_buffer", "buffers added for timing repair")}
    total = run["cell_area_um2"]
    assert abs(sum(a[k] for k, _ in classes.values()) + clock_tree - total) < 0.01
    for key, (k, label) in classes.items():
        fact(key, nf(a[k], 1), "µm²", "area of " + label, COND, "laid out", LAID + f".area_by_class_um2.{k}")
        fact(key + "Pct", pct(a[k] / total), "%", "share of cell area, " + label, "over cellArea", "arithmetic", "same")
    fact("areaClock", nf(clock_tree, 1), "µm²", "area of the clock tree (buffers and inverters)", COND, "laid out", LAID + ".area_by_class_um2.clock_buffer + clock_inverter")
    fact("areaClockPct", pct(clock_tree / total), "%", "share of cell area, clock tree", "over cellArea", "arithmetic", "same")
    fact("repairBuffers", n0(run["count_by_class"]["timing_repair_buffer"]), "cells", "buffers added for timing repair", COND, "laid out", LAID + ".count_by_class.timing_repair_buffer")
    fact("tapCells", n0(run["count_by_class"]["tap_cell"]), "cells", "tap cells (not in the cell count)", COND, "laid out", LAID + ".count_by_class.tap_cell")
    fact("areaLane", nf(H["area_per_mac_lane_um2"], 1), "µm²", "cell area per multiply-accumulate lane", "cellArea / 16", "arithmetic", "silicon.headline.reloadable.area_per_mac_lane_um2")

    # ---- power
    PW = "OpenSTA report_power, routed netlist, SPEF parasitics, VCD of a zero-delay gate-level simulation; real weight row (w13 row 0, layer 0, expert 0) against 8 token rows, a block on every clock"
    pw = wl["power_w"]
    assert wl["post_route_netlist_bit_exact"] is True
    fact("powerDyn", nf(1e3 * pw["dynamic"], 3), "mW", "dynamic power", PW, "simulated", LAID + ".workloads.w13_row0.power_w.dynamic")
    fact("powerInternal", nf(1e3 * pw["internal"], 3), "mW", "internal (cell) power", PW, "simulated", "same .internal")
    fact("powerSwitching", nf(1e3 * pw["switching"], 3), "mW", "switching (net) power", PW, "simulated", "same .switching")
    fact("powerLeak", nf(1e6 * pw["leakage"], 2), "µW", "leakage power", "library, typical corner", "simulated", "same .leakage")
    g = wl["power_by_group_w"]
    fact("powerComb", nf(1e3 * g["combinational"], 3), "mW", "power in combinational cells", PW, "simulated", LAID + ".workloads.w13_row0.power_by_group_w.combinational")
    fact("powerSeq", nf(1e3 * g["sequential"], 3), "mW", "power in flip-flops", PW, "simulated", "same .sequential")
    fact("powerClock", nf(1e3 * g["clock"], 3), "mW", "power in the clock tree", PW, "simulated", "same .clock")
    fact("energyBlock", nf(wl["energy_per_block_pj"], 2), "pJ", "energy per 16-value block", "total power x clock period, a block on every clock", "arithmetic", LAID + ".workloads.w13_row0.energy_per_block_pj")
    fact("energyMacFj", nf(1e3 * wl["energy_per_mac_pj"], 0), "fJ", "energy per multiply-accumulate", "energyBlock / 16", "arithmetic", "same .energy_per_mac_pj")
    assert "x 8 tokens" in wl["description"]
    fact("powerTokens", "8", "token rows", "token rows in the power workload", "", "simulated", LAID + ".workloads.w13_row0.description")
    ig = run["workloads"]["idle"]["power_by_group_w"]
    fact("idleSeq", nf(1e3 * ig["sequential"], 3), "mW", "idle power in flip-flops", "in_valid low", "simulated", LAID + ".workloads.idle.power_by_group_w.sequential")
    fact("idleClock", nf(1e3 * ig["clock"], 3), "mW", "idle power in the clock tree", "in_valid low", "simulated", LAID + ".workloads.idle.power_by_group_w.clock")
    rows5 = [run["workloads"][k]["energy_per_block_pj"] for k in ("w13_row0", "w13_row1", "w13_row577", "w13_row1154", "w13_row2305")]
    fact("energyRowsLow", nf(min(rows5), 2), "pJ", "lowest energy per block over five weight rows of the first projection", PW, "simulated", LAID + ".workloads.w13_row*")
    fact("energyRowsHigh", nf(max(rows5), 2), "pJ", "highest of the five", PW, "simulated", "same")
    fact("energyW2", nf(run["workloads"]["w2_row0"]["energy_per_block_pj"], 2), "pJ", "energy per block on a row of the second projection", "w2 row 0, 144 blocks", "simulated", LAID + ".workloads.w2_row0")
    idle = run["workloads"]["idle"]["power_w"]
    fact("idlePower", nf(1e3 * idle["total"], 3), "mW", "power with in_valid low and the data pins at zero", "same flow; there is no clock gating in the block", "simulated", LAID + ".workloads.idle.power_w.total")
    fact("idlePct", pct(idle["total"] / pw["total"]), "%", "idle power over active power", "idlePower / total active power", "arithmetic", "same")
    fact("pinsAnnotated", n0(wl["vcd_pins_annotated"]), "pins", "pins that took their activity from the VCD", "", "simulated", LAID + ".workloads.w13_row0.vcd_pins_annotated")
    fact("pinsNot", n0(wl["pins_unannotated"]), "pins", "pins that did not", "", "simulated", "same .pins_unannotated")

    # ---- the definition of the block
    def in_spec(pattern):
        assert re.search(pattern, spec), pattern
        return "rtl/nvfp4/SPEC.md"

    stage = {"s0": 146, "s1": 30, "s2": 28, "s3": 31, "s4": 38}
    assert sum(stage.values()) == run["sequential_cells"]
    in_spec(r"\| S0 .*\| 146 / 92 \|")
    for k, v in stage.items():
        in_spec(rf"\| {k.upper()} \|.*\| {v}( / 92)? \|")
        fact(k + "Flops", str(v), "flip-flops", f"registers of stage {k.upper()}", "reloadable variant, one row", "laid out", "routed DEF of the rerun, by register name (scripts/layout_figure.py); equal to rtl/nvfp4/SPEC.md section 4")
    fact("blockValues", "16", "values", "values in one block", "", "spec", in_spec(r"`B = 16`"))
    fact("codeBits", "4", "bits", "width of a value code (E2M1)", "", "spec", in_spec(r"\| value code \(E2M1\) \| 4 \|"))
    fact("scaleBits", "8", "bits", "width of a block scale (E4M3)", "", "spec", in_spec(r"\| block scale \(E4M3, `float8_e4m3fn`\) \| 8 \|"))
    fact("codeWord", "64", "bits", "codes of one block", "16 x 4", "spec", in_spec(r"64-bit code word"))
    fact("magnitudes", "0, 0.5, 1, 1.5, 2, 3, 4 and 6", "", "the eight magnitudes of a value code", "", "spec", in_spec(r"0, 0\.5, 1, 1\.5, 2, 3, 4, 6"))
    fact("qMax", "12", "", "largest magnitude of a doubled value", "2 x 6", "spec", in_spec(r"\+-8, \+-12\}"))
    fact("sigBits", "24", "bits", "significand of binary32", "", "spec", in_spec(r"24-bit significand"))
    fact("mantBits", "4", "bits", "width of a scale mantissa with its leading one", "M in 0..15", "spec", in_spec(r"`M` in 0\.\.15"))
    fact("mmBits", "8", "bits", "width of the product of the two scale significands", "4 + 4", "spec", in_spec(r"`Mw \* Mx` \(8 bits\)"))
    fact("expSumBits", "5", "bits", "width of the sum of the two scale exponents", "two values of 1 to 15", "arithmetic", "rtl/nvfp4/SPEC.md section 2; register es_q in the routed netlist")
    fact("termExpBits", "8", "bits", "width of the exponent of the normalised block term", "the binary32 exponent field", "laid out", "register t_e in the routed netlist (scripts/layout_figure.py)")
    fact("inBits", "144", "bits", "data bits entering the block per clock", "64 + 64 + 8 + 8", "arithmetic", "rtl/nvfp4/SPEC.md section 3")
    fact("outBits", "32", "bits", "width of the result", "binary32", "spec", in_spec(r"out_data\[32R\]"))
    fact("rowBlocks", "288", "blocks", "blocks in a row of the first expert projection (4,608 inputs)", "", "spec", in_spec(r"288 for `w13`"))
    fact("hidden", n0(W["config"]["hidden_size"]), "values", "width of the hidden state", "", "counted", "results/phase0_workload.json config.hidden_size")
    fact("dBits", "13", "bits", "width of the exact block sum D", "", "spec", in_spec(r"signed adder tree to `D` \(13 bits\)"))
    fact("dMax", "2,304", "", "largest magnitude of D", "16 x 12 x 12", "spec", in_spec(r"\|D_b\| <= 2304"))
    fact("pBits", "19", "bits", "width of the exact block term", "2,304 x 15 x 15 < 2^19", "spec", in_spec(r"\(19 bits\)"))
    fact("addBits", "28", "bits", "width of the accumulator's adder", "", "spec", in_spec(r"28-bit add/subtract"))
    fact("latency", "5", "clocks", "clocks from the last block to the result", "", "spec", in_spec(r"5 clocks after the last block"))
    fact("termExpLow", "−20", "", "smallest exponent of a block term", "", "spec", in_spec(r"exponent lies in\s+\[-20, 8\]"))
    fact("termBoundExp", "27", "", "block terms are smaller than 2 to this power", "2,304 x 15 x 15 x 2^8 = 132,710,400 < 2^27", "arithmetic", "rtl/nvfp4/SPEC.md section 2")
    fact("termMax", "1.33e8", "", "largest magnitude of a block term", "", "spec", in_spec(r"1\.33e8"))
    # ---- checks
    vec = V["vectors"]
    assert vec["pass"] and vec["mismatches_total"] == 0
    fact("vectors", n0(vec["vectors_total"]), "rows", "dot products compared with the NumPy reference, no mismatch", "Verilator, RTL; a vector is one row streamed in and one binary32 compared", "simulated", "results/silicon.json verification.vectors.vectors_total")
    fact("vectorsRel", n0(vec["vectors_reloadable"]), "rows", "of which on the reloadable block", "", "simulated", "verification.vectors.vectors_reloadable")
    sec = vec["sections"]
    grp = lambda test: sum(x["vectors"] for x in sec if test(x))  # noqa: E731
    g_real0 = grp(lambda x: x["dut"] == "nvfp4_dot" and "(L0 E0)" in x["name"])
    g_real = grp(lambda x: x["dut"] == "nvfp4_dot" and x["name"].startswith("real "))
    g_rand = grp(lambda x: x["dut"] == "nvfp4_dot" and x["name"].startswith("random codes"))
    g_dir = grp(lambda x: x["dut"] == "nvfp4_dot" and x["name"].startswith("directed"))
    g_stress = grp(lambda x: x["dut"] == "nvfp4_dot" and x["name"].startswith("binary32 rounding stress"))
    g_x8 = grp(lambda x: x["dut"] == "nvfp4_dot_x8")
    g_fixed = grp(lambda x: "const" in x["dut"])
    assert g_real + g_rand + g_dir + g_stress == vec["vectors_reloadable"] - g_x8 and g_fixed == vec["vectors_fixed"]
    assert g_real + g_rand + g_dir + g_stress + g_x8 + g_fixed == vec["vectors_total"]
    VS = "results/silicon.json verification.vectors.sections"
    fact("vecReal0", n0(g_real0), "rows", "real weight rows of layer 0 expert 0 against its token rows", "both projections", "simulated", VS)
    fact("vecRealOther", n0(g_real - g_real0), "rows", "real weight rows sampled from six other experts", "layers 0, 13, 26 and 39; Gaussian, heavy-tailed, sparse and embedding-derived token rows", "simulated", VS)
    fact("vecRandom", n0(g_rand), "rows", "random codes and scale bytes, rows of 1 to 288 blocks", "all 256 scale bytes including NaN in part of them", "simulated", VS)
    fact("vecDirected", n0(g_dir), "rows", "directed cases", "NaN, zero, subnormal and maximum scales, cancellation, saturation, sign patterns, rounding orders", "simulated", VS)
    fact("vecStress", n0(g_stress), "rows", "rounding stress", "terms built to give ties, long cancellations and sticky-only alignments", "simulated", VS)
    fact("vecX8", n0(g_x8), "rows", "eight-row variant", "eight weight streams sharing one activation stream", "simulated", VS)
    fact("vecFixed", n0(g_fixed), "rows", "fixed-weight modules", "24 modules", "simulated", VS)
    cov = vec["adder_case_coverage_directed_and_stress"]
    covr = vec["adder_case_coverage_real_tensor_sample"]
    CS = "results/silicon.json verification.vectors.adder_case_coverage_*"
    fact("covInexact", n0(cov["inexact result"]), "additions", "additions with an inexact result in a sample of the directed and stress rows", "counted by an integer model of the adder", "simulated", CS)
    fact("covTies", n0(cov["tie, rounded down to even"] + cov["tie, rounded up to even"]), "additions", "ties, rounded to even either way", "same sample", "simulated", CS)
    fact("covExpCarry", n0(cov["rounding carried into the exponent"]), "additions", "roundings that carried into the exponent", "same sample", "simulated", CS)
    fact("covCancel", n0(cov["cancellation, left shift by 2 or more"]), "additions", "cancellations with a left shift of 2 or more", "same sample", "simulated", CS)
    assert not any(k.startswith(("inexact", "tie", "rounded")) for k in covr)
    fact("covRealAdds", n0(covr["effective addition"] + covr["effective subtraction"]), "additions", "additions in a sample of the real rows, none of them inexact", "counted by the same model", "simulated", CS)
    ic = V["icarus"]
    assert ic["reloadable_mismatches"] == 0 and ic["fixed_mismatches"] == 0
    fact("icarusRel", n0(ic["reloadable_real_vectors"]), "rows", "rows of the float block repeated in Icarus", "", "simulated", "verification.icarus")
    fact("icarusFixed", n0(ic["fixed_real_vectors"]), "rows", "rows of a fixed-weight module repeated in Icarus", "", "simulated", "verification.icarus")
    fact("icarusVectors", n0(ic["reloadable_real_vectors"] + ic["fixed_real_vectors"]), "rows", "rows repeated in a second simulator", "Icarus Verilog, RTL", "simulated", "verification.icarus")
    t = V["torch"]["sets"]["w13 (4608 x 4608) x 512 embedding-derived tokens"]
    assert t["engine_vs_torch_linear"]["bit_identical_fraction"] == 1.0
    fact("torchOutputs", n0(t["outputs"]), "outputs", "outputs of one real expert projection where the reference equals torch.nn.functional.linear bit for bit", "4,608 x 4,608 weights of layer 0 expert 0 against 512 token rows; CPU, float32", "simulated", "verification.torch.sets[w13 x 512 tokens]")
    fact("torchTokens", "512", "token rows", "token rows in that comparison", "", "simulated", "verification.torch.sets (name of the set)")
    assert re.search(r"partial sum\s+stayed below 2\^24 of that unit", report)
    fact("exactBound", "24", "", "exponent of the bound under which no addition rounds: partial sums stayed below 2^24 units", "the real expert and its token rows", "simulated", "rtl/nvfp4/REPORT.md section 6")
    assert re.search(r"plus 64-row samples of six others", report)
    assert re.search(r"64-row samples of layers 0, 13, 26\s+and 39", report)
    fact("sampleLayers", "0, 13, 26 and 39", "", "layers the other experts were sampled from", "", "counted", "rtl/nvfp4/REPORT.md section 5")
    fact("sampleRows", "64", "rows", "rows sampled from each of the other experts", "", "counted", "rtl/nvfp4/REPORT.md section 9")
    fact("sampleExperts", "6", "experts", "other experts sampled", "", "counted", "rtl/nvfp4/REPORT.md section 9")
    rnd = next(v for k, v in V["torch"]["sets"].items() if k.startswith("random codes"))
    fact("torchRandomPct", pct(rnd["engine_vs_torch_linear"]["bit_identical_fraction"], 0), "%", "share of outputs bit-identical to torch when codes and scales are random", "512 rows x 64 tokens; additions round", "simulated", "verification.torch.sets[random codes]")
    nib = sil["layout"]["evidence"]["nibble_order_from_data"]
    fact("nibbleR", nf(nib["w13_column_rms_vs_mlp_norm_weight_corr_low_nibble_first"], 2), "", "correlation of per-column weight RMS with the layer's norm weights, low nibble first", "4,608 columns of one expert", "counted", "results/silicon.json layout.evidence.nibble_order_from_data")
    fact("nibbleRSwapped", nf(nib["w13_column_rms_vs_mlp_norm_weight_corr_high_nibble_first"], 2).replace("-0.00", "0.00"), "", "the same with the nibbles swapped", "", "counted", "same")
    routed = [k for k, v in S["runs"].items() if v.get("post_route_netlist_bit_exact")]
    assert len(routed) == 13 and all(v.get("post_route_netlist_bit_exact") for v in S["runs"].values())
    fact("routedDesigns", str(len(routed)), "designs", "designs placed and routed, each re-simulated at gate level and bit-exact", "Icarus with the ASAP7 cell models, on the power workloads", "simulated", "results/silicon.json silicon.runs[*].post_route_netlist_bit_exact")

    # ---- fixed weights
    sw = S["hardwired_row_length_sweep"]["blocks_per_row"]
    b288, b1 = sw["288"], sw["1"]
    FX = "one hard-wired row of 288 blocks, same clock, tokens and throughput as the reloadable block; each of 5 real rows placed and routed"
    fact("fixedArea", nf(b288["fixed_cell_area_um2"]["median"], 1), "µm²", "cell area of the fixed-weight block, median of 5 rows", FX, "laid out", "silicon.hardwired_row_length_sweep.blocks_per_row['288'].fixed_cell_area_um2")
    fact("fixedAreaLow", nf(b288["fixed_cell_area_um2"]["min"], 1), "µm²", "smallest of the 5", FX, "laid out", "same")
    fact("fixedAreaHigh", nf(b288["fixed_cell_area_um2"]["max"], 1), "µm²", "largest of the 5", FX, "laid out", "same")
    fact("fixedRows", str(b288["fixed_cell_area_um2"]["n"]), "rows", "real rows built as fixed blocks", "", "laid out", "same")
    fact("oneDesigns", str(b1["fixed_cell_area_um2"]["n"]), "designs", "repeated-block rows built", "", "laid out", "silicon.hardwired_row_length_sweep.blocks_per_row['1']")
    fact("fixedCells", n0(b288["fixed_cells"]["median"]), "cells", "cells of the fixed-weight block, median", FX, "laid out", "same .fixed_cells")
    fact("fixedFlops", n0(b288["fixed_flip_flops"]["median"]), "flip-flops", "flip-flops of the fixed-weight block", FX, "laid out", "same .fixed_flip_flops")
    fact("fixedEnergy", nf(b288["fixed_energy_per_block_pj"]["median"], 3), "pJ", "energy per block of the fixed-weight block, median", FX + "; power as for the reloadable block", "simulated", "same .fixed_energy_per_block_pj")
    fact("relEnergySame", nf(b288["reloadable_energy_per_block_pj_same_workload"]["median"], 3), "pJ", "energy per block of the reloadable block on the same 5 rows, median", FX, "simulated", "same .reloadable_energy_per_block_pj_same_workload")
    ar, er = b288["area_ratio_reloadable_over_fixed"], b288["energy_ratio_reloadable_over_fixed"]
    fact("fixedAreaX", nf(1 / ar["median"], 2), "x", "fixed area over reloadable area", "1 / median of the 5 per-row ratios", "arithmetic", "same .area_ratio_reloadable_over_fixed")
    fact("fixedEnergyX", nf(1 / er["median"], 2), "x", "fixed energy over reloadable energy", "1 / median of the 5 per-row ratios", "arithmetic", "same .energy_ratio_reloadable_over_fixed")
    fact("rowWeights", n0(S["headline"]["fixed"]["weights_in_module"]), "weights", "weights hard-wired in the fixed block", "288 blocks of 16", "spec", "silicon.headline.fixed.weights_in_module")
    fact("tableBits", "72", "bits", "width of one entry of the weight table", "16 codes of 4 bits and one scale of 8 bits", "arithmetic", "rtl/nvfp4/SPEC.md section 1")
    assert 16 * 4 + 8 == 72
    F1 = "288-block row whose 16 weights are the same in every block; 2 designs placed and routed; the reloadable block does the same work with its weight pins held"
    fact("oneArea", nf(b1["fixed_cell_area_um2"]["median"], 1), "µm²", "cell area of the fixed block when a lane always sees the same weight", F1, "laid out", "silicon.hardwired_row_length_sweep.blocks_per_row['1'].fixed_cell_area_um2")
    fact("oneFlops", n0(b1["fixed_flip_flops"]["median"]), "flip-flops", "its flip-flops, median of 2", F1, "laid out", "same .fixed_flip_flops")
    fact("oneEnergy", nf(b1["fixed_energy_per_block_pj"]["median"], 3), "pJ", "its energy per block", F1, "simulated", "same .fixed_energy_per_block_pj")
    fact("oneRelEnergy", nf(b1["reloadable_energy_per_block_pj_same_workload"]["median"], 3), "pJ", "energy per block of the reloadable block on that work", F1, "simulated", "same .reloadable_energy_per_block_pj_same_workload")
    fact("oneAreaSavePct", pct(1 - 1 / b1["area_ratio_reloadable_over_fixed"]["median"]), "%", "area saved by fixing the weights in that case", "1 - fixed / reloadable", "arithmetic", "same .area_ratio_reloadable_over_fixed")
    fact("oneEnergySavePct", pct(1 - 1 / b1["energy_ratio_reloadable_over_fixed"]["median"]), "%", "energy saved in that case", "1 - fixed / reloadable", "arithmetic", "same .energy_ratio_reloadable_over_fixed")
    marg = S["hardwired_row_length_sweep"]["marginal_area_per_hardwired_weight_um2_1_to_288_blocks"]
    fact("perWeight", nf(marg, 3), "µm²", "cell area added per hard-wired weight between 1 and 288 distinct blocks", "(fixedArea - oneArea) / (4,608 - 16)", "arithmetic", "silicon.hardwired_row_length_sweep.marginal_area_per_hardwired_weight_um2_1_to_288_blocks")
    bits = W["bytes"]["bits_per_param"]["nvfp4"]
    fact("bitsPerWeight", nf(bits, 1), "bits", "stored bits per NVFP4 weight, scale included", "", "counted", "results/phase0_workload.json bytes.bits_per_param.nvfp4")
    fact("romBitUm2", nf(marg / bits, 3), "µm²", "cell area per stored bit of the weight table", "perWeight / bitsPerWeight", "arithmetic", "")
    fact("romBitCoreUm2", nf(marg / bits / (run["cell_area_um2"] / run["core_area_um2"]), 3), "µm²", "the same at the utilization of this block", "romBitUm2 / utilization", "arithmetic", "")
    fact("sramBitUm2", nf(0.5e6 / 2 ** 23, 3), "µm²", "the SRAM allowance used further down, per bit", "0.5 mm² per MiB", "arithmetic", "")
    trap = S["hardwired_row_length_sweep"]["rows_of_one_block_accumulator_optimized_away"]
    fact("trapAreaX", nf(trap["area_ratio_reloadable_over_fixed"]["median"], 2), "x", "reloadable over fixed area for rows only one block long", "3 designs; synthesis removes the accumulator from the fixed block, so the ratio is not usable", "laid out", "silicon.hardwired_row_length_sweep.rows_of_one_block_accumulator_optimized_away")
    fact("trapDesigns", str(trap["fixed_cell_area_um2"]["n"]), "designs", "one-block rows built", "", "laid out", "same")
    fact("trapArea", nf(trap["fixed_cell_area_um2"]["median"], 0), "µm²", "cell area of those fixed blocks, median of 3", "", "laid out", "same")

    # ---- the checkpoint
    src = W["source"]
    WK = "results/phase0_workload.json"
    fact("params", n0(W["params"]["total_hub_convention"]), "parameters", "parameters, counted from the tensor headers", "equals the count the Hub reports", "counted", WK + " params.total_hub_convention")
    assert W["params"]["total_hub_convention"] == W["params"]["hub_total"]
    fact("paramsBillion", n0(W["params"]["total_hub_convention"] / 1e9), "billion", "the same, rounded", "", "counted", WK + " params.total_hub_convention")
    fact("fileGb", nf(src["file_bytes"] / 1e9, 1), "GB", "size of the weight files", f"{src['n_tensors']:,} tensors in {src['n_weight_files']} files", "counted", WK + " source.file_bytes")
    fact("nvfp4ParamPct", pct(W["params"]["share_by_class"]["nvfp4"]), "%", "share of parameters stored as NVFP4", "", "counted", WK + " params.share_by_class.nvfp4")
    cfg = W["config"]
    per_expert = W["params"]["per_expert"]
    assert per_expert == cfg["hidden_size"] * cfg["hidden_size"] + cfg["hidden_size"] * cfg["expert_intermediate"]
    assert re.search(r"expert GEMM in layers 0-39", report)
    nv_layers = 40  # layers 0 to 39; the byte count below confirms it
    nv_macs = cfg["top_k"] * nv_layers * per_expert
    assert abs(nv_macs * W["bytes"]["bits_per_param"]["nvfp4"] / 8 - W["touched_per_token"]["bytes"]["routed_experts_nvfp4"]) < 1e4
    fact("experts", n0(cfg["experts"]), "experts", "experts per layer", "", "counted", WK + " config.experts")
    fact("topK", n0(cfg["top_k"]), "experts", "experts a token is routed to in each layer", "", "counted", WK + " config.top_k")
    fact("nvLayers", n0(nv_layers), "layers", "layers whose experts are NVFP4", "layers 0 to 39 of 48", "counted", "rtl/nvfp4/REPORT.md; " + WK)
    fact("layers", n0(cfg["layers"]), "layers", "decoder layers", "", "counted", WK + " config.layers")
    tp = W["touched_per_token"]
    fact("macsToken", nf(tp["weight_macs"] / 1e9, 2), "billion", "weight multiply-accumulates per decoded token", "one request", "counted", WK + " touched_per_token.weight_macs")
    fact("nvMacsToken", nf(nv_macs / 1e9, 2), "billion", "of which NVFP4 by NVFP4", "top_k x NVFP4 layers x parameters of one expert", "arithmetic", WK)
    fact("nvMacsPct", pct(nv_macs / tp["weight_macs"]), "%", "their share", "", "arithmetic", WK)
    fact("bytesToken", nf(tp["total"] / 1e9, 1), "GB", "weight bytes read per decoded token", "one request", "counted", WK + " touched_per_token.total")
    fact("nvBytesToken", nf(tp["bytes"]["routed_experts_nvfp4"] / 1e9, 2), "GB", "of which NVFP4 expert weights", "", "counted", WK + " touched_per_token.bytes.routed_experts_nvfp4")

    # ---- per-token arithmetic on the routed block
    blocks = nv_macs / 16
    lane_rate = 16 * 1e12 / period
    seconds = blocks * period * 1e-12
    fact("laneRate", nf(lane_rate / 1e9, 2), "billion per second", "multiply-accumulates per second of one block", "16 per clock at the closed clock", "arithmetic", "16 x 1e12 / clockPs")
    fact("blocksToken", n0(blocks / 1e6), "million", "16-value blocks per decoded token", "nvMacsToken / 16", "arithmetic", "")
    fact("laneSeconds", nf(seconds, 2), "s", "time one block needs for the NVFP4 work of one token", "blocksToken x clock period", "arithmetic", "")
    fact("energyToken", nf(blocks * wl["energy_per_block_pj"] * 1e-9, 2), "mJ", "energy of the NVFP4 work of one token in such blocks", "blocksToken x energyBlock; the block only", "arithmetic", "")
    k = 1000
    fact("kTok", n0(k), "tokens/s", "rate used to put the arithmetic in familiar units", "a unit, not a design point", "arithmetic", "")
    fact("kBlocks", n0(k * seconds), "blocks", "blocks busy at that rate", "kTok x laneSeconds", "arithmetic", "")
    fact("kAreaMm2", nf(k * seconds * run["cell_area_um2"] / 1e6, 2), "mm²", "their cell area", "kBlocks x cellArea", "arithmetic", "")
    fact("kPowerW", nf(k * blocks * wl["energy_per_block_pj"] * 1e-12, 2), "W", "their power", "kTok x energyToken", "arithmetic", "")
    fact("kTraffic", nf(k * tp["total"] / 1e12, 1), "TB/s", "weight bytes per second at that rate", "kTok x bytesToken", "arithmetic", "")
    h200 = cal["rows"]["h200"]
    assert "4.8 TB/s" in h200["memory"]
    nvb = tp["bytes"]["routed_experts_nvfp4"]
    fact("kNvTraffic", nf(k * nvb / 1e12, 2), "TB/s", "NVFP4 weight bytes per second at that rate", "kTok x nvBytesToken", "arithmetic", "")
    fact("kNvTrafficX", nf(k * nvb / 1e12 / 4.8, 1), "x", "that over the memory bandwidth of one H200", "kNvTraffic / h200Bw", "arithmetic", "")
    fact("kTrafficX", nf(k * tp["total"] / 1e12 / 4.8, 1), "x", "that traffic over the memory bandwidth of one H200", "kTraffic / h200Bw", "arithmetic", "")
    fact("h200Bw", "4.8", "TB/s", "memory bandwidth of one H200", "vendor figure", "cited", "results/calibration_llama.json rows.h200.memory (docs/sources.md: nim-bench)")

    # ---- the modelled machine, as a negative result
    A = ink["designs"]["s"]["area"]
    mib = src["file_bytes"] / 2 ** 20
    assert abs(mib * 0.5 - A["storage"]) < 1
    die = A["die_mm2"]
    fact("sramDensity", "0.5", "mm² per MiB", "SRAM area the study assumed, with error correction, routing and power grid", "a shipped 7 nm cache die holds 64 MB in 36 mm²", "assumed", "docs/03_architecture.md; docs/sources.md: vcache, sram-density")
    fact("sramBasis", nf(36 / 64, 2), "mm² per MiB", "density of a shipped 7 nm cache die", "64 MB in 36 mm²", "cited", "docs/sources.md: vcache")
    fact("storageRound", n0(round(A["storage"], -3)), "mm²", "area of the weights alone in SRAM, rounded", "fileGb at sramDensity", "arithmetic", "results/inkling.json designs.s.area.storage")
    fact("storageMm2", n0(A["storage"]), "mm²", "area of the weights alone in SRAM", "fileGb at sramDensity", "arithmetic", "results/inkling.json designs.s.area.storage")
    fact("dieMm2", n0(die), "mm²", "die size used for counting", "near the reticle limit", "assumed", "results/inkling.json designs.s.area.die_mm2")
    fact("storageDies", n0(math.ceil(A["storage"] / die)), "dies", "dies for the weights alone", "storageMm2 / dieMm2, rounded up", "arithmetic", "")
    wafer = math.pi * 150 ** 2
    fact("waferMm", "300", "mm", "wafer diameter used for the wafer count", "", "assumed", "")
    fact("storageWafers", nf(A["storage"] / wafer, 1), "wafers", "the same in gross 300 mm wafer area", "pi x 150^2 mm² per wafer", "arithmetic", "")
    fact("dies", n0(A["dies"]), "dies", "dies of the machine the study modelled", "weights in SRAM with a multiplier lane on every 512-row bank, plus attention, links and control", "modelled", "results/inkling.json designs.s.area.dies")
    fact("bankRows", n0(ink["designs"]["s"]["scan_rows"]), "rows", "depth of an SRAM bank in that machine", "", "modelled", "results/inkling.json designs.s.scan_rows")
    lanes = A["lanes"]
    um2 = scaled["s"]["um2_per_mac"]
    lane_mm2 = {k2: lanes[k2] * um2[k2] / 1e6 for k2 in lanes}
    assert abs(sum(lane_mm2.values()) - A["mac_lanes"]) < 5
    fact("laneMm2", n0(A["mac_lanes"]), "mm²", "area of the multiplier lanes in that machine", "", "modelled", "results/inkling.json designs.s.area.mac_lanes")
    fact("lanesBillion", nf(sum(lanes.values()) / 1e9, 1), "billion", "multiplier lanes in that machine", "", "modelled", "results/inkling.json designs.s.area.lanes")
    fact("unbuiltLanePct", pct((lane_mm2["fp8"] + lane_mm2["bf16"]) / A["mac_lanes"]), "%", "share of that lane area in FP8 and BF16 lanes, which were not built", "lanes x assumed area per lane", "arithmetic", "results/silicon_scaled.json s.um2_per_mac; results/inkling.json designs.s.area.lanes")
    fact("laneScaled", nf(um2["fp4"], 1), "µm²", "area per NVFP4 lane the machine model used", "areaLane x 0.69 (cell pitches, ASAP7 to an N4P-class node) / 0.65 (placement utilization); both factors are the study's assumptions", "assumed", "results/silicon_scaled.json")
    before = scaled["assumed_before"]
    fact("guessArea", nf(before["um2_per_mac_fp4"], 0), "µm²", "area per lane assumed before the layout existed", "N4P-class", "assumed", "results/silicon_scaled.json assumed_before.um2_per_mac_fp4")
    fact("guessAreaX", nf(scaled["measured_over_assumed"]["area"], 1), "x", "scaled layout over that guess", "", "arithmetic", "results/silicon_scaled.json measured_over_assumed.area")
    fact("guessClock", nf(before["f_clk"] / 1e9, 1), "GHz", "clock assumed before the layout existed", "N4P-class", "assumed", "results/silicon_scaled.json assumed_before.f_clk")

    # ---- what is withdrawn, and why
    assert cal["n"] == 4 and cal["n_within"] == 0 and cal["tolerance"] == 0.3
    names = {"h200": "H200", "cerebras": "Cerebras", "groq": "Groq", "hc1": "Hc1"}
    for k2, label in names.items():
        r = cal["rows"][k2]
        fact("pub" + label, n0(r["published"]), "tokens/s", f"published speed, {r['label']}", "Llama 3.1 8B; " + r["conditions"], "cited", f"results/calibration_llama.json rows.{k2}.published")
        fact("mod" + label, n0(r["predicted"]), "tokens/s", "the study's simulator on the same machine", r["how"], "modelled", f"results/calibration_llama.json rows.{k2}.predicted")
        fact("err" + label, f"{100 * r['error']:+.0f}".replace("-", "−"), "%", "model over published, minus one", "", "arithmetic", f"results/calibration_llama.json rows.{k2}.error")
    bounds = [k2 for k2 in names if "upper bound" in cal["rows"][k2]["how"]]
    assert bounds == ["cerebras", "groq"]
    fact("calBounds", str(len(bounds)), "machines", "machines for which the simulator's figure is an upper bound by construction", "Cerebras and Groq: nothing but the pass over the weights is on the clock", "modelled", "results/calibration_llama.json rows.*.how")
    fact("calN", str(cal["n"]), "machines", "machines in that check", "", "modelled", "results/calibration_llama.json n")
    fact("calTol", pct(cal["tolerance"]), "%", "tolerance of that check", "", "modelled", "results/calibration_llama.json tolerance")
    fact("calOps", n0(cal["weight_ops_per_token"]), "products", "matrix-vector products per token of Llama 3.1 8B in that simulator", "", "modelled", "results/calibration_llama.json weight_ops_per_token")
    fact("borrowedUs", nf(cal["op_total_s_us"], 2), "µs", "time per weight operation the machine model took from a published wafer-scale machine", "Llama 3.1 8B", "modelled", "results/calibration_llama.json op_total_s_us; docs/04_results.md")

    earlier = (SITE / "docs/studies/archive/inkling-earlier-post-data.ts").read_text()
    sp = re.search(r'"speedRange": "(\d)–(\d)x"', earlier)
    tpj = re.search(r'"tpj": "(\d)x"', earlier)
    EARLIER = "docs/studies/archive/inkling-earlier-post-data.ts (the earlier post)"
    fact("oldSpeedLow", sp.group(1), "x", "speed for one user against a GPU system, low end, as the earlier post gave it", "simulator output", "modelled", EARLIER)
    fact("oldSpeedHigh", sp.group(2), "x", "the same, high end", "simulator output", "modelled", EARLIER)
    fact("oldTpj", tpj.group(1), "x", "tokens per joule against a GPU system, as the earlier post gave it", "simulator output", "modelled", EARLIER)

    # ---- the exact-sum variant and the two clock searches
    X = sil["exact_sum_variant"]
    XS, XC = X["silicon"], X["silicon"]["comparison"]
    r18, rb, f18, fb = (XC[k] for k in ("rel_at_common_clock", "rel_at_best_clock", "fx_at_common_clock", "fx_at_best_clock"))
    assert r18["cell_area_um2"] == run["cell_area_um2"] and all(c["timing_closed"] for c in (r18, rb, f18, fb))
    assert all(c["post_route_netlist_bit_exact"] is True for c in (r18, rb, f18, fb))
    XK = "results/silicon.json exact_sum_variant.silicon.comparison"
    SAME = "same flow, corner, constraints and power workload as the other block"
    for pre, c, label in (("rb", rb, "float block at its smallest closing clock"), ("f18", f18, "exact-sum block at 1,800 ps"),
                          ("fb", fb, "exact-sum block at its smallest closing clock")):
        src_key = {"rb": "rel_at_best_clock", "f18": "fx_at_common_clock", "fb": "fx_at_best_clock"}[pre]
        K = f"{XK}.{src_key}"
        fact(pre + "Ps", n0(c["clock_period_ps"]), "ps", "clock constraint, " + label, SAME, "laid out", K + ".clock_period_ps")
        fact(pre + "Mhz", nf(c["clock_mhz"], 0), "MHz", "the same as a frequency", "", "arithmetic", K + ".clock_mhz")
        fact(pre + "Slack", nf(c["setup_wns_ps"], 1), "ps", "worst setup slack, " + label, "after routing", "laid out", K + ".setup_wns_ps")
        fact(pre + "Area", nf(c["cell_area_um2"], 1), "µm²", "cell area, " + label, "fill and tap cells not counted", "laid out", K + ".cell_area_um2")
        fact(pre + "Cells", n0(c["cells"]), "cells", "cells, " + label, "", "laid out", K + ".cells")
        fact(pre + "Flops", n0(c["sequential_cells"]), "flip-flops", "flip-flops, " + label, "", "laid out", K + ".sequential_cells")
        fact(pre + "Power", nf(1e3 * c["power_w"]["dynamic"], 3), "mW", "dynamic power, " + label, PW, "simulated", K + ".power_w.dynamic")
        fact(pre + "Energy", nf(c["energy_per_block_pj"], 2), "pJ", "energy per block, " + label, "total power x clock period", "arithmetic", K + ".energy_per_block_pj")
        fact(pre + "Depth", n0(c["worst_setup_path"]["cells_on_path"]), "cells", "cells on the worst setup path, " + label, "counted in the flow's final timing report", "laid out", K + ".worst_setup_path.cells_on_path")
    fact("r18Depth", n0(r18["worst_setup_path"]["cells_on_path"]), "cells", "cells on the worst setup path, float block at 1,800 ps", "counted in the final timing report of the rerun", "laid out", XK + ".rel_at_common_clock.worst_setup_path")
    for c in (r18, rb):
        assert c["worst_setup_path"]["startpoint_stage"] == "S4 register" and "inf_q" in c["worst_setup_path"]["endpoint"]
    for c in (f18, fb):
        assert c["worst_setup_path"]["startpoint_stage"] == "S0 register" and "d_q[12]" in c["worst_setup_path"]["endpoint"]
    st = fb["worst_setup_slack_by_stage_ps"]
    fact("fxLoopSlack", n0(st["S4"]), "ps", "setup slack of the exact-sum accumulator loop at the block's smallest closing clock", "worst slack into the S4 registers", "laid out", XK + ".fx_at_best_clock.worst_setup_slack_by_stage_ps.S4")
    pts = {name: {p["constraint_ps"]: p for p in XS["clock_search"][name]["all_points"]} for name in ("rel", "fx")}
    for pre, name, best in (("rel", "rel", rb), ("fx", "fx", fb)):
        cs = XS["clock_search"][name]
        assert cs["complete"] and cs["smallest_closing_constraint_ps"] == best["clock_period_ps"]
        lo = cs["largest_failing_constraint_ps"]
        assert best["clock_period_ps"] - lo == 10
        fact(pre + "FailPs", n0(lo), "ps", f"largest constraint the {'float' if name == 'rel' else 'exact-sum'} block failed", "10 ps below its smallest closing constraint", "laid out", f"exact_sum_variant.silicon.clock_search.{name}")
        fact(pre + "FailBy", nf(-pts[name][lo]["setup_wns_ps"], 1), "ps", "setup violation at that constraint", "after routing", "laid out", "same")
    FACTS.append(dict(key="searchRows", value="(table)", unit="", claim="constraint, setup slack and cell area of every run of the two clock searches",
                      condition="one placement seed each", klass="laid out", source="exact_sum_variant.silicon.clock_search.{rel,fx}.all_points"))
    fact("relSearchRuns", str(len(pts["rel"])), "runs", "clock constraints tried for the float block", "one placement seed each", "laid out", "exact_sum_variant.silicon.clock_search.rel.all_points")
    fact("fxSearchRuns", str(len(pts["fx"])), "runs", "clock constraints tried for the exact-sum block", "one placement seed each", "laid out", "exact_sum_variant.silicon.clock_search.fx.all_points")
    fact("relSlack1730", nf(pts["rel"][1730.0]["setup_wns_ps"], 1), "ps", "setup slack of the float block at a 1,730 ps constraint", "larger than at 1,800 ps: the slack is not monotonic", "laid out", "same")
    assert pts["rel"][1730.0]["setup_wns_ps"] > run["setup_wns_ps"]
    fact("relPs1730", "1,730", "ps", "that constraint", "", "laid out", "same")
    rt = XS["ratios"]
    fact("fxPeriodCutPct", pct(1 - rt["fx_at_best_over_rel_at_best"]["clock_period"]), "%", "shorter clock period of the exact-sum block, each at its smallest closing clock", "1 - fbPs / rbPs", "arithmetic", "exact_sum_variant.silicon.ratios")
    fact("fxRatePct", pct(fb["clock_mhz"] / rb["clock_mhz"] - 1), "%", "more blocks per second, each at its smallest closing clock", "rbPs / fbPs - 1", "arithmetic", "same")
    fact("fxAreaBestPct", pct(rt["fx_at_best_over_rel_at_best"]["cell_area"] - 1), "%", "more cell area, each at its smallest closing clock", "fbArea / rbArea - 1", "arithmetic", "same")
    fact("fxArea18Pct", pct(rt["fx_over_rel_at_common_clock"]["cell_area"] - 1, 1), "%", "more cell area at the same 1,800 ps constraint", "f18Area / cellArea - 1", "arithmetic", "same")
    fact("fxAreaTimePct", pct(1 - fb["cell_area_um2"] * fb["clock_period_ps"] / (rb["cell_area_um2"] * rb["clock_period_ps"])), "%", "less cell area for the same number of blocks per second", "1 - (fbArea x fbPs) / (rbArea x rbPs)", "arithmetic", "same")
    XD = X["design"]
    fact("fxAccBits", str(XD["accumulator_bits"]), "bits", "width of the exact-sum accumulator", "two's complement, unit 2^-20", "spec", "exact_sum_variant.design; rtl/nvfp4/SPEC.md section 5")
    assert XD["accumulator_bits"] == 57
    fact("fxTermBits", str(XD["aligned_term_bits"]), "bits", "width of an aligned block term", "19 bits and sign, shifted by 0 to 28", "spec", "same")
    fact("fxShiftMax", str(XD["largest_alignment_shift"]), "places", "largest alignment shift", "", "spec", "same")
    fact("fxMaxBlocks", str(XD["max_blocks_per_row"]), "blocks", "longest row the accumulator holds exactly", "512 x 2^47 = 2^56", "spec", "same")
    fact("fxLatency", str(XD["latency_clocks_last_block_to_out_valid"]), "clocks", "clocks from the last block to the result, exact-sum block", "", "spec", "same")
    fact("fxStagesAfter", str(XD["feed_forward_stages_after_the_loop"]), "stages", "stages after the loop of the exact-sum block", "", "spec", "same")
    xv = X["verification"]
    assert xv["vectors"]["pass"] and xv["vectors"]["mismatches_total"] == 0 and xv["icarus"]["pass"]
    fact("fxVectors", n0(xv["vectors"]["vectors_total"]), "rows", "rows of the exact-sum block compared with its reference, no mismatch", "Verilator; the reference sums with Python integers", "simulated", "exact_sum_variant.verification.vectors")
    ic2 = xv["icarus"]
    fact("fxIcarus", n0(ic2["real_vectors"] + ic2["random_vectors"] + ic2["directed_final_rounding_vectors"]), "rows", "rows repeated in Icarus", "", "simulated", "exact_sum_variant.verification.icarus")
    mut = list(xv["mutation"]["mutants"].values())
    assert len(mut) == 2 and all(m["mismatches"] > 0 for m in mut)
    fact("mutRows", n0(mut[0]["vectors"]), "rows", "rows each deliberately broken copy of the RTL was run on", "", "simulated", "exact_sum_variant.verification.mutation")
    fact("mutRound", n0(mut[0]["mismatches"]), "rows", "rows wrong with round-half-up in place of ties-to-even", "", "simulated", "same")
    fact("mutShift", n0(mut[1]["mismatches"]), "rows", "rows wrong with the alignment shift off by one", "", "simulated", "same")
    ds = X["definitions_compared"]["sets"]
    real = [v for v in ds.values() if v["kind"] == "real"]
    assert all(v["bit_identical"] == v["outputs"] for v in real)
    fact("defsReal", n0(sum(v["outputs"] for v in real)), "outputs", "outputs of the real expert on which the two definitions give the same bits (all of them)", "both projections of layer 0 expert 0 against their token rows; references only", "simulated", "exact_sum_variant.definitions_compared")
    rnd2 = next(v for k2, v in ds.items() if k2.startswith("random codes and random finite"))
    rng2 = next(v for k2, v in ds.items() if k2.startswith("random codes, scale bytes in the range"))
    fact("defsRandomPct", pct(rnd2["bit_identical_fraction"]), "%", "share with the same bits for random codes and random finite scales", "512 rows x 64 tokens", "simulated", "same")
    fact("defsRangePct", pct(rng2["bit_identical_fraction"], 1), "%", "share with the same bits for random codes and scale bytes in the range real weights use", "512 rows x 64 tokens", "simulated", "same")
    # one token, counted in exact-sum blocks at their smallest closing clock
    fsec = blocks * fb["clock_period_ps"] * 1e-12
    fact("fxLaneSeconds", nf(fsec, 2), "s", "time one exact-sum block needs for the NVFP4 work of one token", "blocksToken x fbPs", "arithmetic", "")
    fact("fxEnergyToken", nf(blocks * fb["energy_per_block_pj"] * 1e-9, 2), "mJ", "energy of that work", "blocksToken x fbEnergy; the block only", "arithmetic", "")
    fact("fxKBlocks", n0(k * fsec), "blocks", "exact-sum blocks busy at 1,000 tokens per second", "kTok x fxLaneSeconds", "arithmetic", "")
    fact("fxKAreaMm2", nf(k * fsec * fb["cell_area_um2"] / 1e6, 2), "mm²", "their cell area", "fxKBlocks x fbArea", "arithmetic", "")
    fact("fxKPowerW", nf(k * blocks * fb["energy_per_block_pj"] * 1e-12, 2), "W", "their power", "kTok x fxEnergyToken", "arithmetic", "")
    again = XS["existing_run_measured_again"]
    assert again["area_cells_and_timing_identical"] and again["all_workloads_identical"]

    # ---- the picture (a rerun of the same RTL, constraints and flow, 2026-11-25)
    fact("picUmPerPx", "0.02", "µm per pixel", "resolution the layout picture was saved at", "OpenROAD save_image", "laid out", "rerun of rel:1800 on 2026-11-25")
    fact("picSlack", "23.3", "ps", "setup slack of the rerun", "equals the committed run", "laid out", "results/silicon.json exact_sum_variant.silicon.existing_run_measured_again; flow report finish__timing__setup__ws 23.3443")
    assert abs(519.558 - (run["cell_area_um2"] + a["tap_cell"])) < 0.01, "the rerun's stdcell area is the committed cell area plus tap cells"
    assert 4839 - run["count_by_class"]["tap_cell"] == run["cells"]
    fact("picCells", n0(4839 - run["count_by_class"]["tap_cell"]), "cells", "cells of the rerun without tap cells", "the flow reports 4,839 with the 291 tap cells; equals the committed run", "laid out", "rerun: finish__design__instance__count__stdcell")
    fact("picFrameUm", "36.76", "µm", "side of the layout picture", "1,838 pixels at 0.02 µm", "laid out", "rerun: save_image")
    fact("strapM6", "0.288", "µm", "width of the horizontal power straps, on M6", "pitch 5.4 µm", "laid out", "rerun: 6_final.def SPECIALNETS")
    fact("strapM5", "0.12", "µm", "width of the vertical power straps, on M5", "", "laid out", "rerun: 6_final.def SPECIALNETS")

    D = {f["key"]: f["value"] for f in FACTS}
    D["commit"] = commit
    # every run of the two clock searches, for the table: version, constraint, setup slack, cell area
    D["searchRows"] = [[label, n0(c), f"{pts[name][c]['setup_wns_ps']:+.1f}".replace("-", "−"), nf(pts[name][c]["cell_area_um2"], 1)]
                       for name, label in (("rel", "Float"), ("fx", "Exact sum")) for c in sorted(pts[name], reverse=True)]
    OUT_TS.parent.mkdir(parents=True, exist_ok=True)
    OUT_TS.write_text(
        f"/* Generated by scripts/export_inkling_note.py from Aercrist/inkling2-core-study at {commit}.\n"
        "   Every number on the page comes from here. Do not edit by hand: regenerate.\n"
        "   docs/studies/inkling-note-factsheet.md says where each one comes from. */\n\n"
        "export const D = " + json.dumps(D, indent=2, ensure_ascii=False) + " as const;\n"
    )
    rows = ["# Fact sheet of the technical note on the NVFP4 block", "",
            f"One row per number in the note, generated from the files of `Aercrist/inkling2-core-study` at `{commit}`.",
            "Evidence classes: laid out (report of the place-and-route tools on the routed design), simulated (RTL or",
            "gate-level simulation, including power from simulated activity), counted (arithmetic on the headers of the",
            "published checkpoint), spec (the definition of the block), arithmetic (computed from other rows, formula in",
            "the row), assumed, cited, modelled (output of the study's system simulator, shown only to say what was",
            "withdrawn).", "",
            "| key | value | what it is | condition | evidence | source |", "|---|---|---|---|---|---|"]
    for f in FACTS:
        unit = (" " + f["unit"]) if f["unit"] else ""
        cells = [f["key"], f["value"] + unit, f["claim"], f["condition"], f["klass"], f["source"]]
        rows.append("| " + " | ".join(c.replace("|", "\\|") for c in cells) + " |")
    OUT_MD.write_text("\n".join(rows) + "\n")
    by = {}
    for f in FACTS:
        by[f["klass"]] = by.get(f["klass"], 0) + 1
    print(f"{len(FACTS)} facts -> {OUT_TS.relative_to(SITE)}, {OUT_MD.relative_to(SITE)}")
    print(", ".join(f"{k}: {v}" for k, v in sorted(by.items())))
    return 0


if __name__ == "__main__":
    sys.exit(main())
