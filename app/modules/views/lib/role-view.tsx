import type { Identity, IdentityName } from "../../sdk/index.ts";
import { useMemo, useSyncExternalStore } from "react";
import type { Identities } from "../../composer/index.ts";
import type { ReactNode } from "react";
import { RoleMembers } from "./role-members.tsx";
import type { Route } from "../../paths/index.ts";
import { SidePanel } from "../../design-system/layout.tsx";
import { hrefOf } from "../../paths/index.ts";
import { roleRowsOf } from "./role-rows.ts";
import { useProfileClose } from "./use-profile-close.ts";
import { useRoles } from "./use-roles.ts";

const TEXT = { close: "Close role", role: "Role" } as const;

interface RoleViewProps {
  readonly identities: Identities;
  readonly me: IdentityName;
  readonly name: string;
  readonly route: Route;
}

function useMembers({ identities, me, name }: Omit<RoleViewProps, "route">): readonly Identity[] | null {
  const everyone = useSyncExternalStore(identities.subscribe, identities.snapshot);
  const roles = useRoles();
  return useMemo(() => {
    const row = roleRowsOf({ everyone, me, roles }).find((each) => each.name === name) ?? null;
    if (row === null) {
      return null;
    }
    return everyone.filter((identity) => row.memberNames.includes(identity.name));
  }, [everyone, me, roles, name]);
}

export function RoleView(props: RoleViewProps): ReactNode {
  const { identities, me, name } = props;
  const handleClose = useProfileClose();
  const members = useMembers({ identities, me, name });
  return (
    <SidePanel
      closeHref={hrefOf({ name: "roles" })}
      closeLabel={TEXT.close}
      detail={TEXT.role}
      edge={null}
      label={TEXT.role}
      onClose={handleClose}
      title={name}
    >
      <RoleMembers me={me} members={members} route={props.route} />
    </SidePanel>
  );
}
