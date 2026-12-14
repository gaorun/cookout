import type { Identity, RoleName } from "../../sdk/index.ts";
import { ListArea } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import type { RoleMemberBox } from "../../board/index.ts";
import { RoleMemberList } from "./role-member-list.tsx";
import type { Route } from "../../paths/index.ts";

const TEXT = { members: "Members" } as const;

interface RoleMemberRowsProps {
  readonly memberBox: RoleMemberBox;
  readonly members: readonly Identity[];
  readonly role: RoleName;
  readonly route: Route;
}

export function RoleMemberRows(props: RoleMemberRowsProps): ReactNode {
  return (
    <ListArea label={TEXT.members}>
      <RoleMemberList memberBox={props.memberBox} members={props.members} role={props.role} route={props.route} />
    </ListArea>
  );
}
