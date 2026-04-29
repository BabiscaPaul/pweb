# ITCH 5.0 Feed Handler — Implementation Plan

## Context

We're building a C++ command-line tool that parses a 10GB Nasdaq ITCH 5.0 binary file (268M messages from Jan 30, 2019), reconstructs order books for all ~8000 stocks, benchmarks performance, and outputs CSV time series data for analysis.

This is Paul's bachelor thesis at TU Cluj. The emphasis is on learning modern C++ and understanding low-latency systems.

## What We're Building

One executable (`itch_handler`) that:
1. Memory-maps the 10GB file
2. Parses all 268M binary messages
3. Maintains per-symbol order books
4. Outputs benchmark stats (throughput, latency per message)
5. Outputs CSV files (BBO history, trades) for post-processing with Python

## Implementation Steps (in order)

### Step 1: Project skeleton + mmap reader
**Files:** `CMakeLists.txt`, `src/main.cpp`, `src/mmap_reader.h`

- Clean up existing main.cpp (remove the debug print loop)
- Extract mmap logic into a reusable `MmapReader` class
- MmapReader opens file, mmaps it, exposes `data()` pointer and `size()`
- RAII: munmap in destructor

**Milestone:** Compiles, opens the file, prints file size.

---

### Step 2: Message structs
**Files:** `src/messages.h`

- Define packed structs for each message type we care about:
  - `AddOrder` ('A', 36 bytes)
  - `AddOrderMPID` ('F', 40 bytes)  
  - `OrderExecuted` ('E', 31 bytes)
  - `OrderExecutedWithPrice` ('C', 36 bytes)
  - `OrderCancel` ('X', 23 bytes)
  - `OrderDelete` ('D', 19 bytes)
  - `OrderReplace` ('U', 35 bytes)
  - `Trade` ('P', 44 bytes)
- Endian conversion helpers (big-endian → host)
- Timestamp helper (6-byte field → uint64_t nanoseconds)
- Price helper (uint32_t with 4 implied decimals → double or keep as int)

**Milestone:** Can cast raw bytes to a struct and read fields correctly.

---

### Step 3: Parser loop
**Files:** `src/itch_parser.h`

- Walk the mmap'd buffer message by message
- Read 2-byte length prefix, identify message type
- Switch on type, cast pointer to the right struct
- For now: just count messages by type, print summary

**Milestone:** Correctly counts all 268M messages. Output matches our Python count.

---

### Step 4: Order book engine
**Files:** `src/order_book.h`

- `Order` struct: reference number, side, price, remaining quantity, stock locate
- `OrderBook` per symbol: sorted price levels, each level has total quantity
- Order lookup: `std::unordered_map<uint64_t, Order>` (order_ref → Order)
- Handle all 6 operations:
  - Add: insert into map + add to price level
  - Execute: reduce qty, remove if zero
  - Cancel: reduce qty, remove if zero
  - Delete: remove entirely
  - Replace: delete old, add new
- Method to get BBO (best bid, best ask)

**Milestone:** Process all messages, print BBO for AAPL at end of day.

---

### Step 5: CSV output
**Files:** `src/csv_writer.h`, modify `src/main.cpp`

- Read a `symbols.txt` file at startup (one symbol per line) to decide which stocks get CSV output
  - Default: S&P 500 constituents. Can swap for a smaller list during testing.
  - The order book engine still processes ALL stocks (needed for correct benchmarking).
  - Only CSV writing is filtered.
- Two output files:
  - `bbo_history.csv` — one row per BBO change:
    `timestamp, symbol, best_bid_price, best_bid_qty, best_ask_price, best_ask_qty, spread`
  - `trades.csv` — one row per trade execution:
    `timestamp, symbol, price, quantity`
- After each order book modification for a tracked symbol, check if BBO changed. If yes, write a row.
- On trade/execution messages for tracked symbols, write to trades.csv.

**Milestone:** CSV files generated. Can open in Python/Excel and see price movement.

---

### Step 6: Benchmarking
**Files:** `src/main.cpp` (benchmark mode logic)

- Time the full parse+orderbook pipeline with `std::chrono::steady_clock`
- Report: total messages, wall clock time, throughput (msgs/sec), avg latency per msg
- Price levels stored in `std::map<uint32_t, PriceLevel>` (sorted by price, O(log n) insert/lookup)
- Order lookup via `std::unordered_map<uint64_t, Order>` (O(1) by order reference number)

**Milestone:** Benchmark numbers printed. Throughput in tens of millions msgs/sec.

---

### Step 7: Python analysis scripts
**Files:** `analysis/plot.py`, `analysis/requirements.txt`

- Read bbo_history.csv and trades.csv with pandas
- Generate charts: BBO over time, spread over time, trade volume per minute
- Save as PNG for thesis

**Milestone:** Charts ready for the thesis paper.

---

## File Structure

```
itch-feed-handler/
├── CMakeLists.txt
├── run.sh
├── src/
│   ├── main.cpp           # CLI entry point
│   ├── mmap_reader.h      # Memory-mapped file reader
│   ├── messages.h         # Packed structs + endian helpers
│   ├── itch_parser.h      # Message loop + dispatch
│   ├── order_book.h       # Order book engine
│   └── csv_writer.h       # BBO/trade CSV output
├── analysis/
│   ├── plot.py            # Chart generation
│   └── requirements.txt   # pandas, matplotlib
└── data/                  # symlink to ITCH files
```

Header-only (.h) files for the core — keeps it simple, no separate .cpp compilation units to manage at this stage.

## Verification

After each step, we verify:
1. **Step 1-3:** Message count matches: Python script counted 597,530 Add Orders in first 50MB. Full file count should be consistent.
2. **Step 4:** AAPL closing BBO should be verifiable against public records for Jan 30, 2019.
3. **Step 5:** CSV data plotted in Python should show AAPL trading in the ~$165-$167 range (actual closing price was ~$165.25 that day).
4. **Step 6:** Throughput should be in the tens of millions msgs/sec range.
