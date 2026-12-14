import type { Identity, IdentityName, RoleName } from "../../sdk/index.ts";
import { AddMemberBox } from "./add-member-box.tsx";
import type { Keymap } from "../../keymap/index.ts";
import type { ReactNode } from "react";
import { RoleActions } from "./role-actions.tsx";
import type { RoleEditing } from "../../board/index.ts";
import { RoleMemberRows } from "./role-member-rows.tsx";
import type { Route } from "../../paths/index.ts";
import { useMemo } from "react";

interface RoleAdminProps {
  readonly editing: RoleEditing;
  readonly everyone: readonly Identity[];
  readonly keymap: Keymap;
  readonly members: readonly Identity[];
  readonly role: RoleName;
  readonly route: Route;
}

export function RoleAdmin(props: RoleAdminProps): ReactNode {
  const { editing, members, role } = props;
  const names = useMemo((): readonly IdentityName[] => members.map((member) => member.name), [members]);
  return (
    <>
      <RoleActions dialogs={editing.dialogs} role={role} />
      <AddMemberBox
        memberBox={editing.memberBox}
        everyone={props.everyone}
        keymap={props.keymap}
        members={names}
        role={role}
      />
      <RoleMemberRows memberBox={editing.memberBox} members={members} role={role} route={props.route} />
    </>
  );
}
