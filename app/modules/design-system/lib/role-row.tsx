import type { ReactNode } from "react";
import { RoleRowFaces } from "./role-row-faces.tsx";
import type { RoleRowParts } from "./members-parts.ts";
import { RoleRowText } from "./role-row-text.tsx";

const AT = "@";

function rowStyle(active: boolean): string {
  if (active) {
    return "bg-accent";
  }
  return "hover:bg-hover";
}

function currentOf(active: boolean): "page" | false {
  if (active) {
    return "page";
  }
  return false;
}

export function RoleRow(parts: RoleRowParts): ReactNode {
  return (
    <li>
      <a
        aria-current={currentOf(parts.active)}
        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 ${rowStyle(parts.active)}`}
        href={parts.href}
      >
        <span aria-hidden="true" className="inline-flex h-8 w-8 items-center justify-center rounded-md border text-sm">
          {AT}
        </span>
        <RoleRowText row={parts} />
        <RoleRowFaces members={parts.members} />
      </a>
    </li>
  );
}
