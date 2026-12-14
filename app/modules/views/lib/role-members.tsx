import { CardBody, ListArea } from "../../design-system/layout.tsx";
import type { Identity, IdentityName } from "../../sdk/index.ts";
import { Muted } from "../../design-system/content.tsx";
import { PeopleList } from "./people-list.tsx";
import type { ReactNode } from "react";
import type { Route } from "../../paths/index.ts";

const TEXT = { members: "Members", none: "No members.", unknown: "Unknown role" } as const;
const NONE = 0;
const NO_MEMBERS: readonly Identity[] = [];

interface RoleMembersProps {
  readonly me: IdentityName;
  readonly members: readonly Identity[] | null;
  readonly route: Route;
}

function emptyText(members: readonly Identity[] | null): string | null {
  if (members === null) {
    return TEXT.unknown;
  }
  if (members.length === NONE) {
    return TEXT.none;
  }
  return null;
}

export function RoleMembers(props: RoleMembersProps): ReactNode {
  const members = props.members ?? NO_MEMBERS;
  const empty = emptyText(props.members);
  if (empty !== null) {
    return (
      <CardBody>
        <Muted>{empty}</Muted>
      </CardBody>
    );
  }
  return (
    <ListArea label={TEXT.members}>
      <PeopleList
        me={props.me}
        open={null}
        route={props.route}
        shown={members}
        tabbable={members.map((member) => member.name).at(NONE) ?? null}
      />
    </ListArea>
  );
}
