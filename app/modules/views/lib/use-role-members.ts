import type { Identity, IdentityName, RoleName } from "../../sdk/index.ts";
import { isRoleName, reservedRoleName } from "../../roles/index.ts";
import { useMemo, useSyncExternalStore } from "react";
import type { Identities } from "../../composer/index.ts";
import { roleRowsOf } from "./role-rows.ts";
import { useIsAdmin } from "./use-is-admin.ts";
import { useRoles } from "./use-roles.ts";

interface RoleShown {
  readonly identities: Identities;
  readonly me: IdentityName;
  readonly name: string;
}

interface Editable {
  readonly role: RoleName;
  readonly members: readonly Identity[];
}

interface RoleMembers {
  readonly everyone: readonly Identity[];
  readonly members: readonly Identity[] | null;
  readonly editable: Editable | null;
}

function editableOf(admin: boolean, name: string, members: readonly Identity[] | null): Editable | null {
  if (!admin || members === null || name === reservedRoleName || !isRoleName(name)) {
    return null;
  }
  return { members, role: name };
}

function useRoleMembers({ identities, me, name }: RoleShown): RoleMembers {
  const everyone = useSyncExternalStore(identities.subscribe, identities.snapshot);
  const roles = useRoles();
  const admin = useIsAdmin();
  return useMemo(() => {
    const row = roleRowsOf({ everyone, me, roles }).find((each) => each.name === name) ?? null;
    if (row === null) {
      return { editable: null, everyone, members: null };
    }
    const members = everyone.filter((identity) => row.memberNames.includes(identity.name));
    return { editable: editableOf(admin, name, members), everyone, members };
  }, [admin, everyone, me, roles, name]);
}

export { useRoleMembers };
