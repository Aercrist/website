#!/usr/bin/env python3
"""Write the numbers of the Ternary Bonsai note from the committed files of the Bonsai 2.5 27B study.

  python3 scripts/export_bonsai_note.py [/path/to/bonsai27-core-study] [--commit REV]

The study path defaults to ../bonsai27-core-study next to this site.

Every file is read with `git show REV:path`, so only what is committed at REV counts (default: the
study's HEAD). Uncommitted changes in the checkout are ignored.

Outputs:
  src/app/model-on-chip/studies/ternary-bonsai-27b-silicon/data.ts   every number the page shows
  docs/studies/bonsai-note-factsheet.md            one row per number: value with unit, meaning,
                                                   evidence class, source file and path

Nothing is modelled here. A row is read from a result file of the study, or it is plain arithmetic on
such rows, and then the formula is in the row. Evidence classes:

  measured    placed and routed on ASAP7 and reported by the tools, or power from gate-level simulation
              of the routed netlist; also the simulation counts of the checks
  counted     from the headers or the weights of the published model files
  cited       a constant from a published source (key in the study's docs/sources.md)
  arithmetic  computed from other rows; the study's budget lines are of this class
  estimated   depends on the Hadamard unit at N = 1024, which was not laid out
  setting     a choice of the flow or the run: corner, constraints, floorplan, search grid

Each number is rounded to the precision of the least precise input under it: a line that rests on a
cited constant with two significant figures gets two.
"""

from __future__ import annotations

import json
import math
import re
import subprocess
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
SLUG = "ternary-bonsai-27b-silicon"
OUT_TS = SITE / f"src/app/model-on-chip/studies/{SLUG}/data.ts"
OUT_MD = SITE / "docs/studies/bonsai-note-factsheet.md"
CLASSES = {"measured", "counted", "cited", "arithmetic", "estimated", "setting"}

FACTS: list[dict] = []


def fact(key, value, unit, meaning, klass, source):
    assert key not in {f["key"] for f in FACTS}, key
    assert klass in CLASSES, klass
    FACTS.append(dict(key=key, value=str(value), unit=unit, meaning=meaning, klass=klass, source=source))
    return value


def n0(x):
    return f"{round(x):,}"


def nf(x, d):
    return f"{x:,.{d}f}"


def sig(x, n):
    """x to n significant figures, with thousands separators and no exponent."""
    if x == 0:
        return "0"
    d = n - 1 - int(math.floor(math.log10(abs(x))))
    r = round(x, d)
    d = n - 1 - int(math.floor(math.log10(abs(r))))  # 9.98 to two figures is 10, not 10.0
    r = round(r, d)
    return f"{r:,.{max(d, 0)}f}"


def pct(x, d=0):
    return f"{100 * x:.{d}f}"


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if "--commit" in sys.argv:
        args = [a for a in args if a != sys.argv[sys.argv.index("--commit") + 1]]
    study = Path(args[0]).resolve() if args else SITE.parent / "bonsai27-core-study"
    rev = sys.argv[sys.argv.index("--commit") + 1] if "--commit" in sys.argv else "HEAD"
    commit = subprocess.run(["git", "-C", str(study), "rev-parse", "--short=7", rev],
                            capture_output=True, text=True, check=True).stdout.strip()

    def show(path: str) -> str:
        return subprocess.run(["git", "-C", str(study), "show", f"{commit}:{path}"],
                              capture_output=True, text=True, check=True).stdout

    def js(path: str) -> dict:
        return json.loads(show(path))

    lane = js("results/lane.json")
    mult = js("results/mult.json")
    fwht = js("results/fwht.json")
    bud = js("results/budget.json")
    wl = js("results/workload.json")
    wts = js("results/weights.json")
    lv = js("results/lane_verify.json")
    mv = js("results/mult_verify.json")
    fv = js("results/fwht_verify.json")
    manifest = js("rtl/lane/generated/manifest.json")
    unpack_rtl = show("rtl/lane/ptq1_0_unpack.sv")

    L = lane["designs"]
    M = mult["designs"]
    H = fwht["designs"]
    B = bud["points"]
    I = bud["inputs"]
    PT = wl["per_token"]

    # ---- the model, from its file headers and weights
    p = wl["params"]
    total = p["ternary_blocks"] + p["ternary_embedding"] + p["ternary_head"] + p["full_precision"]
    fact("params", nf(total / 1e9, 1), "billion", "parameters of the language model", "counted",
         "results/workload.json:params (sum of ternary_blocks, ternary_embedding, ternary_head, full_precision)")
    fact("groupWeights", "128", "weights", "ternary weights per group, one FP16 scale per group", "counted",
         "results/lane.json:block; docs/01_workload.md section 2")
    st = wl["storage"]["packings"]["PTQ1_0"]
    assert st["ternary_bits_per_weight"] == 1.75
    fact("groupBytes", "28", "bytes", "bytes of a PTQ1_0 group: 26 bytes of weights and a 2-byte FP16 scale", "counted",
         "results/budget.json:points.D1.lane_choice; results/workload.json:storage.packings.PTQ1_0.ternary_bits_per_weight (1.75 x 128 / 8)")
    assert "26 packed bytes" in unpack_rtl and "Bytes 0-23" in unpack_rtl
    fact("packedBytes", "26", "bytes", "packed weight bytes of a group, without the scale", "counted", "rtl/lane/ptq1_0_unpack.sv header")
    fact("qsBytes", "24", "bytes", "bytes that hold five base-3 digits each", "counted", "rtl/lane/ptq1_0_unpack.sv header")
    fact("trits5", "five", "", "weights per byte in the first 24 bytes", "counted", "rtl/lane/ptq1_0_unpack.sv header")
    fact("subWeights", "32", "weights", "weights per sub-block: the runtime quantizes activations to int8 in blocks of 32", "counted",
         "rtl/lane/ternary_lane.sv header (ggml_vec_dot_ptq1_0_q8_0_generic)")
    fact("sums", "4", "sums", "integer sums a lane produces per group", "counted", "results/lane.json:block")
    fact("sumBits", "14", "bits", "width of one sum: 8 + log2(32) + 1", "arithmetic", "rtl/lane/ternary_lane.sv (SW = XW + clog2(SUB) + 1)")
    fact("xBits", "8", "bits", "activation width", "counted", "rtl/lane/ternary_lane.sv (XW = 8)")
    fact("xPortBits", "1,024", "bits", "activation bits on the pins of a reloadable lane per clock: 128 x 8", "arithmetic", "rtl/lane/ternary_lane.sv")
    fact("wPortBits", "256", "bits", "weight-code bits on the pins of R2 per clock: 128 x 2", "arithmetic", "rtl/lane/ternary_lane.sv")
    fact("qPortBits", "208", "bits", "weight bits on the pins of R1 per clock: 26 x 8", "arithmetic", "rtl/lane/ternary_lane_packed.sv")
    fact("sumPortBits", "56", "bits", "sum bits out of a lane per clock: 4 x 14", "arithmetic", "rtl/lane/ternary_lane.sv")
    fact("weightTerms", nf(PT["weight_ops_upper_bound"] / 1e9, 1), "billion", "weight terms (weight times activation) per decoded token", "counted",
         "results/workload.json:per_token.weight_ops_upper_bound")
    fact("bytesToken", nf(PT["streamed_bytes"] / 1e9, 2), "GB", "bytes of weights and full-precision tensors read per token", "counted",
         "results/workload.json:per_token.streamed_bytes")
    W = wts["bonsai25_27b"]
    fact("zeroPct", pct(W["share"]["zero"], 1), "%", "share of the ternary weights that are zero", "counted", "results/weights.json:bonsai25_27b.share.zero")
    fact("groups42Pct", pct(W["zeros_per_group"]["share_at_mode"], 1), "%", "share of groups holding exactly 42 zeros", "counted",
         "results/weights.json:bonsai25_27b.zeros_per_group.share_at_mode")
    assert W["zeros_per_group"]["mode"] == 42 and W["zeros_per_group"]["max"] == 42
    fact("zerosGroup", "42", "zeros", "zeros in almost every group, and the most in any group", "counted", "results/weights.json:bonsai25_27b.zeros_per_group")
    fact("nonzeroGroup", str(W["zeros_per_group"]["nonzero_at_mode"]), "weights", "non-zero weights in such a group", "counted",
         "results/weights.json:bonsai25_27b.zeros_per_group.nonzero_at_mode")
    hd = PT["hadamard"]
    fact("rotated", str(hd["rotated_tensors"]), "tensors", "matrices whose input is rotated by the Hadamard transform", "counted",
         "results/workload.json:per_token.hadamard.rotated_tensors")
    fact("hadBlocks", n0(hd["blocks_shared"]), "transforms", "transforms of 1,024 values per token, shared between matrices with one input", "counted",
         "results/workload.json:per_token.hadamard.blocks_shared")
    fact("hadAddSub", nf(hd["addsub_shared"] / 1e6, 1), "million", "Hadamard additions and subtractions per token", "counted",
         "results/workload.json:per_token.hadamard.addsub_shared")
    fact("hadOpsPct", pct(hd["addsub_shared"] / PT["weight_ops_upper_bound"], 2), "%", "those as a share of the weight terms", "arithmetic", "addsub_shared / weight_ops_upper_bound")
    fact("attMacs", nf(PT["attention"]["macs_at"]["8192"] / 1e9, 2), "billion", "attention multiply-accumulates per token at 8,192 tokens of context", "counted",
         "results/workload.json:per_token.attention.macs_at.8192")
    fact("stateMults", n0(PT["state"]["multiplies_per_token"] / 1e6), "million", "DeltaNet state multiplies per token", "counted",
         "results/workload.json:per_token.state.multiplies_per_token")

    # ---- the flow
    libs = " ".join(lane["flow"]["libraries"])
    assert "nom_voltage:0.7" in libs and "nom_temperature:25" in libs and "_RVT_TT_" in libs
    fact("volt", "0.70", "V", "supply of the library corner", "setting", "results/lane.json:flow.libraries")
    fact("temp", "25", "°C", "temperature of the library corner", "setting", "results/lane.json:flow.libraries")
    assert "0.2 * $clk_period" in lane["flow"]["constraint_sdc"]
    fact("ioPct", "20", "%", "input and output delay as a share of the clock period", "setting", "results/lane.json:flow.constraint_sdc")
    assert H["fwht_n64"]["floorplan"]["change_from_lane_config"] == "none"
    fact("util", str(H["fwht_n64"]["floorplan"]["core_utilization_percent"]), "%", "target core utilization of the lane floorplan", "setting",
         "results/fwht.json:designs.fwht_n64.floorplan (lane config, unchanged)")
    fact("stepPs", str(lane["flow"]["search"]["step_ps"]), "ps", "grid of the clock search", "setting", "results/lane.json:flow.search.step_ps")

    # ---- the lanes
    def lane_facts(name, k):
        d = L[name]
        assert d["timing_closed"] and d["route_drc_violations"] == 0
        src = f"results/lane.json:designs.{name}"
        fact(k + "Ps", n0(d["clock_period_ps"]), "ps", f"smallest closing clock period of {name}", "measured", src + ".clock_period_ps")
        fact(k + "Slack", nf(d["setup_slack_ps"], 1), "ps", f"setup slack of {name} at that period", "measured", src + ".setup_slack_ps")
        fact(k + "Area", n0(d["cell_area_um2"]), "µm²", f"cell area of {name}, no fill or tap cells", "measured", src + ".cell_area_um2")
        fact(k + "Cells", n0(d["cells"]), "cells", f"cells of {name}, no fill or tap cells", "measured", src + ".cells")
        fact(k + "Flops", n0(d["sequential_cells"]), "flip-flops", f"flip-flops of {name}", "measured", src + ".sequential_cells")
        fact(k + "Comb", n0(d["combinational_area_um2"]), "µm²", f"combinational cell area of {name}", "measured", src + ".combinational_area_um2")
        fact(k + "Energy", nf(d["energy_vcd_real"]["per_weight_fj"], 1), "fJ/weight", f"energy per weight of {name}, real activations, zeros included", "measured",
             src + ".energy_vcd_real.per_weight_fj")
        fact(k + "Group", nf(d["energy_vcd_real"]["per_group_pj"], 2), "pJ", f"energy per group of {name}, real activations", "measured", src + ".energy_vcd_real.per_group_pj")
        fact(k + "Leak", nf(d["power_vcd_real_w"]["leakage"] * 1e6, 2), "µW", f"leakage of {name}", "measured", src + ".power_vcd_real_w.leakage")
        fails = [r for r in d["search"] if not r["closed"] and r["clock_period_ps"] < d["clock_period_ps"]]
        f = max(fails, key=lambda r: r["clock_period_ps"])
        fact(k + "FailPs", n0(f["clock_period_ps"]), "ps", f"nearest failing period of {name}", "measured", src + ".search")
        fact(k + "FailBy", nf(-f["setup_slack_ps"], 1), "ps", f"setup violation at that period", "measured", src + ".search")
        fact(k + "Runs", str(len(d["search"])), "runs", f"place-and-route runs in the clock search of {name}", "measured", src + ".search")
        return d

    r2 = lane_facts("R2", "r2")
    r1 = lane_facts("R1", "r1")
    fact("r2Total", nf(r2["power_vcd_real_w"]["total"] * 1e3, 2), "mW", "total power of R2, real activations", "measured", "results/lane.json:designs.R2.power_vcd_real_w.total")
    fact("r2Clock", nf(r2["power_vcd_real_w"]["clock"] * 1e3, 2), "mW", "clock-tree power of R2", "measured", "results/lane.json:designs.R2.power_vcd_real_w.clock")
    fact("r2NoPort", nf(r2["energy_vcd_real_without_port_buffers"]["per_weight_fj"], 1), "fJ/weight", "R2 energy per weight without the port buffers the flow adds", "measured",
         "results/lane.json:designs.R2.energy_vcd_real_without_port_buffers.per_weight_fj")
    fact("r1ExtraComb", n0(r1["combinational_area_um2"] - r2["combinational_area_um2"]), "µm²", "combinational area R1 has beyond R2, each at its smallest closed period", "arithmetic", "r1Comb - r2Comb")
    fact("r1ExtraRelax", n0(r1["relaxed_clock"]["combinational_area_um2"] - r2["relaxed_clock"]["combinational_area_um2"]), "µm²",
         "the same at relaxed clocks", "arithmetic", "results/lane.json:designs.R1|R2.relaxed_clock.combinational_area_um2")
    fact("r1RelaxPs", n0(r1["relaxed_clock"]["clock_period_ps"]), "ps", "relaxed clock of R1", "setting", "results/lane.json:designs.R1.relaxed_clock.clock_period_ps")
    fact("r2RelaxPs", n0(r2["relaxed_clock"]["clock_period_ps"]), "ps", "relaxed clock of R2", "setting", "results/lane.json:designs.R2.relaxed_clock.clock_period_ps")
    fact("r2Fa", n0(r2["cells_by_type"]["FAx1_ASAP7_75t_R"]), "cells", "full-adder cells in R2", "measured", "results/lane.json:designs.R2.cells_by_type.FAx1_ASAP7_75t_R")
    fact("f0Fa", n0(L["F0"]["cells_by_type"]["FAx1_ASAP7_75t_R"]), "cells", "full-adder cells in F0", "measured", "results/lane.json:designs.F0.cells_by_type.FAx1_ASAP7_75t_R")
    gaps = [L[n]["clock_search"]["gap_ps"] for n in L]
    fact("gapMin", n0(min(gaps)), "ps", "smallest gap between the closed period and the nearest failing one, over the ten lanes", "measured", "results/lane.json:designs.*.clock_search.gap_ps")
    fact("gapMax", n0(max(gaps)), "ps", "largest such gap", "measured", "results/lane.json:designs.*.clock_search.gap_ps")
    fact("r1PsPct", pct(r1["clock_period_ps"] / r2["clock_period_ps"] - 1), "%", "how much longer R1's clock period is than R2's", "arithmetic", "r1Ps / r2Ps - 1")
    assert r1["opensta"]["critical_path"]["from"].startswith("q_q") and r2["opensta"]["critical_path"]["from"].startswith("w_q")
    assert max(abs(r2["real_over_synthetic_power"] - 1), abs(r1["real_over_synthetic_power"] - 1)) < 0.001
    fact("rRealPct", "0.1", "%", "the reloadable lanes' power on real activations is within this of the synthetic run", "arithmetic",
         "results/lane.json:designs.R1|R2.real_over_synthetic_power (1.00027, 1.00042)")
    F = [L[f"F{i}"] for i in range(8)]
    for d in F:
        assert d["timing_closed"] and d["route_drc_violations"] == 0
    fsrc = "results/lane.json:designs.F0..F7"
    fact("fPsMin", n0(min(d["clock_period_ps"] for d in F)), "ps", "shortest closing period among F0..F7", "measured", fsrc + ".clock_period_ps")
    fact("fPsMax", n0(max(d["clock_period_ps"] for d in F)), "ps", "longest closing period among F0..F7", "measured", fsrc + ".clock_period_ps")
    fa = [d["cell_area_um2"] for d in F]
    fact("fAreaMin", n0(min(fa)), "µm²", "smallest cell area among F0..F7", "measured", fsrc + ".cell_area_um2")
    fact("fAreaMax", n0(max(fa)), "µm²", "largest cell area among F0..F7 (F2)", "measured", fsrc + ".cell_area_um2")
    fact("fAreaMean", n0(sum(fa) / 8), "µm²", "mean cell area of F0..F7", "arithmetic", fsrc + ".cell_area_um2")
    fl = sorted({d["sequential_cells"] for d in F})
    assert fl == [744, 776] and L["F2"]["sequential_cells"] == 776
    fact("fFlops", "744", "flip-flops", "flip-flops of seven of the fixed lanes: 86 x 8 input bits and 56 sum bits", "measured", fsrc + ".sequential_cells")
    fact("f2Flops", "776", "flip-flops", "flip-flops of F2", "measured", "results/lane.json:designs.F2.sequential_cells")
    assert L["F2"]["weights"]["zero"] == 38
    fact("f2Zeros", "38", "zeros", "zeros in F2's group", "counted", "results/lane.json:designs.F2.weights.zero")
    fact("f2Inputs", "90", "inputs", "activation inputs of F2 (128 - 38)", "arithmetic", "results/lane.json:designs.F2.weights")
    fact("fSeqPct", pct(L["F0"]["sequential_area_um2"] / L["F0"]["cell_area_um2"]), "%", "share of F0's cell area in flip-flops", "arithmetic",
         "results/lane.json:designs.F0.sequential_area_um2 / cell_area_um2")
    fe = [d["energy_vcd_real"]["per_weight_fj"] for d in F]
    fact("fEnergyMin", nf(min(fe), 1), "fJ/weight", "lowest energy per weight among F0..F7, real activations", "measured", fsrc + ".energy_vcd_real.per_weight_fj")
    fact("fEnergyMax", nf(max(fe), 1), "fJ/weight", "highest energy per weight among F0..F7", "measured", fsrc + ".energy_vcd_real.per_weight_fj")
    fact("fEnergyMean", nf(sum(fe) / 8, 1), "fJ/weight", "mean energy per weight of F0..F7", "arithmetic", fsrc + ".energy_vcd_real.per_weight_fj")
    fk = [d["power_vcd_real_w"]["leakage"] * 1e6 for d in F]
    fact("fLeakMin", nf(min(fk), 2), "µW", "lowest leakage among F0..F7", "measured", fsrc + ".power_vcd_real_w.leakage")
    fact("fLeakMax", nf(max(fk), 2), "µW", "highest leakage among F0..F7", "measured", fsrc + ".power_vcd_real_w.leakage")
    fr = [1 - d["real_over_synthetic_power"] for d in F]
    fact("fRealLow", pct(min(fr), 1), "%", "smallest drop of fixed-lane power on real against synthetic activations", "arithmetic", fsrc + ".real_over_synthetic_power")
    fact("fRealHigh", pct(max(fr), 1), "%", "largest drop", "arithmetic", fsrc + ".real_over_synthetic_power")
    fact("fOverR2", nf(sum(fa) / 8 / r2["cell_area_um2"], 2), "ratio", "mean fixed-lane area over R2 area", "arithmetic", "fAreaMean / r2Area")
    fact("fEnergyOverR2", nf(sum(fe) / 8 / r2["energy_vcd_real"]["per_weight_fj"], 2), "ratio", "mean fixed-lane energy per weight over R2's", "arithmetic", "fEnergyMean / r2Energy")
    fact("r1Repair", n0(r1["area_by_class_um2"]["timing_repair_buffer"] - r2["area_by_class_um2"]["timing_repair_buffer"]), "µm²",
         "of R1's extra combinational area, timing-repair buffers", "arithmetic", "results/lane.json:designs.R1|R2.area_by_class_um2.timing_repair_buffer")
    fact("r2PortPct", pct(1 - r2["energy_vcd_real_without_port_buffers"]["per_weight_fj"] / r2["energy_vcd_real"]["per_weight_fj"]), "%",
         "share of R2's energy in the port buffers", "arithmetic", "1 - r2NoPort / r2Energy")
    fact("r2SeqPct", pct(r2["sequential_area_um2"] / r2["cell_area_um2"]), "%", "share of R2's cell area in flip-flops", "arithmetic", "results/lane.json:designs.R2")
    fact("fTensors", str(len(manifest["tensors"])), "tensors", "tensors the fixed lanes' groups come from, two groups each", "counted", "rtl/lane/generated/manifest.json")

    # ---- the activation run
    ra = lane["stimulus"]["real_activations"]["source"]
    fact("promptTokens", str(ra["prompt_tokens"]), "tokens", "tokens of the prompt", "measured", "results/lane.json:stimulus.real_activations.source.prompt_tokens")
    fact("decodeSteps", str(ra["decode_steps"]), "steps", "decode steps of the run", "measured", "results/lane.json:stimulus.real_activations.source.decode_steps")
    assert ra["tensors"] == hd["rotated_tensors"] == 401
    fact("vcdClocks", n0(r2["gate_level_real"]["vcd_clocks"]), "clocks", "clocks of each power simulation", "measured", "results/lane.json:designs.R2.gate_level_real.vcd_clocks")

    # ---- checks
    V = lv["variants"]
    assert lv["pass"] and all(v["verilator_mismatches"] == 0 and v["icarus_mismatches"] == 0 for v in V.values())
    fact("vR2", n0(V["R2"]["vectors"]), "vectors", "vectors R2 was simulated on, no mismatch", "measured", "results/lane_verify.json:variants.R2.vectors")
    fact("vR1", n0(V["R1"]["vectors"]), "vectors", "vectors R1 was simulated on, no mismatch", "measured", "results/lane_verify.json:variants.R1.vectors")
    assert len({V[f"F{i}"]["vectors"] for i in range(8)}) == 1
    fact("vF", n0(V["F0"]["vectors"]), "vectors", "vectors each fixed lane was simulated on, no mismatch", "measured", "results/lane_verify.json:variants.F0..F7.vectors")
    fact("vRealGroups", n0(lv["stimulus"]["real_groups"]), "groups", "real weight groups in the reloadable-lane checks", "measured", "results/lane_verify.json:stimulus.real_groups")
    fact("vTensors", str(lv["stimulus"]["tensors_sampled"]), "tensors", "tensors those groups come from", "measured", "results/lane_verify.json:stimulus.tensors_sampled")
    kc = lv["ref_py_against_c_kernel"]
    assert kc["ran"] and kc["sum_mismatches"] == 0 and kc["weight_mismatches"] == 0 and kc["activation_mismatches"] == 0
    fact("kSums", n0(kc["sums_compared"]), "sums", "sums of the reference compared with PrismML's compiled kernel, no mismatch", "measured",
         "results/lane_verify.json:ref_py_against_c_kernel.sums_compared")
    fact("kWeights", n0(kc["weights_decoded"]), "weights", "weights decoded by both, no mismatch", "measured", "results/lane_verify.json:ref_py_against_c_kernel.weights_decoded")
    fact("glR2", n0(r2["gate_level"]["vectors"]), "vectors", "vectors in the second gate-level run of R2's routed netlist", "measured", "results/lane.json:designs.R2.gate_level.vectors")
    assert mv["pass"] and fv["pass"]
    fact("vMult", n0(mv["variants"]["mult_s16x16"]["vectors"]), "vectors", "vectors the 16 x 16 multiplier was simulated on, no mismatch", "measured",
         "results/mult_verify.json:variants.mult_s16x16.vectors")
    fact("vHad64", n0(fv["variants"]["fwht_n64"]["vectors"]), "transforms", "transforms checked at N = 64", "measured", "results/fwht_verify.json:variants.fwht_n64.vectors")
    fact("vHad256", n0(fv["variants"]["fwht_n256"]["vectors"]), "transforms", "transforms checked at N = 256", "measured", "results/fwht_verify.json:variants.fwht_n256.vectors")
    fact("glMult", n0(M["mult_s16x16"]["gate_level"]["vectors"]), "vectors", "gate-level vectors of the routed 16 x 16 multiplier, no mismatch", "measured",
         "results/mult.json:designs.mult_s16x16.gate_level.vectors")
    assert H["fwht_n64"]["gate_level"]["transforms"] == H["fwht_n256"]["gate_level"]["transforms"]
    fact("glHad", n0(H["fwht_n64"]["gate_level"]["transforms"]), "transforms", "gate-level transforms of each routed Hadamard unit (N = 64 and 256), no mismatch", "measured",
         "results/fwht.json:designs.fwht_n64|n256.gate_level.transforms")
    fact("glF", n0(L["F0"]["gate_level"]["vectors"]), "vectors", "gate-level vectors of each routed fixed lane", "measured", "results/lane.json:designs.F0.gate_level.vectors")
    fact("vHad1024", n0(fv["variants"]["fwht_n1024"]["vectors"]), "transforms", "transforms checked in RTL simulation at N = 1024", "measured", "results/fwht_verify.json:variants.fwht_n1024.vectors")

    # ---- multipliers
    fact("bits16", "16", "bits", "operand width of the multipliers and MAC units", "counted", "results/mult.json:designs_note")
    fact("bits4", "4", "bits", "narrow operand width", "counted", "results/mult.json:designs_note")
    fact("macAcc16", "40", "bits", "accumulator of the 16 x 16 MAC", "counted", "results/mult.json:designs_note")
    fact("macAcc4", "28", "bits", "accumulator of the 16 x 4 MAC", "counted", "results/mult.json:designs_note")
    mrows = []
    for name, label, stim in (("mult_s16x16", "Multiplier 16 × 16", "uniform"), ("mult_s16x4", "Multiplier 16 × 4", "uniform"),
                              ("mac_s16x16", "MAC 16 × 16, 40-bit sum", "gaussian"), ("mac_s16x4", "MAC 16 × 4, 28-bit sum", "gaussian")):
        d = M[name]
        assert d["timing_closed"] and d["route_drc_violations"] == 0
        e = d["stimuli"][stim]["energy_vcd"]["per_operation_fj"]
        mrows.append([label, n0(d["clock_period_ps"]), nf(d["cell_area_um2"], 1), n0(d["cells"]), n0(e),
                      "uniform random" if stim == "uniform" else "Gaussian"])
        fact(f"{name}Ps", n0(d["clock_period_ps"]), "ps", f"smallest closing period of {name}", "measured", f"results/mult.json:designs.{name}.clock_period_ps")
        fact(f"{name}Area", nf(d["cell_area_um2"], 1), "µm²", f"cell area of {name}", "measured", f"results/mult.json:designs.{name}.cell_area_um2")
        fact(f"{name}Cells", n0(d["cells"]), "cells", f"cells of {name}", "measured", f"results/mult.json:designs.{name}.cells")
        fact(f"{name}E", n0(e), "fJ", f"energy per operation of {name}, {stim} operands", "measured", f"results/mult.json:designs.{name}.stimuli.{stim}.energy_vcd.per_operation_fj")
    m16 = M["mult_s16x16"]
    fact("multScaleE", n0(m16["stimuli"]["scale"]["energy_vcd"]["per_operation_fj"]), "fJ", "16 x 16 multiply on the operands of the real scale multiplies", "measured",
         "results/mult.json:designs.mult_s16x16.stimuli.scale.energy_vcd.per_operation_fj")
    k = m16["cells_by_kind"]
    fact("multFa", str(k["full_adder"]), "cells", "full-adder cells in the 16 x 16 multiplier", "measured", "results/mult.json:designs.mult_s16x16.cells_by_kind.full_adder")
    fact("multHa", str(k["half_adder"]), "cells", "half-adder cells in the 16 x 16 multiplier", "measured", "results/mult.json:designs.mult_s16x16.cells_by_kind.half_adder")
    assert m16["synthesis"]["booth_pass_ran"] is False and "kogge" in m16["synthesis"]["carry_lookahead_map"]
    fails = [r for r in m16["search"] if not r["closed"] and r["clock_period_ps"] < m16["clock_period_ps"]]
    f = max(fails, key=lambda r: r["clock_period_ps"])
    fact("multFailPs", n0(f["clock_period_ps"]), "ps", "nearest failing period of the 16 x 16 multiplier", "measured", "results/mult.json:designs.mult_s16x16.search")
    fact("multOverLane", n0(I["mult_energy_uniform"]["value"] / I["lane_R2_energy"]["value"]), "ratio", "16 x 16 multiply over one weight in R2, uniform operands", "arithmetic",
         "results/budget.json:predictions P35")
    fact("multScaleOverLane", n0(I["mult_energy_scale"]["value"] / I["lane_R2_energy"]["value"]), "ratio", "the same with the real scale operands", "arithmetic",
         "multScaleE / r2Energy")

    # ---- Hadamard unit
    hrows = []
    for n in (64, 256):
        d = H[f"fwht_n{n}"]
        assert d["timing_closed"] and d["route_drc_violations"] == 0
        g = d["stimuli"]["gaussian"]["energy_vcd"]
        hrows.append([f"Hadamard unit, N = {n}", n0(d["clock_period_ps"]), n0(d["cell_area_um2"]), n0(d["cells"]),
                      n0(g["per_add_or_subtract_fj"]), "Gaussian"])
        s = f"results/fwht.json:designs.fwht_n{n}"
        fact(f"h{n}Ps", n0(d["clock_period_ps"]), "ps", f"smallest closing period, N = {n}", "measured", s + ".clock_period_ps")
        fact(f"h{n}Area", n0(d["cell_area_um2"]), "µm²", f"cell area, N = {n}", "measured", s + ".cell_area_um2")
        fact(f"h{n}Cells", n0(d["cells"]), "cells", f"cells, N = {n}", "measured", s + ".cells")
        fact(f"h{n}Op", n0(g["per_add_or_subtract_fj"]), "fJ", f"energy per add or subtract, N = {n}, Gaussian inputs", "measured", s + ".stimuli.gaussian.energy_vcd.per_add_or_subtract_fj")
        fact(f"h{n}Tr", sig(g["per_transform_pj"], 3), "pJ", f"energy per transform, N = {n}", "measured", s + ".stimuli.gaussian.energy_vcd.per_transform_pj")
        fact(f"h{n}Pins", n0(d["signal_pins"]), "pins", f"signal pins, N = {n}", "counted", s + ".signal_pins")
        fact(f"h{n}Out", str(d["output_bits"]), "bits", f"register and output width, N = {n}", "counted", s + ".output_bits")
    fact("n64", "64", "", "transform size", "counted", "results/fwht.json:designs.fwht_n64.inputs")
    fact("n256", "256", "", "transform size", "counted", "results/fwht.json:designs.fwht_n256.inputs")
    fact("n1024", "1,024", "", "transform size the model uses", "counted", "results/workload.json:per_token.hadamard.block")
    fact("h1024Pins", n0(H["fwht_n1024"]["signal_pins"]), "pins", "signal pins, N = 1024", "counted", "results/fwht.json:designs.fwht_n1024.signal_pins")
    tb256 = H["fwht_n256"]["floorplan"]["tried_before"]
    m = re.search(r"pins \((\d+)\) exceeds maximum number of available positions \((\d+)\)", tb256[0]["result"])
    fact("h256Slots", n0(int(m.group(2))), "positions", "pin positions of the lane floorplan at N = 256", "measured", "results/fwht.json:designs.fwht_n256.floorplan.tried_before[0].result")
    fact("h256TryUtil", str(tb256[1]["core_utilization_percent"]), "%", "utilization of the larger floorplan tried at N = 256", "measured", "results/fwht.json:designs.fwht_n256.floorplan.tried_before[1]")
    rss = re.findall(r"anon-rss ([\d,]+) kB", tb256[1]["note"])
    fact("h256Rss", rss[-1], "kB", "resident memory of the router when it was killed, one thread", "measured", "results/fwht.json:designs.fwht_n256.floorplan.tried_before[1].note")
    assert "The machine has 15 GB and no swap" in fwht["flow"]["memory"]
    fact("machineGb", "15", "GB", "memory of the machine", "measured", "results/fwht.json:flow.memory")
    fact("h256Util", str(H["fwht_n256"]["floorplan"]["core_utilization_percent"]), "%", "utilization of the floorplan that routed at N = 256", "measured",
         "results/fwht.json:designs.fwht_n256.floorplan")
    fact("h256Side", nf(math.sqrt(H["fwht_n256"]["die_area_um2"]), 0), "µm", "side of the N = 256 die", "arithmetic", "sqrt(results/fwht.json:designs.fwht_n256.die_area_um2)")
    tb1024 = H["fwht_n1024"]["floorplan"]["tried_before"]
    m = re.search(r"pins \((\d+)\) exceeds maximum number of available positions \((\d+)\)", tb1024[0]["result"])
    fact("h1024Slots", n0(int(m.group(2))), "positions", "pin positions of the lane floorplan at N = 1024", "measured", "results/fwht.json:designs.fwht_n1024.floorplan.tried_before[0].result")
    fact("h1024Util", str(H["fwht_n1024"]["floorplan"]["core_utilization_percent"]), "%", "utilization of the N = 1024 attempt", "measured", "results/fwht.json:designs.fwht_n1024.floorplan")
    assert "3_4_place_resized" in H["fwht_n1024"]["failed"] and "limit 3600 s" in H["fwht_n1024"]["failed"]
    fact("h1024Limit", "3,600", "s", "time limit the N = 1024 run stopped at, in placement", "measured", "results/fwht.json:designs.fwht_n1024.failed")
    fact("h1024E", sig(I["fwht1024_energy"]["value"], 3), "fJ", "estimated energy per add or subtract at N = 1024", "estimated", "results/budget.json:inputs.fwht1024_energy")
    fact("h1024Pair", sig(I["fwht1024_area_per_pair"]["value"], 2), "µm²", "estimated cell area per add/subtract pair at N = 1024", "estimated", "results/budget.json:inputs.fwht1024_area_per_pair")
    fact("h1024Ps", n0(I["fwht1024_period"]["value"]), "ps", "estimated clock period at N = 1024", "estimated", "results/budget.json:inputs.fwht1024_period")
    fact("h64Pair", nf(I["fwht64_area_per_pair"]["value"], 1), "µm²", "cell area per pair, N = 64", "arithmetic", "results/budget.json:inputs.fwht64_area_per_pair")
    fact("h256Pair", nf(I["fwht256_area_per_pair"]["value"], 1), "µm²", "cell area per pair, N = 256", "arithmetic", "results/budget.json:inputs.fwht256_area_per_pair")
    fact("h1024Pairs", "512", "pairs", "add/subtract pairs of a folded unit at N = 1024", "arithmetic", "results/budget.json:inputs.fwht1024_pairs")
    fact("h64Pairs", "32", "pairs", "add/subtract pairs at N = 64", "counted", "results/fwht.json:designs.fwht_n64.add_subtract_pairs_in_hardware")

    # ---- the budget
    fr_ = bud["framing"]
    assert fr_["tokens_per_s"] == 1000 and fr_["context_tokens"] == 8192 and fr_["batch"] == 1
    fact("tokS", "1,000", "tok/s", "decode rate the budget is sized for (chosen)", "arithmetic", "results/budget.json:framing.tokens_per_s")
    fact("ctx", "8,192", "tokens", "context of the budget", "arithmetic", "results/budget.json:framing.context_tokens")

    def line(pt, sec, key):
        return next(r for r in B[pt][sec] if r["key"] == key)

    fact("lanesR1", str(line("D1", "time", "lanes")["value"]), "lanes", "R1 lanes for 1,000 tok/s", "arithmetic", "results/budget.json:points.D1.time.lanes")
    fact("clockD1", n0(line("D1", "time", "clock")["value"]), "MHz", "clock of R1", "arithmetic", "results/budget.json:points.D1.time.clock")
    fact("lanesD3", n0(line("D3", "time", "lanes")["value"]), "lanes", "fixed lanes: one per group a token multiplies (embedding table excluded)", "arithmetic",
         "results/budget.json:points.D3.time.lanes")
    fact("groupsAll", n0(W["groups"]), "groups", "groups of 128 ternary weights in the model file, embedding table included", "counted", "results/weights.json:bonsai25_27b.groups")
    import math as _m
    r2_lanes = _m.ceil(PT["weight_ops_upper_bound"] * 1000 * L["R2"]["clock_period_ps"] * 1e-12 / 128)
    assert r2_lanes == round(318 * 920 / 1590) or abs(r2_lanes - 318 * 920 / 1590) < 1.5
    fact("lanesR2", str(r2_lanes), "lanes", "lanes at R2's 920 ps for the same rate: ceil(weight terms x tok/s x period / 128); arithmetic, not a measured pipelined R1", "arithmetic",
         "results/workload.json:per_token.weight_ops_upper_bound; results/lane.json:designs.R2.clock_period_ps")
    kvs = next(x for x in B["D2"]["area"] if x["key"] == "sram_kv_state")
    kv_bytes = int(re.match(r"([\d,]+) B", kvs["formula"]).group(1).replace(",", ""))
    sram_b = I["w_streamed"]["value"] + I["w_embed_bytes"]["value"] + kv_bytes
    fact("d2SramGbit", n0(sram_b * 8 / 1e9), "Gbit", "SRAM bits D2 holds: weights and full-precision tensors, embedding table, KV cache and state", "arithmetic",
         "results/budget.json:inputs.w_streamed + w_embed_bytes + KV and state bytes (points.D2.area.sram_kv_state formula)")
    fact("nMult", n0(line("D1", "time", "n_mult")["value"]), "units", "16 x 16 multipliers for the scale multiplies", "arithmetic", "results/budget.json:points.D1.time.n_mult")
    fact("scalePerGroup", "5", "multiplies", "scale multiplies per group: 4 by activation-block scales, 1 by the weight scale", "counted", "results/workload.json:per_token.scale_multiplies_source")
    fact("stacks", str(line("D1", "time", "hbm_stacks")["value"]), "stacks", "HBM3E stacks for D1", "arithmetic", "results/budget.json:points.D1.time.hbm_stacks")
    fact("hbmNeed", nf(line("D1", "time", "hbm_bw_need")["value"], 2), "TB/s", "HBM bandwidth D1 needs", "arithmetic", "results/budget.json:points.D1.time.hbm_bw_need")
    fact("hbmStack", "1.2", "TB/s", "bandwidth of one HBM3E stack", "cited", "micron-hbm3e; results/budget.json:inputs.hbm_bw")
    assert I["hbm_pj_bit"]["value"] == 3.97 and "probably low" in I["hbm_pj_bit"]["name"]
    fact("hbmPj", "3.97", "pJ/bit", "HBM energy per bit, an HBM2 figure, probably low for HBM3E", "cited", "fgdram-micro2017; results/budget.json:inputs.hbm_pj_bit")
    fact("sramCell", "0.021", "µm²/bit", "SRAM bit cell, N5 high density (lower bound on SRAM area)", "cited", "tsmc-n5-sram-isscc2020; results/budget.json:inputs.sram_bitcell")
    fact("sramShipped", nf(I["sram_shipped"]["value"] / 1e6, 3), "MB/mm²", "SRAM density of Cerebras WSE-3 (on-die SRAM over die area, cores and fabric included)", "cited",
         "cerebras-wse3-hc2024; results/budget.json:inputs.sram_shipped")
    fact("wseGb", "44", "GB", "on-die SRAM of Cerebras WSE-3", "cited", "cerebras-wse3-hc2024")
    fact("wseArea", n0(I["wse3_area"]["value"]), "mm²", "silicon area of Cerebras WSE-3", "cited", "cerebras-wse3-hc2024; results/budget.json:inputs.wse3_area")
    fact("sramPj", "14", "pJ per 64 bits", "SRAM read energy, 7 nm, 1 MB array", "cited", "tpuv4i-isca2021; results/budget.json:inputs.sram_pj_64")
    fact("sramWord", "64", "bits", "access width of the cited SRAM read energy", "cited", "tpuv4i-isca2021; results/budget.json:inputs.sram_pj_64")
    fact("sramMb", "1", "MB", "array size of the SRAM read energy", "cited", "tpuv4i-isca2021; results/budget.json:inputs.sram_pj_64")
    fact("wireFj", nf(I["wire_pj_bit_mm"]["value"] * 1e3, 1), "fJ per bit per mm", "on-chip wire energy", "cited", "dally-cacm2022; results/budget.json:inputs.wire_pj_bit_mm")
    fact("wirePj64", "1.9", "pJ", "energy to move 64 bits 1 mm, as quoted", "cited", "dally-cacm2022")
    fact("wireLo", "20", "fJ per bit per mm", "low end of the range in Dally et al. 2018", "cited", "dally-vlsi2018")
    fact("wireHi", "40", "fJ per bit per mm", "high end of that range", "cited", "dally-vlsi2018")
    fact("reticle", "858", "mm²", "one exposure field, 26 mm x 33 mm", "cited", "asml-nxe3600d; results/budget.json:inputs.reticle")
    fact("reticleW", "26", "mm", "exposure field width", "cited", "asml-nxe3600d")
    fact("reticleH", "33", "mm", "exposure field height", "cited", "asml-nxe3600d")
    fact("embedMb", n0(I["w_embed_bytes"]["value"] / 1e6), "MB", "bytes of the token embedding table (PTQ1_0), stored and looked up", "counted", "results/budget.json:inputs.w_embed_bytes")
    fact("embedW", nf(p["ternary_embedding"] / 1e9, 2), "billion", "weights of the embedding table", "counted", "results/workload.json:params.ternary_embedding")
    cfg = wl["config"]
    assert cfg["full_interval"] == 4 and len(cfg["full_blocks"]) == 16
    fact("blocks", str(cfg["blocks"]), "blocks", "blocks of the model", "counted", "results/workload.json:config.blocks")
    fact("fullBlocks", str(len(cfg["full_blocks"])), "blocks", "full-attention blocks, every fourth", "counted", "results/workload.json:config.full_blocks")
    fact("linBlocks", str(cfg["blocks"] - len(cfg["full_blocks"])), "blocks", "Gated DeltaNet linear-attention blocks", "counted", "results/workload.json:config")
    fact("qHeads", str(cfg["heads"]), "heads", "query heads of a full-attention block", "counted", "results/workload.json:config.heads")
    fact("kvHeads", str(cfg["kv_heads"]), "heads", "key-value heads of a full-attention block", "counted", "results/workload.json:config.kv_heads")
    fact("headDim", str(cfg["head_dim"]), "", "head dimension, full attention", "counted", "results/workload.json:config.head_dim")
    fact("linK", str(cfg["linear_key_heads"]), "heads", "key heads of a DeltaNet block", "counted", "results/workload.json:config.linear_key_heads")
    fact("linV", str(cfg["linear_value_heads"]), "heads", "value heads of a DeltaNet block", "counted", "results/workload.json:config.linear_value_heads")
    fact("linDim", str(cfg["linear_head_dim"]), "", "head dimension, DeltaNet", "counted", "results/workload.json:config.linear_head_dim")
    fact("hidden", n0(cfg["hidden"]), "", "hidden size", "counted", "results/workload.json:config.hidden")
    fact("ffn", n0(cfg["inter"]), "", "feed-forward inner size", "counted", "results/workload.json:config.inter")
    fact("share4044", pct(W["zeros_per_group"]["share_40_to_44"], 1), "%", "share of groups holding 40 to 44 zeros", "counted", "results/weights.json:bonsai25_27b.zeros_per_group.share_40_to_44")
    fact("groups42Round", pct(W["zeros_per_group"]["share_at_mode"], 0), "%", "share of groups holding exactly 42 zeros, rounded", "counted", "results/weights.json:bonsai25_27b.zeros_per_group.share_at_mode")
    assert W["zeros_per_group"]["share_above_mode"] == 0.0
    fact("fullPrecM", nf(p["full_precision"] / 1e6, 1), "million", "parameters kept in full precision", "counted", "results/workload.json:params.full_precision")

    # Precision per line, the rule of the table note: a line gets the significant figures of its least precise
    # input. Measured lane, multiplier and MAC values: 3. HBM, 3.97 pJ/bit: 3. SRAM read, 14 pJ: 2. SRAM area at the
    # WSE-3 density (44 GB): 2. Wire energy (1.9 pJ per 64 bits per mm): 2. Leakage of the fixed lanes (0.39 to 0.41
    # uW, predictive kit): 2. The Hadamard lines are estimated: 1.
    EN = [  # key(s), label, evidence, precision per point (D1, D2, D3)
        (("lanes",), "Ternary lanes (D3: registers included)", "measured × counted", (3, 3, 3)),
        (("scale_block", "scale_group"), "Scale multiplies", "measured × counted", (3, 3, 3)),
        (("hadamard",), "Hadamard transforms", "estimated", (1, 1, 1)),
        (("attention",), "Attention MACs", "measured × counted", (3, 3, 3)),
        (("state",), "DeltaNet state multiplies", "measured × counted", (3, 3, 3)),
        (("mem_weights",), "Memory: weights (D3: full-precision tensors only)", "cited × counted", (3, 2, 2)),
        (("mem_kv",), "Memory: KV cache", "cited × counted", (3, 2, 2)),
        (("mem_state",), "Memory: DeltaNet state", "cited × counted", (3, 2, 2)),
        (("dist_weights",), "Wires: weights to the lanes", "cited × counted", (2, 2, 2)),
        (("dist_act",), "Wires: activations to the lanes", "cited × counted", (2, 2, 2)),
        (("dist_kv_state",), "Wires: KV cache and state to the MACs", "cited × counted", (2, 2, 2)),
        (("lane_leak",), "Fixed lanes leaking while idle", "measured, adjusted × counted", (2, 2, 2)),
    ]
    e = {pt: {r["key"]: r["value"] for r in B[pt]["energy"]} for pt in B}
    erows = []
    for keys, label, ev, prec in EN:
        row = [label]
        for i, pt in enumerate(("D1", "D2", "D3")):
            v = [e[pt][k] for k in keys if k in e[pt]]
            row.append(sig(sum(v), prec[i]) if v else "")
        row.append(ev)
        erows.append(row)
    # the embedding row read is below a microjoule per token in all three; it is in the totals, not shown as a line
    assert all(e[pt]["mem_embed"] < 1e-4 for pt in B)
    tot = {pt: B[pt]["energy_total"]["value"] for pt in B}
    fact("eD1", sig(tot["D1"], 3), "mJ/token", "D1 energy per token (HBM at its lower bound)", "arithmetic", "results/budget.json:points.D1.energy_total")
    fact("eD2", sig(tot["D2"], 2), "mJ/token", "D2 energy per token (SRAM read and wire energies have two figures)", "arithmetic", "results/budget.json:points.D2.energy_total")
    fact("eD3", sig(tot["D3"], 2), "mJ/token", "D3 energy per token (leakage has two figures)", "arithmetic", "results/budget.json:points.D3.energy_total")
    erows.append(["Total", sig(tot["D1"], 3), sig(tot["D2"], 2), sig(tot["D3"], 2), "sum of the lines"])
    fact("d1Weights", sig(e["D1"]["mem_weights"], 3), "mJ/token", "D1: HBM reading the weights", "arithmetic", "results/budget.json:points.D1.energy.mem_weights")
    fact("kvD1", sig(e["D1"]["mem_kv"] + e["D1"]["mem_state"], 3), "mJ/token", "D1: KV cache and state in HBM", "arithmetic", "mem_kv + mem_state")
    fact("d1Logic", sig(B["D1"]["power_w"]["on_logic_dies"], 3), "mJ/token", "D1: energy counted on the logic die", "arithmetic", "results/budget.json:points.D1.power_w.on_logic_dies")
    ch = bud["checks"]
    fact("d1HbmW", n0(ch["D1"]["power_in_hbm_w"]), "W", "HBM power at 1,000 tok/s, part of it in the PHY on the logic die", "arithmetic", "results/budget.json:checks.D1.power_in_hbm_w")
    fact("d1Density", sig(ch["D1"]["power_density_w_per_mm2"], 2), "W/mm²", "D1 power over counted cell area", "arithmetic", "results/budget.json:checks.D1.power_density_w_per_mm2")
    fact("densityFlag", "1", "W/mm²", "power density the study flags; an unsourced assumption", "arithmetic", "results/budget.json:checks.power_density_limit_w_per_mm2")
    fact("d2Read", sig(e["D2"]["mem_weights"], 2), "mJ/token", "D2: reading the weights from SRAM", "arithmetic", "results/budget.json:points.D2.energy.mem_weights")
    g2 = {r["key"]: r["value"] for r in B["D2"]["geometry"]}
    fact("tileMb", nf(g2["tile_bytes"] / 1e6, 1), "MB", "SRAM tile per lane in D2", "arithmetic", "results/budget.json:points.D2.geometry.tile_bytes")
    fact("tileSide", sig(g2["tile_side"], 2), "mm", "side of a tile at the WSE-3 density", "arithmetic", "results/budget.json:points.D2.geometry.tile_side")
    fact("tileDist", sig(g2["weight_distance"], 2), "mm", "distance a weight bit travels: half a tile side", "arithmetic", "results/budget.json:points.D2.geometry.weight_distance")
    fact("d2WireW", sig(e["D2"]["dist_weights"], 2), "mJ/token", "D2: wires from the SRAM to the lanes", "arithmetic", "results/budget.json:points.D2.energy.dist_weights")
    fact("d2WireA", sig(e["D2"]["dist_act"], 2), "mJ/token", "D2: activation broadcast to the lanes", "arithmetic", "results/budget.json:points.D2.energy.dist_act")
    fact("d2WireKv", sig(e["D2"]["dist_kv_state"], 2), "mJ/token", "D2: KV cache and state to the MAC units", "arithmetic", "results/budget.json:points.D2.energy.dist_kv_state")
    fact("actValues", nf(I["w_act_values"]["value"] / 1e6, 2), "million", "activation values a token broadcasts to the lanes", "counted", "results/budget.json:inputs.w_act_values")
    fact("d3Lanes", sig(e["D3"]["lanes"], 3), "mJ/token", "D3: switching energy of the fixed lanes, registers included as measured", "arithmetic", "results/budget.json:points.D3.energy.lanes")
    ll = line("D3", "energy", "lane_leak")
    fact("d3Leak", sig(ll["value"], 2), "W", "idle leakage of the fixed lanes without registers, at any rate; per token at 1,000 tok/s the same number in mJ", "arithmetic",
         "results/budget.json:checks.D3.leak_w; points.D3.energy.lane_leak")
    assert abs(ch["D3"]["leak_w"] - ll["value"]) < 0.1
    fact("d3LeakMeas", sig(ch["D3"]["leak_as_measured_w"], 2), "W", "the same with the lanes as laid out", "arithmetic", "results/budget.json:checks.D3.leak_as_measured_w")
    fact("d3LeakPct", pct(ll["value"] / tot["D3"]), "%", "leakage share of D3's energy at 1,000 tok/s", "arithmetic", "lane_leak / energy_total")
    fact("leakNoReg", n0(float(re.search(r"x ([\d.]+) nW", ll["formula"]).group(1))), "nW", "leakage of one fixed lane without registers (measured leakage x area share)", "arithmetic",
         "results/budget.json:points.D3.energy.lane_leak.formula")
    fact("busyNs", nf(max(d["clock_period_ps"] for d in F) / 1e3, 1), "ns", "time a fixed lane is busy per token (one clock)", "arithmetic", "results/budget.json:points.D3.time.duty")
    fact("tokMs", "1", "ms", "time between tokens at 1,000 tok/s", "arithmetic", "1 / tokS")
    al = line("D3", "area", "lanes")
    fact("fNoRegArea", n0(al["value"] / line("D3", "time", "lanes")["value"] * 1e6), "µm²", "mean fixed-lane cell area without registers (cell minus sequential area)", "arithmetic",
         "results/budget.json:points.D3.area.lanes")
    fact("sumRegMm2", sig(ch["D3"]["sum_registers_mm2"], 2), "mm²", "area the sum registers would add to D3", "arithmetic", "results/budget.json:checks.D3.sum_registers_mm2")
    fact("diesSum", str(ch["D3"]["dies_with_sum_registers"]), "dies", "D3 dies with sum registers added", "arithmetic", "results/budget.json:checks.D3.dies_with_sum_registers")

    AR = [
        ("lanes", "Ternary lanes (D3: without registers)", "measured × counted (D3: adjusted)", (3, 3, 3)),
        ("hadamard", "Hadamard unit", "estimated", (1, 1, 1)),
        ("mult", "Scale multipliers", "measured × counted", (3, 3, 3)),
        ("mac", "MAC units", "measured × counted", (3, 3, 3)),
        ("sram_weights", "SRAM: weights (D3: full-precision tensors only)", "cited × counted", (2, 2, 2)),
        ("sram_embed", "SRAM: embedding table", "cited × counted", (2, 2, 2)),
        ("sram_kv_state", "SRAM: KV cache and state", "cited × counted", (2, 2, 2)),
    ]
    arows = []
    for key, label, ev, prec in AR:
        row = [label]
        for i, pt in enumerate(("D1", "D2", "D3")):
            r = next((x for x in B[pt]["area"] if x["key"] == key), None)
            row.append("" if r is None else sig(r["value"], prec[i]))
        row.append(ev)
        arows.append(row)
    at = {pt: B[pt]["area_total"]["value"] for pt in B}
    fact("aD1", sig(at["D1"], 3), "mm²", "D1 cell area on the logic die", "arithmetic", "results/budget.json:points.D1.area_total")
    fact("aD2", sig(at["D2"], 2), "mm²", "D2 area, SRAM at the WSE-3 density", "arithmetic", "results/budget.json:points.D2.area_total")
    fact("aD3", sig(at["D3"], 3), "mm²", "D3 area, lanes without registers", "arithmetic", "results/budget.json:points.D3.area_total")
    arows.append(["Total", sig(at["D1"], 3), sig(at["D2"], 2), sig(at["D3"], 3), "sum of the lines"])
    fact("aD2Low", sig(B["D2"]["area_lower_bound"]["value"], 2), "mm²", "D2 area with SRAM at bit cells only", "arithmetic", "results/budget.json:points.D2.area_lower_bound")
    fact("d2SramW", sig(line("D2", "area", "sram_weights")["value"], 2), "mm²", "D2 SRAM for the weights at the WSE-3 density", "arithmetic", "results/budget.json:points.D2.area.sram_weights")
    fact("diesD1", str(ch["D1"]["dies"]), "dies", "D1 logic dies", "arithmetic", "results/budget.json:checks.D1.dies")
    fact("diesD2", str(ch["D2"]["dies"]), "dies", "D2 dies, SRAM at the WSE-3 density", "arithmetic", "results/budget.json:checks.D2.dies")
    fact("diesD2Low", str(ch["D2"]["dies_lower_bound"]), "dies", "D2 dies, SRAM at bit cells only", "arithmetic", "results/budget.json:checks.D2.dies_lower_bound")
    fact("diesD3", str(ch["D3"]["dies"]), "dies", "D3 dies, lanes without registers", "arithmetic", "results/budget.json:checks.D3.dies")
    fact("diesD3Low", str(ch["D3"]["dies_lower_bound"]), "dies", "D3 dies, SRAM at bit cells only", "arithmetic", "results/budget.json:checks.D3.dies_lower_bound")
    fact("diesD3Meas", str(ch["D3"]["dies_as_measured"]), "dies", "D3 dies with the lanes as laid out", "arithmetic", "results/budget.json:checks.D3.dies_as_measured")
    fact("d2OverWse", nf(at["D2"] / I["wse3_area"]["value"], 2), "ratio", "D2 area over the WSE-3 silicon", "arithmetic", "aD2 / wseArea")
    fact("d3OverWse", nf(at["D3"] / I["wse3_area"]["value"], 1), "ratio", "D3 area over the WSE-3 silicon", "arithmetic", "aD3 / wseArea")
    est = {pt: B[pt]["estimated_share"] for pt in B}
    fact("estEnergyMax", pct(max(v["energy"] for v in est.values()), 2), "%", "largest share of an energy total that rests on the N = 1024 estimate", "arithmetic",
         "results/budget.json:points.*.estimated_share.energy")
    fact("estAreaD1", pct(est["D1"]["area"], 1), "%", "share of D1's area that rests on the estimate", "arithmetic", "results/budget.json:points.D1.estimated_share.area")
    wi = bud["what_ifs"]
    w624 = next(w for w in wi if "6.24" in w["what"])
    w673 = next(w for w in wi if "6.73" in w["what"])
    wmac = next(w for w in wi if "macro density" in w["what"])
    wcen = next(w for w in wi if "one place" in w["what"])
    fact("wiHbmPj", "6.24", "pJ/bit", "HBM4 at 4.8 Gb/s per pin in the Olgun et al. model", "cited", "ayna-hbm-2026")
    fact("wiHbmE", sig(w624["what_if"], 3), "mJ/token", "D1 total with 6.24 pJ/bit", "arithmetic", "results/budget.json:what_ifs (6.24)")
    fact("wiHbmPj2", "6.73", "pJ/bit", "HBM4 at 8.0 Gb/s per pin, which the paper puts within 0.1% of HBM3E at 6.4 Gb/s", "cited", "ayna-hbm-2026")
    fact("wiHbmE2", sig(w673["what_if"], 3), "mJ/token", "D1 total with 6.73 pJ/bit", "arithmetic", "results/budget.json:what_ifs (6.73)")
    fact("pin48", "4.8", "Gb/s", "pin rate of the 6.24 pJ/bit figure", "cited", "ayna-hbm-2026")
    fact("pin80", "8.0", "Gb/s", "pin rate of the 6.73 pJ/bit figure", "cited", "ayna-hbm-2026")
    fact("pin64", "6.4", "Gb/s", "HBM3E pin rate the paper compares with", "cited", "ayna-hbm-2026")
    fact("pinPct", "0.1", "%", "difference the paper gives between the two", "cited", "ayna-hbm-2026")
    fact("wiMacro", "38.1", "Mbit/mm²", "SRAM macro density with periphery, TSMC N2", "cited", "tsmc-n2-sram-isscc2025")
    fact("wiMacroDies", str(wmac["dies_what_if"]), "dies", "D2 dies at that density", "arithmetic", "results/budget.json:what_ifs (macro density)")
    fact("wiMacroA", sig(wmac["what_if"], 2), "mm²", "D2 area at that density", "arithmetic", "results/budget.json:what_ifs (macro density).what_if")
    fact("wiCenDist", sig(25.8, 3), "mm", "distance a weight travels with all lanes in one place: a third of the side of the square holding the weights", "arithmetic",
         "results/budget.json:what_ifs (one place).what")
    assert "25.8 mm" in wcen["what"]
    fact("wiCenWire", sig(wcen["what_if"], 2), "mJ/token", "D2 weight wires with all lanes in one place", "arithmetic", "results/budget.json:what_ifs (one place).what_if")
    fact("wiCenTot", sig(wcen["total_what_if"], 2), "mJ/token", "D2 total with all lanes in one place", "arithmetic", "results/budget.json:what_ifs (one place).total_what_if")
    bt = {(r["point"], r["batch"]): r for r in bud["batching"]["rows"]}
    fact("b8D1", sig(bt[("D1", 8)]["energy_total"], 3), "mJ/token", "D1 at batch 8", "arithmetic", "results/budget.json:batching")
    fact("b32D1", sig(bt[("D1", 32)]["energy_total"], 3), "mJ/token", "D1 at batch 32", "arithmetic", "results/budget.json:batching")
    fact("b8D2", sig(bt[("D2", 8)]["energy_total"], 2), "mJ/token", "D2 at batch 8", "arithmetic", "results/budget.json:batching")
    fact("b32D2", sig(bt[("D2", 32)]["energy_total"], 2), "mJ/token", "D2 at batch 32", "arithmetic", "results/budget.json:batching")
    fact("batch8", "8", "requests", "batch size of the first batching what-if", "arithmetic", "results/budget.json:batching")
    fact("batch32", "32", "requests", "batch size of the second", "arithmetic", "results/budget.json:batching")
    fact("sramRatio", "six", "", "D2 holds about six times the SRAM bytes of D3", "arithmetic", "docs/02_budget.md section 8 (SRAM leakage)")

    # bars of Figure 3, mJ per token
    bars = []
    for i, pt in enumerate(("D1", "D2", "D3")):
        x = e[pt]
        hi = 3 if pt == "D1" else 2
        arith = x["lanes"] + x["scale_block"] + x["scale_group"] + x["hadamard"] + x["attention"] + x["state"]
        mem = x["mem_weights"] + x["mem_embed"]
        kv = x["mem_kv"] + x["mem_state"]
        wire = x.get("dist_weights", 0.0) + x.get("dist_act", 0.0) + x.get("dist_kv_state", 0.0)
        leak = x.get("lane_leak", 0.0)
        bars.append({"pt": pt, "vals": [round(arith, 4), round(mem, 4), round(kv, 4), round(wire, 4), round(leak, 4)],
                     "shown": [sig(arith, 3), sig(mem, hi), sig(kv, hi), sig(wire, 2) if wire else "", sig(leak, 2) if leak else ""],
                     "total": sig(tot[pt], hi)})
    fact("arithD1", sig(e["D1"]["lanes"] + e["D1"]["scale_block"] + e["D1"]["scale_group"] + e["D1"]["hadamard"] + e["D1"]["attention"] + e["D1"]["state"], 3), "mJ/token",
         "arithmetic energy of D1 and D2 (lanes, scale, Hadamard, attention, state)", "arithmetic", "sum of results/budget.json:points.D1.energy lines")

    # ---- predictions
    P = bud["predictions"]["tested"]
    inside = [x for x in P if x["verdict"] == "inside"]
    fact("predTested", str(len(P)), "predictions", "frozen predictions this work can test", "arithmetic", "results/budget.json:predictions.tested")
    fact("predInside", str(len(inside)), "predictions", "of those, inside their range", "arithmetic", "results/budget.json:predictions.tested[].verdict")
    fact("predFrozen", "24 November 2026", "", "date the predictions were frozen", "arithmetic", "results/predictions.json:frozen_on")
    assert js("results/predictions.json")["frozen_on"] == "2026-11-24"
    fact("predAll", str(js("results/predictions.json")["total"]), "predictions", "predictions frozen in all", "counted", "results/predictions.json:total")
    SHORT = {
        "P22": ("Share of arithmetic energy not in the ternary lanes", 2),
        "P23": ("Context at which attention energy equals ternary energy, tokens", 2),
        "P24": ("DeltaNet state share of arithmetic energy", 2),
        "P25": ("Hadamard share of arithmetic energy", 2),
        "P28": ("Fixed lane area over reloadable lane area", 2),
        "P29": ("Weights as logic, million per mm²", 3),
        "P30": ("Area of D2 over area of D3", 2),
        "P31": ("Dies in D2", 1),
        "P32": ("Reloadable lane, fJ per weight", 2),
        "P33": ("Fixed lane, fJ per weight", 2),
        "P34": ("Reloadable lane, smallest clock period, ps", 2),
        "P35": ("16 × 16 multiply over one ternary weight", 2),
    }

    def g(v):
        return n0(v) if v >= 1000 else f"{v:g}"

    prows = []
    for x in P:
        label, prec = SHORT[x["id"]]
        verdict = x["verdict"] + (" (estimated)" if x.get("depends_on_estimate", False) else "")
        prows.append([x["id"], label, f"{g(x['central'])} ({g(x['low'])} to {g(x['high'])})", sig(x["obtained"], prec), verdict])
    pv = {x["id"]: x for x in P}
    assert [x["id"] for x in P if x.get("depends_on_estimate", False)] == ["P25"]
    fact("predEstimated", str(sum(x.get("depends_on_estimate", False) for x in P)), "predictions", "verdicts that rest on the N = 1024 estimate", "arithmetic", "results/budget.json:predictions.tested[].depends_on_estimate")
    fact("p29", sig(pv["P29"]["obtained"], 3), "million weights/mm²", "weights per mm² as logic: 128 / mean fixed-lane area", "arithmetic", "results/budget.json:predictions P29")
    fact("p29NoReg", sig(pv["P29"]["also"]["without input registers"], 2), "million weights/mm²", "the same without the lanes' registers", "arithmetic", "results/budget.json:predictions P29.also")
    fact("p29Central", "35", "million weights/mm²", "central value of the prediction", "arithmetic", "results/budget.json:predictions P29.central")
    fact("p29Low", "15", "million weights/mm²", "low end of the prediction", "arithmetic", "results/budget.json:predictions P29.low")
    fact("p29High", "70", "million weights/mm²", "high end of the prediction", "arithmetic", "results/budget.json:predictions P29.high")
    fact("p29Times", sig(pv["P29"]["central"] / pv["P29"]["obtained"], 2), "ratio", "central prediction over the measured density", "arithmetic", "p29Central / p29")
    fact("p25", sig(pv["P25"]["obtained"] * 100, 2), "%", "Hadamard share of arithmetic energy, obtained", "estimated", "results/budget.json:predictions P25")
    fact("p25Low", "0.3", "%", "low end of the prediction", "arithmetic", "results/budget.json:predictions P25.low")
    fact("p31Central", "6", "dies", "central prediction for D2", "arithmetic", "results/budget.json:predictions P31.central")
    fact("p31Low", "3", "dies", "low end", "arithmetic", "results/budget.json:predictions P31.low")
    fact("p31High", "10", "dies", "high end", "arithmetic", "results/budget.json:predictions P31.high")
    fact("p30Central", "3", "ratio", "central prediction of D2 area over D3 area", "arithmetic", "results/budget.json:predictions P30.central")
    fact("p30Low", "1.5", "ratio", "low end", "arithmetic", "results/budget.json:predictions P30.low")
    fact("p30", sig(pv["P30"]["obtained"], 2), "ratio", "obtained", "estimated", "results/budget.json:predictions P30")
    fact("p23", sig(pv["P23"]["obtained"], 2), "tokens", "context at which attention energy equals lane energy (R1)", "arithmetic", "results/budget.json:predictions P23")
    fact("perWeightUm2", nf(sum(fa) / 8 / 128, 2), "µm²", "cell area per weight in a fixed lane", "arithmetic", "fAreaMean / 128")
    fact("nzWeightUm2", nf(sum(fa) / 8 / 86, 1), "µm²", "cell area per non-zero weight in a fixed lane (86 inputs)", "arithmetic", "fAreaMean / 86")

    fact("realMeanAbs", nf(r2["real_activations"]["mean_abs"], 1), "", "mean magnitude of the int8 activations from the model run, as they drive R2", "measured",
         "results/lane.json:designs.R2.real_activations.mean_abs")
    fact("synMeanAbs", nf(lv["stimulus"]["synthetic_activations"]["mean_abs"], 1), "", "mean magnitude of the synthetic int8 activations of the checks", "measured",
         "results/lane_verify.json:stimulus.synthetic_activations.mean_abs")
    fact("realZeroPct", pct(r2["real_activations"]["zero_share"], 1), "%", "share of zeros among the activations from the model run", "measured",
         "results/lane.json:designs.R2.real_activations.zero_share")
    fact("synZeroPct", pct(lv["stimulus"]["synthetic_activations"]["share_zero"], 1), "%", "share of zeros among the synthetic activations of the checks", "measured",
         "results/lane_verify.json:stimulus.synthetic_activations.share_zero")
    prereg = show("data/preregistration.yaml")
    assert "The Inkling design held about 6 Gbit per die" in prereg
    fact("p31BasisGbit", "6", "Gbit", "SRAM per die of the Inkling design, the basis of prediction P31", "arithmetic", "data/preregistration.yaml P31.basis")
    fact("hadOverLane", n0(I["fwht1024_energy"]["value"] / I["lane_R1_energy"]["value"]), "ratio", "estimated Hadamard add or subtract over one weight term in R1", "estimated",
         "h1024E / r1Energy")

    eq = [d.get("flow_equivalence_check_passed") for src_ in (L, M, H) for d in src_.values() if d.get("timing_closed")]
    assert eq and all(eq)
    fact("eqDesigns", str(len(eq)), "designs", "routed designs whose flow equivalence check passed: synthesized netlist against final routed netlist, and before against after timing repair", "measured",
         "results/lane.json, mult.json, fwht.json:designs.*.flow_equivalence_check_passed; flow/power.py (4_rsz_lec_check.log, 6_final_lec_check.log)")
    src_act = js("data/activations/adder_prompt.source.json")
    fact("dumpMb", n0(src_act["dump_bytes"] / 1e6), "MB", "size of the full activation dump, not kept", "measured", "data/activations/adder_prompt.source.json:dump_bytes")
    csv_rows = len(show("data/activations/adder_prompt.activations.csv").strip().splitlines()) - 1
    assert csv_rows == src_act["tensors"] == 401
    fact("csvRows", str(csv_rows), "rows", "rows of the committed summary CSV, one per tensor", "counted", "data/activations/adder_prompt.activations.csv")

    # for the research account at the head of the page
    fact("d1OverD2", n0(tot["D1"] / tot["D2"]), "ratio", "D1 energy per token over D2 energy per token", "arithmetic", "points.D1.energy_total / points.D2.energy_total")
    fact("laneAreaMm2", sig(line("D1", "area", "lanes")["value"], 3), "mm²", "cell area of the 318 R1 lanes for 1,000 tok/s", "arithmetic", "results/budget.json:points.D1.area.lanes")
    fact("ptqBits", nf(st["ternary_bits_per_weight"], 2), "bits", "bits per ternary weight in PTQ1_0", "counted", "results/workload.json:storage.packings.PTQ1_0.ternary_bits_per_weight")
    fact("pq2Bits", nf(wl["storage"]["packings"]["PQ2_0"]["ternary_bits_per_weight"], 3), "bits", "bits per ternary weight with two-bit codes (PQ2_0)", "counted",
         "results/workload.json:storage.packings.PQ2_0.ternary_bits_per_weight")

    # ---- the picture (rendered from the routed R2 run at 920 ps; that run's report gives 2.17 ps slack)
    fact("r2DieSide", nf(math.sqrt(r2["die_area_um2"]), 1), "µm", "side of R2's square die", "arithmetic", "sqrt(results/lane.json:designs.R2.die_area_um2)")
    fact("r2Pins", n0(r2["pins"]), "pins", "pins of R2", "measured", "results/lane.json:designs.R2.pins")

    D = {f["key"]: f["value"] for f in FACTS}
    D["commit"] = commit
    D["multRows"] = mrows + hrows
    D["energyRows"] = erows
    D["areaRows"] = arows
    D["predRows"] = prows
    D["bars"] = bars
    D["ticks"] = ["0", "50", "100", "150", "200"]  # axis of Figure 3, mJ per token
    D["kinds"] = ["arithmetic", "memory: weights", "memory: KV cache and state", "on-chip wires", "leakage"]
    D["laneRows"] = [[n, n0(L[n]["clock_period_ps"]), n0(L[n]["clock_search"]["nearest_failing_period_ps"]), nf(L[n]["setup_slack_ps"], 1), n0(L[n]["cell_area_um2"]), n0(L[n]["sequential_cells"]),
                      nf(L[n]["energy_vcd_real"]["per_weight_fj"], 1), nf(L[n]["power_vcd_real_w"]["leakage"] * 1e6, 2),
                      f"{L[n]['weights']['tensor'].replace('.weight', '')}, row {L[n]['weights']['row']}, group {L[n]['weights']['group']}" if n.startswith("F") else
                      ("two-bit codes" if n == "R2" else "PTQ1_0 bytes")]
                     for n in ["R2", "R1"] + [f"F{i}" for i in range(8)]]
    OUT_TS.parent.mkdir(parents=True, exist_ok=True)
    OUT_TS.write_text(
        f"/* Generated by scripts/export_bonsai_note.py from Aercrist/bonsai27-core-study at {commit}.\n"
        "   Every number on the page comes from here. Do not edit by hand: regenerate.\n"
        "   docs/studies/bonsai-note-factsheet.md says where each one comes from. */\n\n"
        "export const D = " + json.dumps(D, indent=2, ensure_ascii=False) + " as const;\n"
    )
    rows = ["# Fact sheet of the technical note on the Ternary Bonsai lane", "",
            f"One row per number in the note, generated by `scripts/export_bonsai_note.py` from the committed files of",
            f"`Aercrist/bonsai27-core-study` at `{commit}`. Table rows on the page (lanes, units, budget lines,",
            "predictions) are generated from the same files; their sources are the result paths named in the rows below.", "",
            "Evidence classes: measured (placed and routed on ASAP7 and reported by the tools, power from zero-delay",
            "gate-level simulation of the routed netlist, and the counts of the simulation checks), counted (from the",
            "headers or weights of the model files), cited (a published constant, key in the study's docs/sources.md),",
            "arithmetic (computed from other rows; formula or source given), estimated (rests on the Hadamard unit at",
            "N = 1024, which was not laid out).", "",
            "| key | value | meaning | evidence | source |", "|---|---|---|---|---|"]
    for f in FACTS:
        unit = (" " + f["unit"]) if f["unit"] else ""
        cells = [f["key"], f["value"] + unit, f["meaning"], f["klass"], f["source"]]
        rows.append("| " + " | ".join(c.replace("|", "\\|") for c in cells) + " |")
    OUT_MD.write_text("\n".join(rows) + "\n")
    by: dict[str, int] = {}
    for f in FACTS:
        by[f["klass"]] = by.get(f["klass"], 0) + 1
    print(f"{len(FACTS)} facts -> {OUT_TS.relative_to(SITE)}, {OUT_MD.relative_to(SITE)} (study at {commit})")
    print(", ".join(f"{k}: {v}" for k, v in sorted(by.items())))
    return 0


if __name__ == "__main__":
    sys.exit(main())
