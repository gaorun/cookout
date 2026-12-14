import { DeleteIconButton } from "./delete-icon-button.tsx";
import { IdentityRowLink } from "./identity-row-link.tsx";
import type { MemberRowParts } from "./members-parts.ts";
import { PersonMenu } from "./person-menu.tsx";
import type { ReactNode } from "react";

export function MemberRow(parts: MemberRowParts): ReactNode {
  const handleRemove = parts.onRemove;
  return (
    <li className="flex items-center gap-1">
      <PersonMenu inline={false} moreInTabOrder={false} name={parts.name} profileHref={parts.href}>
        <IdentityRowLink row={parts} />
      </PersonMenu>
      <DeleteIconButton label={parts.removeLabel} onClick={handleRemove} />
    </li>
  );
}
