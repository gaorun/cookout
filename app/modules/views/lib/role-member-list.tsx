import type { Identity, RoleName } from "../../sdk/index.ts";
import { NavList } from "../../design-system/layout.tsx";
import { ProfileLinks } from "./profile-links.tsx";
import type { ReactNode } from "react";
import type { RoleMemberBox } from "../../board/index.ts";
import { RoleMemberRow } from "./role-member-row.tsx";
import type { Route } from "../../paths/index.ts";
import { nextFocusOf } from "./member-focus.ts";

const TEXT = { list: "Identities" } as const;
const FIRST = 0;
const ONE = 1;

interface RoleMemberListProps {
  readonly memberBox: RoleMemberBox;
  readonly members: readonly Identity[];
  readonly role: RoleName;
  readonly route: Route;
}

export function RoleMemberList(props: RoleMemberListProps): ReactNode {
  const { memberBox, members, role, route } = props;
  return (
    <ProfileLinks route={route}>
      <NavList label={TEXT.list}>
        {members.map((identity, at) => (
          <RoleMemberRow
            identity={identity}
            key={identity.name}
            memberBox={memberBox}
            next={nextFocusOf({ after: members.at(at + ONE) ?? null, route })}
            role={role}
            tabbable={at === FIRST}
          />
        ))}
      </NavList>
    </ProfileLinks>
  );
}
