import { Effect, Option } from "effect";
import type { FileSystem, Path, Scope } from "effect";
import { memorySize, wakeRunMemory } from "../../../config/server.ts";
import type { ChildProcessSpawner } from "effect/process";
import { Flag } from "effect/cli";
import type { Redeliverers } from "./runner-redeliver.ts";
import type { RunnerLog } from "./runner-log.ts";
import type { WakeRunMemory } from "./wake-run-memory.ts";
import { redeliveryIn } from "./runner-redeliver.ts";
import { runnerLog } from "./runner-log.ts";
import { stateFolderPath } from "./state-folder.ts";
import { wakeRunMemoryOf } from "./wake-run-memory.ts";

interface RunPlace {
  readonly log: RunnerLog;
  readonly memory: WakeRunMemory;
  readonly redeliverers: Redeliverers;
  readonly stateFolder: string;
}

type PlaceNeeds = ChildProcessSpawner.ChildProcessSpawner | FileSystem.FileSystem | Path.Path | Scope.Scope;

const wakeRunMemoryFlag = Flag.String("wake-run-memory").pipe(
  Flag.withSchema(memorySize),
  Flag.withFallbackConfig(wakeRunMemory),
  Flag.withDescription(
    "The memory cap on each wake run's process tree (COOKOUT_WAKE_RUN_MEMORY), such as 4G or 16G. Default: 8G.",
  ),
);

function placeIn(cap: string) {
  return (stateFolder: string): Effect.Effect<RunPlace, never, PlaceNeeds> =>
    Effect.gen(function* openPlace() {
      const log = yield* runnerLog(stateFolder);
      const redeliverers = yield* redeliveryIn(stateFolder);
      const memory = yield* wakeRunMemoryOf(cap);
      return { log, memory, redeliverers, stateFolder };
    });
}

function runPlace(cap: string): Effect.Effect<Option.Option<RunPlace>, never, PlaceNeeds> {
  return Effect.flatMap(stateFolderPath, (folder) => Effect.transposeOption(Option.map(folder, placeIn(cap))));
}

export { type RunPlace, runPlace, wakeRunMemoryFlag };
