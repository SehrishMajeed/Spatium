# Research plan

## Question

Can grammar-constrained decoding improve the reliability of small pretrained LLM floor plans without additional model training?

## Comparison

- A: normal decoding.
- B: the same LLM with a GBNF grammar applied during decoding.
- Hold prompt format, model/version/quantization, hardware, token budget, sampling settings, paired seeds, validator, and rendering eligibility constant.
- Do not repair one mode in the primary comparison. Retain failed, truncated, invalid, and timed-out attempts.

## Planned measures

Syntax validity, spatial validity, all objectively defined requirements met, render success, error/timeout rates, inference time, end-to-end time, and qualitative failure cases. Denominators use all attempts. Hypothetical values are never results.

## Planned benchmark

Separate 5–10 development prompts from the frozen final benchmark. The current proposal is 30 prompts across easy/medium/hard difficulty × 3 paired seeds × 2 modes = 180 attempts. Feasibility, expected requirements, room counts, adjacency, entrance, and open-plan semantics must be frozen before final runs. Any reduction requires transparent justification.

## Claim boundary

Spatium is a simplified adaptation inspired by *Unified Vector Floorplan Generation via Markup Representation*. It does not reproduce the authors' trained model or exact FML grammar, and it does not claim a novel invention, proven superiority, publication-quality evidence, or professional architectural correctness.
