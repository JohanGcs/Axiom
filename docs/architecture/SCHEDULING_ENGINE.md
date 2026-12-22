# Smart Planner — Algorithm Specification

## 1. Scope and guarantees

Pure TypeScript module. Version 1 is a deterministic greedy scheduler with feasibility checks, not optimal combinatorial solver. It proposes new time blocks within 1–7 local calendar days. It does not alter commitments, manual blocks, protected time, existing approved blocks, Google records or task status. The user reviews and explicitly applies; rejection leaves calendar unchanged. Future replacement of approved blocks needs explicit unlock and separate change design.

## 2. Contracts

```ts
type Priority = "urgent" | "high" | "normal" | "low";
type Interval = { startMs: number; endMs: number }; // UTC instants, [start,end)
type TaskInput = {
  id: string;
  status: "todo" | "in_progress" | "done" | "archived";
  priority: Priority;
  dueLimitMs: number | null; // converted from date/date-time
  remainingMin: number | null; // confirmed estimate, not focus time
  splittable: boolean;
  minSessionMin: number;
  preferredEnergy?: "high" | "normal" | "low";
};
type PlanInput = {
  nowMs: number; // injected, rounded up to minute when scheduling starts
  startLocalDate: string;
  days: number;
  timezone: string;
  revision: number;
  tasks: TaskInput[];
  availableWindows: Interval[]; // expanded by timezone-aware adapter
  occupied: Interval[]; // fixed/protected/existing blocks, incl. busy external
  existingTaskBlocks: Array<Interval & {taskId: string}>;
  bufferMin: number;
  maxDailyNewMinutes?: number;
  energyWindows?: Array<Interval & {level: "high" | "normal" | "low"}>;
};
type ReasonCode =
  | "EARLIEST_DEADLINE" | "HIGH_PRIORITY" | "PREFERRED_WINDOW"
  | "NO_ESTIMATE" | "DEADLINE_PASSED" | "NO_CAPACITY"
  | "MIN_SESSION_UNFIT" | "OUTSIDE_HORIZON" | "ALREADY_COVERED"
  | "PARTIALLY_SCHEDULED";
type PlanResult = {
  algorithmVersion: string;
  baseRevision: number;
  blocks: Array<Interval & {taskId: string; reason: ReasonCode}>;
  unallocated: Array<{taskId: string; minutes: number | null; reason: ReasonCode}>;
  summary: {availableMin: number; plannedNewMin: number; unallocatedKnownMin: number};
};
```

Illustrative interface; validate before coding and don't leak provider-specific fields. Timezone expansion performed outside pure allocator with injectable timezone-aware adapter. For local date due, exclusive end is next local midnight; date-time explicit is latest finishing instant. Block can end exactly at deadline. Convert DST ambiguous times by requiring explicit choice or consistent documented earlier/later disambiguation in UI; nonexistent local times error instead of silently shifting. Store instants.

## 3. Hard constraints

H1. Every proposed interval has end > start, duration integer minutes and is inside horizon and available windows, not in past.
H2. No proposed overlap with occupied union or another proposed block; use half-open intervals.
H3. Never mutate existing blocks; protected time and buffer forbidden.
H4. Block end ≤ deadline when it exists. Overdue tasks cannot be assigned silently beyond deadline; report DEADLINE_PASSED.
H5. Per-task total proposed + valid existing future coverage ≤ confirmed remaining estimate (except existing overbooked is diagnostic, not edited).
H6. Non-splittable: assign whole unallocated duration in one slot or zero. Splittable: each proposed fragment ≥ minimum session; if total residual duration is below minimum, one short final session is permitted only as explicitly documented exception (never split residual further). Avoid producing a remainder below minimum by choosing earlier fragment smaller when possible.
H7. If daily new-minute limit set, proposed minutes per local day ≤ limit. Respect user-configured buffer and all-day events.
H8. Exclude done/archived; unknown estimate → no allocation. No task dependencies in v1.
H9. No non-finite values, invalid ranges, horizon >7, >100 eligible tasks, or negative buffers. Fail request with validation error if limits exceeded; don't silently truncate.

## 4. Preferences

Soft ranking: earliest deadline first (null last), then higher priority, then stable task ID. This is intentionally understandable, not guaranteed optimal. Higher priority breaks equal-deadline ties. User can reorder manually by adjusting task deadline/priority, not hidden weights. With eligible slots, prefer higher matching energy when explicitly configured, then earlier start; deadline remains hard. Preserve time buffers and unused capacity instead of filling all hours compulsively.

Defaults: buffer 0 minutes, no cap, energy preferences off; user configures availability. Empty windows yields zero capacity, not an assumed 24h day. Planner only suggests blocks during supplied availability.

## 5. Algorithm

1. Normalize interval arrays: clip to horizon and now, merge overlapping/adjacent occupied ranges; expand buffer around occupied and newly inserted task blocks (clip to windows/horizon). For existing task coverage, use original unbuffered intervals.
2. Subtract occupied union from available union using sorted interval sweep; split free slots at local day boundaries. Use minute-safe rounding (slot start ceil, end floor). Compute total physical free minutes before new allocations. Daily caps constrain available schedulable minutes if configured.
3. Filter eligible tasks. Compute residual = max(0, confirmed remaining - duration of valid, non-overlapping existing task blocks within horizon and before deadline). If existing blocks outside horizon, report separately for review (avoid misleading claims of total remaining). Invalid overlaps counted at most once via union; report conflicting coverage.
4. For each task in stable sorted order, if missing duration or invalid/expired deadline, record reason; otherwise clip slots at latest finishing time. If zero residual report already covered and do not allocate.
5. Select candidate slot by preference and earliest time; for unsplittable tasks pick first that fits residual plus required spacing. For splittable tasks allocate a fitting fragment, respecting minimum and avoiding unusable tail; allow partial if no more valid slots. Do not invent extra minutes; use same normalized minute resolution.
6. Subtract accepted fragment and required buffer from free slots, decrement residual and relevant daily budget. Repeat until done/no suitable slot. List remaining minutes (or null) with reason. Physical capacity, requested duration and scheduled minutes are separate quantities.
7. Independently validate every candidate against original normalized hard constraints, including coverage accounting and pairwise overlaps/buffer/daily limits. On failure return internal error and no valid proposal, not a partially invalid result.
8. Return result plus algorithmVersion, baseRevision, reason codes and input summary. Store draft snapshot and no actual calendar writes.

Expected baseline runtime: sort/merge O((W+E) log(W+E)); greedy task order O(T log T), iterative slot scans O(T*S + B*S) for T tasks, S slots, B fragments. Not guaranteed optimal. Benchmark 100 tasks/7 days with worst fragmented availability, track measured latency; hard limit output size (propose 1000 blocks max; return explicit validation if exceeded).

## 6. Deadline Radar

Do not treat separate per-task available minutes as independent when multiple tasks compete. Use the same dry-run allocation with deadlines.
- NO_ESTIMATE / NO_DEADLINE: insufficient info, clearly separate.
- ON_TRACK: current plan or dry-run covers residual before deadline.
- AT_RISK: incomplete greedy allocation or required duration approaches competing capacity; label as heuristic, not proof.
- IMPOSSIBLE_IN_WINDOW: provable local condition, e.g. total eligible free minutes below residual, or no slot of required length for non-splittable. Scope to current horizon and constraints; if deadline after horizon use “beyond horizon” not claim impossible.
- OVERDUE: deadline exceeded with unfinished work.
No arbitrary percentage; show remaining minutes, allocated minutes, nearest due and reason. Dashboard uses explainable language and suggests change availability, duration, deadline or priority only with user control.

## 7. Approval and undo

Draft stores revision + per-task versions or input hash. Transaction obtains per-user planning revision lock; verify current revision, ownership, proposal status, constraints including active blocks and time passing. Revalidate all proposed intervals and run final validator. If stale -> 409, no inserts. On valid, insert all blocks, update proposal state, increment revision atomically. Unique proposal_block reference prevents duplicate; retry same idempotency key returns existing result. Undo with same lock checks blocks unchanged, no dependent history, and removes/cancels only those generated blocks; other changes preserved. If unsafe return conflict with instructions.

## 8. Concrete test vectors

All local times below are fictional, timezone America/Bogota, date 2026-12-22, now 08:00 unless specified; buffer 0, no daily cap, all tasks todo. Compare normalized UTC output via timezone adapter.

| Case | Input | Expected |
|---|---|---|
| P01 | 09–13 avail; fixed 10–12; protected 12–12:30; 90m divisible min30 due next day | two blocks 09–10, 12:30–13, no unallocated |
| P02 | same, 90m indivisible | zero; MIN_SESSION_UNFIT or NO_CAPACITY with explicit no contiguous slot |
| P03 | 09–12 avail; deadline 10:30; 100m divisible min30 | at most 90m before deadline; remainder 10m; never after deadline |
| P04 | 09–11 avail; A 120m due 10:00; B 60m due 11:00 | A partial 60m (if splittable), B 60m; not double-count capacity |
| P05 | full occupied, including overlaps | zero, free=0; no negative minutes |
| P06 | adjacent intervals 09–10 occupied / 10–11 free | new 60m at 10 allowed when buffer=0 |
| P07 | 80m task, min 30, windows 50m + 40m | choose 50 + 30 or feasible 40+40 deterministic; no below-min fragment |
| P08 | 20m residual with min30, splittable | single 20m final-session exception, logged |
| P09 | task 120m, valid existing 60m | ≤60m proposed; no overlap existing |
| P10 | same inputs different task array order | identical sorted result and reason codes |
| P11 | now after due | no allocation; DEADLINE_PASSED |
| P12 | day with DST transition in America/New_York | local dates resolve correctly; durations based on actual instants |
| P13 | empty estimate, archived or completed | no new block; missing-estimate reason where eligible |
| P14 | proposal changes concurrent with fixed event | apply returns conflict, zero writes |
| P15 | buffer 10m, two consecutive tasks | separation at least 10m; no crossing occupied buffer |
| P16 | daily cap 120m, free 240m | ≤120m newly planned |
| P17 | no availability configured | no allocations; actionable setup message |
| P18 | two concurrent apply requests | one successful, other idempotent or stale; no duplicate |
| P19 | 100 tasks, seven days fragmented windows | invariants hold; benchmark recorded |

Property tests: determinism under permutation, no intersections, horizon/deadline compliance, bound on allocated duration, no negative free capacity, min-session rule, fixed/protected preservation. Do not infer monotonic success from adding availability to greedy ordering when preferences alter assignment.

## 9. Future research

After v1, compare greedy heuristics against constraint programming/CP-SAT for small instances with a known optimum; add dependency graph and explicit movable-block displacement only if users need it. No hosted solver or LLM required. Publish benchmark and tradeoffs rather than claiming artificial intelligence.
