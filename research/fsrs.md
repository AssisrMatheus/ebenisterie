# ts-fsrs usage summary

- Repo: https://github.com/open-spaced-repetition/ts-fsrs (monorepo; the scheduler lives in `packages/fsrs`)
- Latest release: `ts-fsrs@5.4.2` (tag `v5.4.2`, published 2026-09-01). npm `latest` = 5.4.2, `beta` = 6.0.0-beta.11
- Algorithm: FSRS-6 (`FSRSVersion === "v5.4.2 using FSRS-6.0"`)
- License: MIT. ESM + CJS + UMD builds, bundled `.d.ts`, no runtime deps. `engines.node >= 20` (only matters for tooling; it runs fine in the browser)
- Install: `npm i ts-fsrs@^5.4.2`
- Signatures below come from `dist/index.d.ts` of the 5.4.2 tarball. I smoke-tested them with node.

## Imports

```ts
import {
  createEmptyCard, fsrs, generatorParameters, Rating, State, forgetting_curve,
  type Card, type CardInput, type Grade, type RecordLogItem, type IPreview,
  type ReviewLog, type FSRSParameters, type FSRSState,
} from 'ts-fsrs'
```

## Core API (exact signatures)

```ts
function createEmptyCard<R = Card>(now?: DateInput, afterHandler?: (card: Card) => R): R
const fsrs: (params?: Partial<FSRSParameters>) => FSRS          // applies generatorParameters() internally
const generatorParameters: (props?: Partial<FSRSParameters>) => FSRSParameters  // full object, for persisting

// FSRS instance methods
repeat(card: CardInput | Card, now: DateInput): IPreview                      // all 4 outcomes
repeat<R>(card, now, afterHandler: (recordLog: IPreview) => R): R
next(card: CardInput | Card, now: DateInput, grade: Grade): RecordLogItem      // one chosen rating
next<R>(card, now, grade: Grade, afterHandler: (recordLog: RecordLogItem) => R): R
get_retrievability(card, now?: DateInput, format?: false): number              // format=true -> "90.00%"
rollback(card, log: ReviewLogInput): Card
forget(card, now, reset_count?: boolean): RecordLogItem
reschedule(card, reviews?: FSRSHistory[], options?): IReschedule
next_state(memory_state: FSRSState | null, t: number, g: number, r?: number): FSRSState  // low-level
next_interval(s: number, elapsed_days: number): int
function forgetting_curve(decay: number, elapsed_days: number, stability: number): number
```

## Types

```ts
type DateInput = Date | number | string
enum Rating { Manual = 0, Again = 1, Hard = 2, Good = 3, Easy = 4 }
type Grade = Exclude<Rating, Rating.Manual>        // 1..4, what next() accepts
enum State { New = 0, Learning = 1, Review = 2, Relearning = 3 }

interface Card {
  due: Date; stability: number; difficulty: number;
  elapsed_days: number;        // @deprecated, removed in 6.0
  scheduled_days: number; learning_steps: number; reps: number; lapses: number;
  state: State; last_review?: Date;
}
// CardInput = Card but with due/last_review as DateInput and state as State | 'New'|'Learning'|...
// so JSON-parsed cards (ISO date strings) can be passed straight back in.

type RecordLogItem = { card: Card; log: ReviewLog }
type RecordLog = { [key in Grade]: RecordLogItem }   // IPreview extends RecordLog and is iterable
interface ReviewLog {
  rating: Rating; state: State; due: Date; stability: number; difficulty: number;
  elapsed_days: number; last_elapsed_days: number;  // @deprecated
  scheduled_days: number; learning_steps: number; review: Date;
}

interface FSRSParameters {
  request_retention: number;      // default 0.9
  maximum_interval: number;       // default 36500 (days)
  w: number[] | readonly number[];// default_w (FSRS-6, 21 weights)
  enable_fuzz: boolean;           // default false
  enable_short_term: boolean;     // default true (use learning steps)
  learning_steps: Steps;          // default ['1m', '10m']
  relearning_steps: Steps;        // default ['10m']
}
type StepUnit = `${number}${'m' | 'h' | 'd'}`
```

## Minimal flow for the game

```ts
const scheduler = fsrs({ request_retention: 0.9, enable_fuzz: true })

// new question/card
let card = createEmptyCard(new Date())

// optional: show intervals per button before answering
const preview = scheduler.repeat(card, new Date())
preview[Rating.Good].card.due   // Date

// after answering (map game result -> Rating)
const { card: nextCard, log } = scheduler.next(card, new Date(), Rating.Good)
card = nextCard

// persist (Dates -> JSON strings). Parsed JSON can be passed straight back to next()/repeat().
localStorage.setItem('card:123', JSON.stringify(card))
const restored = JSON.parse(localStorage.getItem('card:123')!)   // due is a string; that's fine
scheduler.next(restored, new Date(), Rating.Hard)

// "due now?" check: new Date(card.due) <= new Date()
```

Suggested mapping for quiz results: wrong -> `Rating.Again`, partial or tip used -> `Rating.Hard`, correct -> `Rating.Good`, fast/perfect -> `Rating.Easy`.

Default behaviour from the smoke test (new card at t0, fuzz off): Again +1m, Hard +6m, Good +10m (state Learning), Easy +8d (state Review). A second Good 10 minutes later moved the card to Review with a 2-day interval. If short intra-session steps feel wrong for the game, set `enable_short_term: false` so FSRS schedules in whole days from the first review.

## Notes
- `repeat`/`next` do not mutate the input card; they return new objects.
- In 6.0 (beta) the deprecated `elapsed_days`/`last_elapsed_days` fields go away, so don't depend on them.
- Parameter optimization (training `w` from review logs) lives in the separate package `@open-spaced-repetition/binding` (0.5.0, WASM/native). A casual game doesn't need it.
- TypeDoc: https://open-spaced-repetition.github.io/ts-fsrs/
