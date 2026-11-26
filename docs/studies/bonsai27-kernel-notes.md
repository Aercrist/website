# Kernel notes: Ternary Bonsai 2.5 27B in PrismML llama.cpp `prism-b12178-03ec600`

Working note, private. A reading agent wrote this from the fork's source on 2026-11-24.
Status: NOT verified. It becomes trusted only when the NumPy re-implementation (WP2) matches the
runtime's logits. Metadata values it could not see are in `data/bonsai25_27b/*.meta.json` of the
study repo (rope sections [11, 11, 10, 0], freq_base 1e7, eps 1e-6, `gdn_v_grouped` true,
`sign_mode` explicit, 401 folded weights, none of them in block 64).

## Reference arithmetic for one decoded token: Ternary Bonsai 2.5 27B (`qwen35`) in PrismML llama.cpp `prism-b12178-03ec600`

All paths below are relative to `/home/user/prismml-eng/llama.cpp`. Every claim is cited to the code; anything I could not settle from the code is listed at the end. I did not read the GGUF itself, so its metadata values (eps, rope sections, freq_base, `gdn_v_grouped`, sign mode, which weights are folded) are not checked here.

---

### 1. Block formats

**Structs** (`ggml/src/ggml-common.h:192-233`):
```c
#define QK2_0 64           typedef struct { ggml_half d; uint8_t qs[QK2_0/4]; } block_q2_0;       // 18 B
#define QK_PQ2_0 128       typedef struct { ggml_half d; uint8_t qs[QK_PQ2_0/4]; } block_pq2_0;   // 34 B
#define QK_PTQ1_0 128
typedef struct {
    uint8_t qs[(QK_PTQ1_0 - 4*QK_PTQ1_0/64)/5]; // 24 B, 5 trits per byte -> 120 values
    uint8_t qh[QK_PTQ1_0/64];                   //  2 B, 4 trits per byte ->   8 values
    ggml_half d;                                // scale
} block_ptq1_0;                                 // 28 B
```
- **Scale position.** In Q2_0 and PQ2_0 the FP16 scale is at byte 0. In PTQ1_0 it is the last field, at byte offset 26.

**Q2_0 / PQ2_0 decode** (`ggml/src/ggml-quants.c:547-552`):
```c
const uint8_t q = (x[i].qs[byte_index] >> bit_offset) & 0x03;  // byte j/4, bits 2*(j%4)
// 00=-1, 01=0, 10=+1, 11=+2
y[i*qk + j] = ((int)q - 1) * d;
```
- Element j sits in byte j/4. Lowest bits hold the lowest element.
- Code 3 means +2. The quantizer clamps to [-1, 2] (`ggml-quants.c:135-142`), so a ternary file just never uses code 3.

**PTQ1_0 decode** (`ggml-quants.c:2283`, `2339-2363`):
- `ptq1_0_stages = {32,16,8}`. For 24-byte `qs`, the 32 stage is skipped.
- Trit n of a byte is `((uint8)(b*3^n) * 3) >> 8`. Codes are 0 → -1, 1 → 0, 2 → +1. Trit n=0 is the most significant (first-encoded) trit.
```c
uint8_t q = x[i].qs[j + m] * pow3[n];      // mod 256
int16_t xi = ((uint16_t) q * 3) >> 8;
*y++ = (float) (xi - 1) * d;
```
- **Element order inside a block** (also stated at `ggml-cpu/arch/x86/quants.c:643-645`):
  - element 16·n + m ← trit n of `qs[m]`, for m < 16 (elements 0..79)
  - element 80 + 8·n + m ← trit n of `qs[16+m]` (elements 80..119)
  - element 120 + 2·n + h ← trit n of `qh[h]`, for n < 4
- The encoder stores `ceil(v*256/243)` (`ggml-quants.c:2312`). The `qh` bytes get an extra ×3, so their first value lands in the top trit (`ggml-quants.c:2326-2328`).

**Group axis.** Groups run along each row's `ne[0]`, which is the input dimension. `quantize_ptq1_0` quantizes row by row over `n_per_row` (`ggml-quants.c:2371-2374`). Weights are created as `{n_embd, out}` (`src/models/qwen35.cpp:83-96`). So: per output row, over the input dimension.

---

### 2. CPU matmul for PTQ1_0 / PQ2_0

**Type traits** (`ggml/src/ggml-cpu/ggml-cpu.c:241-255`):
- PQ2_0: `vec_dot = ggml_vec_dot_pq2_0_q8_K`, `vec_dot_type = GGML_TYPE_Q8_K`.
- PTQ1_0: `ggml_vec_dot_ptq1_0_q8_0`, `GGML_TYPE_Q8_0`. `nrows = 2` with ARM i8mm, otherwise 1.
- If a PQ2_0 row length is not a multiple of 256, it falls back to Q8_0 (`ggml-cpu.c:1197-1213`). All of this model's widths (5120, 6144, 17408) are multiples of 256.

**Activation quantization.** Activations are quantized from F32 by `from_float` (`ggml-cpu.c:1380-1424`).
- **Q8_0** (32 values, fp16 d). Reference version (`ggml-quants.c:366-374`):
  ```c
  const float d = amax / ((1 << 7) - 1);
  const float id = d ? 1.0f/d : 0.0f;
  y[i].d = GGML_FP32_TO_FP16(d);
  y[i].qs[j] = roundf(x0);   // x0 = x*id
  ```
  The x86 AVX version instead uses `id = 127.f/maxScalar` and `_mm256_round_ps(_MM_ROUND_NEAREST)`, which rounds half to even (`ggml-cpu/arch/x86/quants.c:331-346`).
  Either way, the integers are computed with the FP32 id, but the dot uses the FP16-rounded d.
- **Q8_K** (256 values, **float32** d, which can be negative). `quantize_row_q8_K` is just the reference function (`x86/quants.c:505-506`; `ggml-quants.c:3041-3053`):
  ```c
  const float iscale = -127.f/max;      // max = signed value of largest |x|
  int v = nearest_int(iscale*x[j]); y[i].qs[j] = MIN(127, v);
  y[i].d = 1/iscale;
  ```

**Generic reference kernels to mirror:**
- **PTQ1_0:** `ggml_vec_dot_ptq1_0_q8_0_generic` (`ggml-cpu/quants.c:289-351`). It decodes to int8, then per 32-element sub-block:
  ```c
  sumi_block += (int) q[k*32 + b] * (int) yb->qs[b];
  sumi += d1 * sumi_block;          // d1 = fp16 Q8_0 scale
  ...
  sumf += d0 * sumi;                // d0 = fp16 weight scale
  ```
- **PQ2_0:** `ggml_vec_dot_pq2_0_q8_K_generic` (`quants.c:1472-1500`). One int32 sum per 128-weight block, against half of a Q8_K block:
  ```c
  sumf += (GGML_CPU_FP16_TO_FP32(x[i].d) * yb->d) * (float) sumi;
  ```

**Fast paths.** None of these change the integer math. They change float grouping and summation order.
- AVX-512/AVX2 PTQ1_0 forms `d0*d1` first and FMA-accumulates `cvt(int)*(d0*d1)` in vector lanes, then reduces horizontally (`x86/quants.c:699-705`, `736-741`). The generic version computes `d0*Σ(d1*int)`.
- PQ2_0 can be routed elsewhere:
  - llamafile `tinyBLAS_PQ2K_AVX` (`llamafile/sgemm.cpp:4393-4398`). Its comment claims it is bit-identical to `ggml_vec_dot_pq2_0_q8_K` (`sgemm.cpp:3871`).
  - Repacked 4-row `block_pq2_0x4` kernels: with AVX-512 VNNI these use **Q8_0** activations; with AArch64 NEON they use Q8_K (`ggml-cpu/repack.cpp:5550-5563`).
  - So on an AVX-512-VNNI host, PQ2_0 activations are quantized per 32 values, not per 256.
- Tiled K-quant kernels do not apply to these types (`tiled/tiled.cpp:616-630`).
- Final outputs are F32.

---

### 3. Hadamard rotation

**Loading** (`src/llama-model.cpp`):
- Transform must be `normalized-sylvester-walsh-hadamard` on axis `input-last-dimension` (`:2120-2124`).
- Folding identity (`:2183-2184`):
  ```c
  // a folded weight W_f = W*D*H ...  W*x = W_f*(H*(D*x)): the graph applies D, then H, to the matmul input
  ```
- Foldable weight kinds (`:2186-2193`): `attn_q/k/v/qkv/gate/output`, `ffn_gate/up/down`, `ssm_out`, `nextn.draft_head`, `output.weight`.
  - Not foldable: `ssm_alpha`, `ssm_beta`, and `nextn.eh_proj`. These always see primal-basis activations.
- The rotation matrix is ±1/√n with entries `(-1)^popcount(row&col)` (`:2346-2356`). Signs are an F32 vector per input width (`:2389-2404`).

**Graph** (`src/llama-graph.cpp:1684-1713`, used by `build_lora_mm` at `:1720`):
```c
if (ggml_tensor * x = res->get_hdmd_input(cur, t.rot)) return x;    // shared
if (t.perm_rep > 1) { reshape(hd,nk,rep) -> permute(0,2,1,3) -> cont }  // tiled -> grouped
if (t.signs) x = ggml_mul(ctx0, x, t.signs);
x = llama_mul_mat_hadamard(ctx0, x, t.rot);
```
- **Order:** permute → sign → H → weight matmul.
- **Sharing.** The cache is keyed on (input tensor, rotation) (`src/llama-graph.h:1048`). Consumers of the same input share one transform:
  - `attn_qkv` + `attn_gate`
  - `attn_q`, `attn_k`, `attn_v`
  - `ffn_up` + `ffn_gate` (both read `cur`, `llama-graph.cpp:2048,2070`)
- **`gdn_v_grouped`** (`src/llama-model.h:690-699`; `llama-model.cpp:2416-2417`):
  - `perm_hd = n_in/ssm_dt_rank = 128`, `perm_nk = ssm_n_group = 16`, `perm_rep = 3`.
  - Feature hd + 128·(k + 16·r) moves to hd + 128·(r + 3·k).
- **`token_embd` inverse** (`llama-graph.cpp:2795-2803`; also `build_embd_rows` `:2676-2692`, MTP `qwen35.cpp:749-756`): row lookup, then **H first, then signs**: `h = s ⊙ (H z)`.
- `llama_mul_mat_hadamard` reshapes to `[n, ne0/n, …]` and issues a MUL_MAT tagged `GGML_HINT_SRC0_IS_HADAMARD` (`src/llama-impl.h:57-76`).

**CPU kernel.** The CPU computes this with a dedicated FWHT, not a matmul (`ggml-cpu.c:1314-1318` → `ggml_compute_forward_fwht`, `ops.cpp:12809-12883`).
- Input F32 or F16, output F32. The rotation matrix contents are ignored; the matrix is only used under `--use-ref`.
- The 1/√n scale is applied **before** the butterflies. Butterfly stride goes len = 1, 2, 4, …, which gives natural Sylvester order.
```c
dst_row[j] = ggml_fwht_load(src_row[j]) * scale;   // scale = 1/sqrtf(n)
dst_row[i + j] = u + v;  dst_row[i + len + j] = u - v;
```
- The SIMD passes compute `u - v` as `FMA(u, v, -1)`, which gives the same result as plain subtraction.

---

### 4. Gated DeltaNet block (one decode step)

Source: `src/models/qwen35.cpp:424-617`, with the fused CPU kernel at `ggml/src/ggml-cpu/ops.cpp:11426-11597`. Shapes: dk = dv = 128, 16 k-heads, 48 v-heads. The order below is the order a re-implementation must follow.

1. `x = RMSNorm(h)·attn_norm` (`:206`).
2. `qkv = W_qkv·x` (10240), `z = W_gate·x` (6144) (`:322,326`). Both are Hadamard-folded and share one transform.
3. `β_raw = W_beta·x` and `α = W_alpha·x` (48 each, F32, not rotated) (`:447,456`).
4. **Conv1d (kernel 4).**
   - The input is `concat(conv_state[3,10240], qkvᵀ)` along time (`delta-net-base.cpp:468-474`). The last 3 columns are written back as the new state (`:482-498`).
   - Output per channel: `y[c] = Σ_{i=0..3} in[i,c]·w[i,c]`, with i=3 the current token. Summed in float (`ops.cpp:10279-10284`).
   - Then SiLU on all 10240 channels (`qwen35.cpp:531`).
5. **Split** (`:541-557`):
   - q = channels [0, 2048), 16 heads × 128
   - k = [2048, 4096)
   - v = [4096, 10240), 48 heads in **tiled** order. The converter reorders v-heads grouped → tiled (`conversion/qwen.py:465-475,618-627`).
6. **L2 normalization of q and k** (`qwen35.cpp:575`; `ops.cpp:4606-4610`). Sum is accumulated in double, eps = `f_norm_rms_eps`:
   ```c
   const float scale = 1.0f/fmaxf(sqrtf(sum), eps);
   ```
7. **Gates.** `ssm_a` already holds `-exp(A_log)` (`conversion/qwen.py:405-406`). With F32 `ssm_dt`/`ssm_a` on CPU, the kernel uses the raw-gate path (`qwen35.cpp:465-471`; `ops.cpp:11544-11548`):
   ```c
   beta_val = 1.0f / (1.0f + expf(-beta_val));
   const float x = g0 + raw_dt_bias[iv1];
   g0 = raw_a[iv1] * ((x > 20.0f) ? x : logf(1.0f + expf(x)));
   ```
8. **Recurrence**, per value head h, using key head `h % 16` (`ops.cpp:11512-11513`). State storage is `s[j*128+i] = S[i][j]` (i = key index, j = value index) (`:11563-11583`):
   ```c
   ggml_vec_scale_f32(S_v*S_v, s_out, expf(g0));          // S *= exp(g)
   delta[j] = (v_d[j] - dot(S[:,j], k)) * beta_val;
   S[:,j] += k * delta[j];                                // ggml_vec_mad_f32
   attn_data[j] = dot(S[:,j], q) * scale;                 // scale = 1/sqrtf(128)
   ```
   - The fused path is the default (`llama-context.cpp:341-342`).
   - The non-fused fallback scales q by 1/√128 *before* the update instead (`delta-net-base.cpp:316-318`).
9. **State storage.** F32, `[128,128,48]` per layer = 786,432 floats. It lives in the recurrent memory `s_l`; conv state `r_l` is `[3·10240]`, also F32 (`llama-model.cpp:3214-3215`; `llama-hparams.cpp:229,260`).
10. **Output gating.** `o = RMSNorm_128(o_h)·ssm_norm` (no +1 on this weight), then `·silu(z_h)` via `ggml_swiglu_split(z, normed)` (`qwen35.cpp:337-340,606`). Then reshape to 6144.
11. **Output projection.** `out = W_ssm_out·[gdn_v_grouped permute → signs → H](o)` (`:613`).

---

### 5. Full-attention block

Source: `src/models/qwen35.cpp:343-422`.
- **Q and gate interleave per head.** `attn_q` gives 12288 = 24 heads × [256 query | 256 gate]. These are views with stride 512 and offset 0 or 256 (`:364-366`, `:378-382`).
- **Norms.** `attn_q_norm` and `attn_k_norm` are RMSNorm over 256 per head (`:370,375`).
- **RoPE.** `ggml_rope_multi` with type IMROPE (`llama-model.cpp:3703-3708`).
  - The CPU kernel uses NEOX pairing (i, i+32) on the first 64 dimensions. The other 192 are copied unchanged (`ops.cpp:6558-6575`).
  - `theta_scale = freq_base^(-2/64)` (`:6491`).
  - For text tokens all three position components equal `pos` (`qwen35.cpp:662-666`).
- **Scale.** `kq_scale = 1/√256` (`:405`).
- **GQA.** Grouped mapping: q head h reads kv head h/6 (`ops.cpp:9079-9084`).
- **Output.** `cur = attn · sigmoid(gate)`, then `attn_output` (6144 → 5120) (`:412-418`).

**KV cache dtype.** Default is f16/f16 (`common/common.h:361-362`). Flash attention defaults to `AUTO` (`common.h:519`).
- **CPU flash-attention kernel** (`ops.cpp:9043-9157`):
  - Q is converted to K's `vec_dot_type`: f16 for an f16 cache, Q8_0 for q8_0 or q4_0.
  - Scores come from that type's integer/f16 vec_dot.
  - Softmax is online, in fp32.
  - **With an F16 V cache, the V accumulator itself is FP16** (`ggml_vec_mad_f16` into `VKQ16`, `:9119-9133`). Quantized V is dequantized to F32 and accumulated in F32.
- **Hadamard rotation of a quantized cache** (`src/llama-kv-cache.cpp:328-358`; `llama-graph.cpp:3337-3344,3387-3389`):
  - Applies when K or V is quantized and `LLAMA_ATTN_ROT_DISABLE` is not set.
  - Q and K are multiplied by a Hadamard of size `n_rot_k`. It starts at 64 and doubles while 2·`n_rot_k` divides `n_embd_head_k_all`; I did not verify `n_embd_head_k_all`, but if it equals head_dim 256, this gives 256.
  - V is multiplied by a 64-block Hadamard. The attention output gets the same 64-block Hadamard again (it is self-inverse).
- **Quantizers.** Cache writes use `quantize_row_q4_0_ref` (`d = max/-8`, `MIN(15,(int8_t)(x*id+8.5f))`, `ggml-quants.c:210-220`). Q8_0 uses the AVX path on x86.

---

### 6. MLP, norms, residuals

Layer structure (`qwen35.cpp:204-248`):
```
h1 = h + Mixer(RMSNorm(h)·attn_norm)
h2 = h1 + FFN(RMSNorm(h1)·post_attention_norm)
```
- **FFN** (`llama-graph.cpp:2048-2113`): `up = W_up·x`, `gate = W_gate·x` (shared Hadamard input). Then `ggml_swiglu_split(gate, up)`: **SiLU applies to gate**. Then `ffn_down`.
- **SiLU implementation.** The SIMD path uses the `ggml_v_silu`/`ggml_v_expf` approximations; the scalar tail uses `ggml_silu_f32` (`ggml-cpu/vec.cpp:421-459`).
- **RMSNorm** (`ops.cpp:4237-4255`): sum of squares in double, `scale = 1/sqrtf(mean+eps)`, then `·w`. Eps is `qwen35.attention.layer_norm_rms_epsilon` (`qwen35.cpp:7`).
- **Norm weights already include +1.** The converter adds 1 to every `*norm.weight` except `linear_attn.norm` (`conversion/qwen.py:411-412`). The runtime multiplies directly.
- **Head.** `RMSNorm·output_norm` → `h_nextn` → `output.weight` (folded) (`qwen35.cpp:287-310`).

---

### 7. MTP draft head and speculative decoding

**Draft graph** (`qwen35.cpp:706-955`, `graph_mtp`):
```
e   = enorm(H·emb(tok))
hn  = hnorm(h_in)
cur = eh_proj · concat(e, hn)          // embedding FIRST; eh_proj not Hadamard-folded
then a full-attention block (+ FFN) with block 64's weights
then shared_head_norm (else output_norm)
then output.weight (unless shared_head_head or a draft_head is present)
```
- **Where `h_in` comes from:**
  - Step 0: the target's `h_nextn`, i.e. the **final hidden state after output_norm** (`qwen35.cpp:287-290`; `common/speculative.cpp:3070-3076,3380`). Position p+1 pairs `h_p` with `x_{p+1}` (`:2479`).
  - Later steps: the MTP's own post-`shared_head_norm` row (`:3267,3339-3340`).
- **Number of draft passes.** Up to `n_max` sequential `llama_process` calls per step.
  - Default `n_max` = 3, or 2 on CUDA (`common.h:331,335`).
  - The first decode also carries the deferred "catch-up" rows: the accepted tokens, with no logits (`:3190-3202`).
- **Draft sampler.** `top_k=10` followed by `dist` (`:2611-2616`).
  - The drafted token is `cur_p->data[0].id`, i.e. the argmax (`:3286`).
  - Drafting stops when `cur_p->data[0].p < p_min` (`:3297`). That probability is renormalized **within the top 10**.
  - Default `p_min` = 0.0 (`common.h:340`). Draft sampling is greedy unless `--spec-draft-sampling probabilistic` (`common.h:350`).
- **Verify pass.** One target decode of `[id_last, d1..dn]` with n+1 output rows (`server-context.cpp:4892`, `spec_i_batch.size()==n_draft+1`).
- **Acceptance** (`common/sampling.cpp:962-983`): the target samples with its full chain at each row and accepts while `draft[i] == sampled`, plus one bonus token.
- **Options.** `--spec-type draft-mtp` selects this driver (`speculative.cpp:176`); `--spec-draft-n-max` sets n_max; `--spec-draft-p-min` sets the confidence cutoff.
- **Counters.** Server `timings.draft_n` and `draft_n_accepted` (`server-common.cpp:156-159`), incremented at `server-context.cpp:3866,4977`.

---

### 8. Sampling

- **Defaults from the file.** Read from `general.sampling.*` (`common/common.cpp:1146`).
- **Chain order** (`common.h:267-277`; `sampling.cpp:521-608`):
  1. logit_bias (suppress tokens, only if any)
  2. penalties, DRY, top_n_sigma — no-ops at defaults
  3. **top_k(20)**
  4. typical — no-op
  5. **top_p(0.95)**
  6. **min_p(0.05)**
  7. XTC — no-op
  8. **temp(1.0)**
  9. **dist**
- **Where softmax happens.** There is no full-vocabulary softmax.
  - `top_p` calls `llama_sampler_softmax_impl` over the 20 survivors (float exps, float sum) (`llama-sampler.cpp:1563`, `294-320`).
  - `min_p` works on logits: keeps `logit >= max + logf(p)` (`:1771-1776`).
  - `temp` divides logits (`:289-291`).
  - `dist` recomputes the softmax over the survivors (float exp, **double** sum) and draws `rnd*sum` with a `std::uniform_real_distribution<double>` (`:1180-1206`).

---

### 9. KV-cache 4-bit path: `--kv-mean-center`

- The bias file is a GGUF of F32 tensors `kv_bar.blk.N.k` with n_embd_head_k·n_head_kv elements (`llama-kv-cache.cpp:1608-1631`).
- It requires a Q4_0 K cache (`:1530-1539`). It is refused if its recorded `kv_mean_center.k_rot` does not match whether K rotation is active (`:1547-1567`).
- **Where it enters.** In `cpy_k`, `k_cur - k_bar` is computed **after** RoPE and the K Hadamard, immediately before Q4_0 quantization on write (`:1419-1425`). Nothing in the read path changes (softmax-invariant, `docs/kv-mean-center.md`).
- Hybrid models are supported (`llama-context.cpp:523-524`).

---

### 10. `llama-bench`

- Defaults: `n_prompt` 512, `n_gen` 128, `n_batch` 2048, `n_ubatch` 512 (`tools/llama-bench/llama-bench.cpp:387-392`).
- **Timed region** (`:2487-2516`): only `test_prompt` and/or `test_gen`. Memory clear, warmup and depth prefill are outside it.
- **pp512/pp2048:** random tokens in `min(n_batch, remaining)` chunks, each one `llama_process`, with a single sync at the end (`:2182-2197`). The logits pointer is null; that it outputs the last token only is my inference from upstream behaviour, not checked here.
- **tg128:** 128 single-token decodes, each with logits, each followed by `llama_synchronize`. The next token is `std::rand()`, so **no sampling** is timed (`:2213-2222`).
- No speculative or MTP option appears in llama-bench (grep found no hits).

---

### Details that would break a re-implementation if missed

- PTQ1_0 trits are not in element order: 16·n+m / 80+8·n+m / 120+2·n+h. The scale is the **last** 2 bytes of the block.
- Q8_0 activation integers use the fp32 id, but the dot uses the fp16-rounded d. x86 rounds half to even and uses `127/amax`; the reference uses `roundf` and `1/(amax/127)`.
- On a generic or AVX2 CPU, PQ2_0 uses Q8_K: one **fp32, signed** scale per 256 values, `iscale=-127/max`. On AVX-512-VNNI the repack path uses Q8_0 instead.
- The FWHT applies 1/√1024 before the butterflies and ignores the stored matrix. Order is perm → signs → H. The embedding inverse is H, **then** signs.
- One Hadamard transform is shared per (input, rotation): attn_qkv+attn_gate, attn_q/k/v, ffn_up+ffn_gate.
- `ssm_alpha`, `ssm_beta` and `eh_proj` take un-rotated input.
- GDN v-heads, z, α, β, A and dt are in **tiled** order: value head h uses key head h%16. `gdn_v_grouped` permutes back to grouped order only for `ssm_out`.
- The 1/√128 GDN scale is applied to the output in the fused kernel. Softplus has a threshold at 20. `ssm_a` is already `-exp(A_log)`.
- L2 norm is `x/max(‖x‖, eps)`, not `x/sqrt(‖x‖²+eps)`.
- Q and gate are interleaved per head (512-wide chunks). The gate goes through a sigmoid.
- RoPE rotates only dims 0-63, NEOX pairs (i, i+32).
- With an f16 V cache, the CPU FA accumulator is fp16. A quantized K/V cache adds Hadamard rotations of Q/K (n_rot_k, 256 if `n_embd_head_k_all` is 256) and V (64).
- Norm weights already include +1, except `ssm_norm`. The MTP `h` input is the **post-output_norm** hidden state, and the concat order is [embedding, hidden].

---

### Not found / uncertain

- **GGUF metadata values** (not read): rope sections, freq_base, rms eps, `prism.hadamard.sign_mode`/widths, `gdn_v_grouped`, and the folded-weight list (e.g. whether blk.64's attn weights are folded). Which tensors are PQ2_0 vs PTQ1_0 is also not established.
- **IMROPE sections.** The claim that RoPE equals plain NEOX holds only if `3*sections[k]` covers all 32 sectors. Otherwise the `theta_e` branch uses position 0 (`ops.cpp:6371-6380`).
- **`n_embd_head_k_all`** (hence `n_rot_k`) was not traced.
- **Flash-attention AUTO resolution, and the KV-split/partials decode path:** not traced.
- **`ggml_vec_dot_f32` accumulation precision** (double in generic, float in SIMD) affects GDN rounding. I did not trace which variant a given build uses.
- **SIMD `expf`/`silu` approximations** were not inspected line by line.
- **`docs` in `bonsai-demo`** were not consulted.
