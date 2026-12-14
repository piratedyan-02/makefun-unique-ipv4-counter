[![make.fun](https://make.fun/badge/u-bryanphan-fastest-unique-ipv4-counter-ce355077.svg)](https://make.fun/bounty/u-bryanphan-fastest-unique-ipv4-counter-ce355077)
[![Rank](https://make.fun/badge/u-bryanphan-fastest-unique-ipv4-counter-ce355077/piratedyan-02/makefun-unique-ipv4-counter/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-unique-ipv4-counter-ce355077)
[![Reward](https://make.fun/badge/u-bryanphan-fastest-unique-ipv4-counter-ce355077/piratedyan-02/makefun-unique-ipv4-counter/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-unique-ipv4-counter-ce355077)

# Fastest Unique IPv4 Counter

Entry for the make.fun bounty **"Fastest Unique IPv4 Counter"**
($5, https://make.fun/bounty/u-bryanphan-fastest-unique-ipv4-counter-ce355077),
by @piratedyan-02.

A single Node program (`main.mjs`, standard library only). It reads IPv4
addresses from stdin, one per line (empty lines ignored), and prints the
number of distinct addresses followed by a newline.

Speed: the whole input is read at once and parsed byte-by-byte into
32-bit integers — no string splitting or per-line allocation — then
inserted into a custom open-addressing hash table backed by a
`Uint32Array` (keys stored as `ip + 1`, so 0 marks an empty slot;
255.255.255.255 is counted via a flag). Local benchmarks on 2M lines:
~0.55 s with ~2M unique addresses (JS `Set` ~1.2 s, native typed-array
sort ~0.55 s) and ~0.29 s duplicate-heavy (`Set` ~0.25 s, sort ~0.41 s).

Verified: the public sample prints `3`; empty input prints `0`;
255.255.255.255, 0.0.0.0, blank lines, CRLF, and a missing trailing
newline all handled; counts match a `Set` reference on random inputs.

## Run

```sh
node main.mjs < sample.txt
# prints e.g. "3"
```
