import { Avatar } from "./avatar.tsx";
import type { ReactNode } from "react";
import type { SuggestionOptionParts } from "./avatar-parts.ts";

export function SuggestionOption(parts: SuggestionOptionParts): ReactNode {
  const { identity, option, presence } = parts;
  return (
    <>
      {identity !== null && <Avatar agent={identity.agent} name={identity.name} presence={presence} size="tiny" />}
      <span>{option}</span>
      {parts.detail !== null && <span className="truncate text-xs text-muted-foreground">{parts.detail}</span>}
    </>
  );
}
