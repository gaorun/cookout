import { Effect, Option } from "effect";
import type { ServeLayers } from "../../../cli/server.ts";

type ReleaseRegistry = NonNullable<ServeLayers["releaseRegistry"]>;
type ReleaseTrack = "latest" | "next";
type ReleaseTracks = Partial<Readonly<Record<ReleaseTrack, string>>>;

function fakeReleaseRegistry(tracks: ReleaseTracks): ReleaseRegistry {
  return {
    version: (track) =>
      Effect.mapError(Effect.fromOption(Option.fromNullishOr(tracks[track])), () => ({
        code: "unreachable" as const,
        message: `the fake registry has no ${track} version`,
      })),
  };
}

export { type ReleaseTracks, fakeReleaseRegistry };
