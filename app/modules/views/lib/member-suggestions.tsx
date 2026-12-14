import type { Identity, IdentityName } from "../../sdk/index.ts";
import { useCallback, useMemo } from "react";
import type { ReactNode } from "react";
import { Suggestions } from "../../design-system/controls.tsx";
import { mentionOptionOf } from "./mention-option.ts";
import { usePresences } from "./use-presence.ts";

const TEXT = { label: "Identities to add" } as const;

interface MemberSuggestionsProps {
  readonly highlighted: number;
  readonly list: string;
  readonly options: readonly Identity[];
  readonly onAdd: (identity: IdentityName) => void;
}

export function MemberSuggestions(props: MemberSuggestionsProps): ReactNode {
  const { onAdd, options } = props;
  const presences = usePresences();
  const shown = useMemo(
    () => options.map((identity) => mentionOptionOf({ identity, presences })),
    [options, presences],
  );
  const handleChoose = useCallback(
    (option: string) => {
      const chosen = options.find((identity) => `@${identity.name}` === option) ?? null;
      if (chosen !== null) {
        onAdd(chosen.name);
      }
    },
    [onAdd, options],
  );
  return (
    <Suggestions
      highlighted={props.highlighted}
      label={TEXT.label}
      list={props.list}
      onChoose={handleChoose}
      options={shown}
      place="below"
    />
  );
}
