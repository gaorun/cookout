import { Array as Arr, Clock, Effect, Option } from "effect";
import type { FileSystem, Path } from "effect";
import { ReleaseRegistry, UpdateNotices } from "./release-registry.ts";
import { readConfigFile, savedTrack, writeConfigFile } from "./config-files.ts";
import type { CallFailure } from "./adapters/call-failure.ts";
import type { ServeLayers } from "./serve-stores.ts";
import { isNewer } from "./release-version.ts";
import { isWakeRun } from "../../../config/server.ts";
import packageJson from "../../../../../package.json" with { type: "json" };
import { printStderrText } from "./output.ts";

const CHECKED_FILE = "update-checked";
const DAY_MILLIS = 86_400_000;
const VERB = 0;
const NOT_NOTICED = new Set(["board", "update"]);

function noticeFor(args: readonly string[]): Effect.Effect<boolean> {
  return Effect.gen(function* shouldNotice() {
    const on = yield* UpdateNotices;
    const wake = yield* Effect.orElseSucceed(isWakeRun, () => false);
    const verb = Arr.get(args, VERB);
    return on && !wake && Option.exists(verb, (word) => !NOT_NOTICED.has(word));
  });
}

const checkedToday: Effect.Effect<boolean, never, FileSystem.FileSystem | Path.Path> = Effect.gen(
  function* lastCheck() {
    const last = yield* readConfigFile(CHECKED_FILE);
    const now = yield* Clock.currentTimeMillis;
    const recent = Option.exists(last, (text) => now - Number(text) < DAY_MILLIS);
    if (!recent) {
      yield* Effect.ignore(writeConfigFile({ name: CHECKED_FILE, text: String(now) }));
    }
    return recent;
  },
);

const sayNewest: Effect.Effect<void, CallFailure, FileSystem.FileSystem | Path.Path> = Effect.gen(function* newest() {
  const track = yield* savedTrack;
  const registry = yield* ReleaseRegistry;
  const version = yield* registry.version(track);
  if (isNewer({ current: packageJson.version, newest: version })) {
    yield* printStderrText(`cookout ${version} is available: run cookout update`);
  }
});

function updateNotice(args: readonly string[]): Effect.Effect<void, never, FileSystem.FileSystem | Path.Path> {
  return Effect.gen(function* noticeNewVersion() {
    const notice = yield* noticeFor(args);
    if (!notice || (yield* checkedToday)) {
      return;
    }
    yield* Effect.ignore(sayNewest);
  });
}

function provided<Value, Failure, Needs>(
  effect: Effect.Effect<Value, Failure, Needs>,
  { releaseRegistry, updateNotices }: Pick<ServeLayers, "releaseRegistry" | "updateNotices">,
): Effect.Effect<Value, Failure, Needs> {
  const withRegistry = Option.match(Option.fromNullishOr(releaseRegistry), {
    onNone: () => effect,
    onSome: (given) => Effect.provideService(effect, ReleaseRegistry, given),
  });
  return Option.match(Option.fromNullishOr(updateNotices), {
    onNone: () => withRegistry,
    onSome: (given) => Effect.provideService(withRegistry, UpdateNotices, given),
  });
}

export function withUpdateNotice({ args, layers }: { readonly args: readonly string[]; readonly layers: ServeLayers }) {
  return <Value, Failure, Needs>(
    command: Effect.Effect<Value, Failure, Needs>,
  ): Effect.Effect<Value, Failure, FileSystem.FileSystem | Needs | Path.Path> =>
    provided(Effect.andThen(updateNotice(args), command), layers);
}
