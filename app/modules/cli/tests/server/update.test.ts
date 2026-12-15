import { Array as Arr, Effect, String as Str } from "effect";
import type {
  CliResult,
  CommandLineNeeds,
  ServiceHost,
  ServiceHostOptions,
  ReleaseTracks as Tracks,
} from "../../../testing/server.ts";
import type { Duration, Scope } from "effect";
import { commandLineServices, fakeReleaseRegistry, runCookout, serviceHost } from "../../../testing/server.ts";
import { expect, it } from "@effect/vitest";
import { TestClock } from "effect/testing";
import packageJson from "../../../../../package.json" with { type: "json" };

const EXIT_SUCCESS = 0;
const EXIT_FAILURE = 1;
const NEWER = "99.0.0";
const NEWER_NEXT = "99.0.1-next-20261215124400";
const OLDER = "0.0.1";
const NPM_PREFIX = "npm prefix -g";
const NOTICE = `cookout ${NEWER} is available: run cookout update`;
const A_DAY: Duration.Input = "1 day";
const linux: ServiceHostOptions = { installedWithNpm: true, platform: "linux" };

interface Updated {
  readonly calls: readonly string[];
  readonly result: CliResult;
}

function besideAsPlaceholder(call: string): string {
  return Str.replace(/--prefix \S+/u, "--prefix <beside>")(call);
}

function updateOn(
  on: ServiceHost,
  { args = [], tracks }: { readonly args?: readonly string[]; readonly tracks: Tracks },
): Effect.Effect<Updated, never, CommandLineNeeds> {
  return Effect.gen(function* runUpdate() {
    const before = yield* on.calls;
    const result = yield* runCookout({
      args: ["update", ...args],
      env: on.env,
      releaseRegistry: fakeReleaseRegistry(tracks),
      runnerHost: on.host,
    });
    const calls = yield* on.calls;
    return { calls: Arr.map(Arr.drop(calls, before.length), besideAsPlaceholder), result };
  });
}

function updated(
  options: ServiceHostOptions,
  given: { readonly args?: readonly string[]; readonly tracks: Tracks },
): Effect.Effect<Updated, never, CommandLineNeeds | Scope.Scope> {
  return Effect.flatMap(serviceHost(options), (on) => updateOn(on, given));
}

it.effect("an update installs the newest version beside this one, checks it runs, then switches npm's install", () =>
  Effect.gen(function* update() {
    const { calls, result } = yield* updated(linux, { tracks: { latest: NEWER } });

    expect(result).toMatchObject({
      exitCode: EXIT_SUCCESS,
      stdoutJson: { from: packageJson.version, track: "latest", updated: true, version: NEWER },
    });
    expect(calls).toStrictEqual([
      NPM_PREFIX,
      `npm install --prefix <beside> @ai-hero/cookout@${NEWER}`,
      `npm install -g @ai-hero/cookout@${NEWER}`,
    ]);
  }).pipe(Effect.provide(commandLineServices)),
);

it.effect("when the new version's cookout --version fails, update keeps the old version", () =>
  Effect.gen(function* brokenDownload() {
    const { calls, result } = yield* updated({ ...linux, newVersionRuns: false }, { tracks: { latest: NEWER } });

    expect(result).toMatchObject({ exitCode: EXIT_FAILURE, stderrJson: { error: { code: "update_check_failed" } } });
    expect(result.stderr).toContain("Cannot find module");
    expect(calls).toStrictEqual([NPM_PREFIX, `npm install --prefix <beside> @ai-hero/cookout@${NEWER}`]);
  }).pipe(Effect.provide(commandLineServices)),
);

it.effect("for a cookout not installed with npm i -g, update changes nothing and prints the command to run", () =>
  Effect.gen(function* notNpm() {
    const { calls, result } = yield* updated({ platform: "linux" }, { tracks: { latest: NEWER } });

    expect(result).toMatchObject({ exitCode: EXIT_FAILURE, stderrJson: { error: { code: "not_an_npm_install" } } });
    expect(result.stderr).toContain(`npm i -g @ai-hero/cookout@${NEWER}`);
    expect(calls).toStrictEqual([NPM_PREFIX]);
  }).pipe(Effect.provide(commandLineServices)),
);

it.effect("with no newer version on its Release track, update installs nothing", () =>
  Effect.gen(function* upToDate() {
    const { calls, result } = yield* updated(linux, { tracks: { latest: OLDER } });

    expect(result).toMatchObject({
      exitCode: EXIT_SUCCESS,
      stdoutJson: { track: "latest", updated: false, version: packageJson.version },
    });
    expect(calls).toStrictEqual([]);
  }).pipe(Effect.provide(commandLineServices)),
);

it.effect("update --track next keeps following next on later updates", () =>
  Effect.gen(function* nextTrack() {
    const on = yield* serviceHost(linux);
    const tracks = { latest: OLDER, next: NEWER_NEXT };
    const first = yield* updateOn(on, { args: ["--track", "next"], tracks });
    const later = yield* updateOn(on, { tracks });

    expect(first.result).toMatchObject({ stdoutJson: { track: "next", updated: true, version: NEWER_NEXT } });
    expect(later.result).toMatchObject({ stdoutJson: { track: "next", updated: true, version: NEWER_NEXT } });
    expect(later.calls).toContain(`npm install -g @ai-hero/cookout@${NEWER_NEXT}`);
  }).pipe(Effect.provide(commandLineServices)),
);

it.effect("update refuses a Release track other than latest or next", () =>
  Effect.gen(function* badTrack() {
    const { calls, result } = yield* updated(linux, { args: ["--track", "beta"], tracks: { latest: NEWER } });

    expect(result).toMatchObject({ exitCode: EXIT_FAILURE, stderrJson: { error: { code: "usage" } } });
    expect(calls).toStrictEqual([]);
  }).pipe(Effect.provide(commandLineServices)),
);

function otherCommand(
  on: ServiceHost,
  { env = {}, tracks }: { readonly env?: Readonly<Record<string, string>>; readonly tracks: Tracks },
): Effect.Effect<CliResult, never, CommandLineNeeds> {
  return runCookout({
    args: ["channel", "list"],
    env: { ...on.env, ...env, COOKOUT_URL: "http://127.0.0.1:1" },
    releaseRegistry: fakeReleaseRegistry(tracks),
  });
}

function noticesIn(result: CliResult): readonly string[] {
  return Arr.filter(Str.split("\n")(result.stderr), Str.includes("is available"));
}

it.effect("other commands say on stderr when a newer version is out, at most once a day", () =>
  Effect.gen(function* dailyNotice() {
    const on = yield* serviceHost(linux);
    const tracks = { latest: NEWER };
    const first = yield* otherCommand(on, { tracks });
    const again = yield* otherCommand(on, { tracks });
    yield* TestClock.adjust(A_DAY);
    const nextDay = yield* otherCommand(on, { tracks });

    expect(noticesIn(first)).toStrictEqual([NOTICE]);
    expect(first.stdout).not.toContain("is available");
    expect(noticesIn(again)).toStrictEqual([]);
    expect(noticesIn(nextDay)).toStrictEqual([NOTICE]);
  }).pipe(Effect.provide(commandLineServices)),
);

it.effect("a wake run never shows the new-version notice", () =>
  Effect.gen(function* wakeRun() {
    const on = yield* serviceHost(linux);
    const result = yield* otherCommand(on, { env: { COOKOUT_WAKE_RUN: "1" }, tracks: { latest: NEWER } });

    expect(noticesIn(result)).toStrictEqual([]);
  }).pipe(Effect.provide(commandLineServices)),
);

it.effect("no notice shows when the Release track has nothing newer", () =>
  Effect.gen(function* nothingNewer() {
    const on = yield* serviceHost(linux);
    const result = yield* otherCommand(on, { tracks: { latest: OLDER } });

    expect(noticesIn(result)).toStrictEqual([]);
  }).pipe(Effect.provide(commandLineServices)),
);

it.effect("the notice follows the Release track update --track set", () =>
  Effect.gen(function* noticeOnNext() {
    const on = yield* serviceHost(linux);
    yield* updateOn(on, { args: ["--track", "next"], tracks: { latest: OLDER, next: OLDER } });
    const result = yield* otherCommand(on, { tracks: { latest: OLDER, next: NEWER_NEXT } });

    expect(noticesIn(result)).toStrictEqual([`cookout ${NEWER_NEXT} is available: run cookout update`]);
  }).pipe(Effect.provide(commandLineServices)),
);
