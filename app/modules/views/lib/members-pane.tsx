import type { MembersRoute, MembersTab } from "./members-tab.ts";
import type { Composer } from "../../composer/index.ts";
import { IdentitiesPane } from "./identities-pane.tsx";
import type { IdentityName } from "../../sdk/index.ts";
import type { Keymap } from "../../keymap/index.ts";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import { RolesPane } from "./roles-pane.tsx";
import { pageOf } from "../../paths/index.ts";

const FIRST_PAGE = 1;

interface MembersPaneProps {
  readonly composer: Composer;
  readonly keymap: Keymap;
  readonly layout: Layout;
  readonly me: IdentityName;
  readonly route: MembersRoute;
  readonly tab: MembersTab;
}

function openOf(route: MembersRoute): IdentityName | null {
  if (route.name === "profile") {
    return route.identity;
  }
  return null;
}

function roleOf(route: MembersRoute): string | null {
  if (route.name === "role") {
    return route.role;
  }
  return null;
}

function pageIn(route: MembersRoute): number {
  if (route.name === "roles" || route.name === "role") {
    return FIRST_PAGE;
  }
  return pageOf(route);
}

export function MembersPane(props: MembersPaneProps): ReactNode {
  const { composer, me, route, tab } = props;
  if (tab === "roles") {
    return <RolesPane identities={composer.identities} me={me} open={roleOf(route)} />;
  }
  return (
    <IdentitiesPane
      identities={composer.identities}
      keymap={props.keymap}
      layout={props.layout}
      me={me}
      open={openOf(route)}
      page={pageIn(route)}
      tab={tab}
    />
  );
}
