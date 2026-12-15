import { Effect, Option } from "effect";
import type { FileSystem, Path, Scope } from "effect";
import type { RunnerLog } from "./runner-log.ts";
import type { RunnerSocket } from "./runner-socket.ts";
import { runnerLog } from "./runner-log.ts";
import { runnerSocketIn } from "./runner-socket.ts";
import { stateFolderPath } from "./state-folder.ts";

interface RunPlace {
  readonly log: RunnerLog;
  readonly socket: RunnerSocket;
  readonly stateFolder: string;
}

function placeIn(stateFolder: string): Effect.Effect<RunPlace, never, FileSystem.FileSystem | Path.Path | Scope.Scope> {
  return Effect.flatMap(runnerLog(stateFolder), (log) =>
    Effect.map(runnerSocketIn({ log, stateFolder }), (socket) => ({ log, socket, stateFolder })),
  );
}

const runPlace: Effect.Effect<
  Option.Option<RunPlace>,
  never,
  FileSystem.FileSystem | Path.Path | Scope.Scope
> = Effect.flatMap(stateFolderPath, (folder) => Effect.transposeOption(Option.map(folder, placeIn)));

export { type RunPlace, runPlace };
