import type { Identities } from "../../composer/index.ts";
import type { IdentityName } from "../../sdk/index.ts";
import type { Keymap } from "../../keymap/index.ts";
import type { ReactNode } from "react";
import { RoleAdmin } from "./role-admin.tsx";
import type { RoleEditing } from "../../board/index.ts";
import { RoleMembers } from "./role-members.tsx";
import type { Route } from "../../paths/index.ts";
import { useRoleMembers } from "./use-role-members.ts";

export interface RoleBodyProps {
  readonly editing: RoleEditing;
  readonly identities: Identities;
  readonly keymap: Keymap;
  readonly me: IdentityName;
  readonly name: string;
  readonly route: Route;
}

export function RoleBody(props: RoleBodyProps): ReactNode {
  const { editing, identities, me, name } = props;
  const { editable, everyone, members } = useRoleMembers({ identities, me, name });
  if (editable === null) {
    return <RoleMembers me={me} members={members} route={props.route} />;
  }
  return (
    <RoleAdmin
      editing={editing}
      everyone={everyone}
      keymap={props.keymap}
      members={editable.members}
      role={editable.role}
      route={props.route}
    />
  );
}
