import { Context, Duration, Effect, Option, Schema } from "effect";
import type { CallFailure } from "./adapters/call-failure.ts";
import { request } from "../../../http/client.ts";

type ReleaseTrack = "latest" | "next";

interface ReleaseRegistry {
  readonly version: (track: ReleaseTrack) => Effect.Effect<string, CallFailure>;
}

const PACKAGE = "@ai-hero/cookout";
const REGISTRY = "https://registry.npmjs.org";
const DIST_TAGS = "/-/package/@ai-hero%2Fcookout/dist-tags";
const WAIT_SECONDS = 5;
const isTags = Schema.is(Schema.Record(Schema.String, Schema.String));

function unreachable(why: string): CallFailure {
  return {
    code: "unreachable",
    message: `cannot read the Release tracks of ${PACKAGE} from ${REGISTRY}${DIST_TAGS}: ${why}`,
  };
}

function failedWith(caught: unknown): CallFailure {
  return unreachable(String(caught));
}

function npmVersion(track: ReleaseTrack): Effect.Effect<string, CallFailure> {
  return Effect.tryPromise({
    catch: failedWith,
    try: () => request({ baseUrl: REGISTRY, method: "GET", path: DIST_TAGS }),
  }).pipe(
    Effect.timeoutOrElse({
      duration: Duration.seconds(WAIT_SECONDS),
      orElse: () => Effect.fail(unreachable(`no answer in ${String(WAIT_SECONDS)} s`)),
    }),
    Effect.flatMap(({ json, status }) => {
      const version = Option.flatMap(Option.liftPredicate(json, isTags), (tags) => Option.fromNullishOr(tags[track]));
      return Effect.mapError(Effect.fromOption(version), () =>
        unreachable(`it answered ${String(status)} with no ${track} version`),
      );
    }),
  );
}

const ReleaseRegistry = Context.Reference<ReleaseRegistry>("cookout/cli/ReleaseRegistry", {
  defaultValue: () => ({ version: npmVersion }),
});

const UpdateNotices = Context.Reference<boolean>("cookout/cli/UpdateNotices", { defaultValue: () => true });

export { PACKAGE, ReleaseRegistry, type ReleaseTrack, UpdateNotices };
