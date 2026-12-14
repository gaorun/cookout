import { useMemo, useSyncExternalStore } from "react";
import type { Identities } from "../../composer/index.ts";
import type { IdentityName } from "../../sdk/index.ts";
import { MembersHeader } from "./members-header.tsx";
import { Pane } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { RoleList } from "./role-list.tsx";
import { counted } from "./counted.ts";
import { roleRowsOf } from "./role-rows.ts";
import { useRoles } from "./use-roles.ts";

const TEXT = { role: "role", roles: "roles" } as const;

interface RolesPaneProps {
  readonly identities: Identities;
  readonly me: IdentityName;
  readonly open: string | null;
}

export function RolesPane(props: RolesPaneProps): ReactNode {
  const { identities, me } = props;
  const everyone = useSyncExternalStore(identities.subscribe, identities.snapshot);
  const roles = useRoles();
  const rows = useMemo(() => roleRowsOf({ everyone, me, roles }), [everyone, me, roles]);
  return (
    <Pane>
      <MembersHeader
        creation={identities.creation}
        description={counted({ count: rows.length, many: TEXT.roles, one: TEXT.role })}
        tab="roles"
      />
      <RoleList open={props.open} rows={rows} />
    </Pane>
  );
}
