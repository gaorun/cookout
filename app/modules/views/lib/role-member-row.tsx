import type { Identity, RoleName } from "../../sdk/index.ts";
import { useCallback, useContext } from "react";
import { LandingContext } from "../../landing/index.ts";
import { MemberRow } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import type { RoleMemberBox } from "../../board/index.ts";
import { kindOf } from "./kind-of.ts";
import { usePresence } from "./use-presence.ts";
import { useProfileHref } from "./profile-base.ts";

const TEXT = { remove: "Remove" } as const;

interface RoleMemberRowProps {
  readonly memberBox: RoleMemberBox;
  readonly identity: Identity;
  readonly next: string;
  readonly role: RoleName;
  readonly tabbable: boolean;
}

export function RoleMemberRow(props: RoleMemberRowProps): ReactNode {
  const { identity, memberBox, next, role } = props;
  const profileOf = useProfileHref();
  const { watch } = useContext(LandingContext);
  const handleRemove = useCallback(() => {
    memberBox.remove(role, identity.name, () => {
      watch(next);
    });
  }, [identity.name, memberBox, next, role, watch]);
  return (
    <MemberRow
      active={false}
      agent={identity.kind === "agent"}
      detail={kindOf(identity)}
      displayName={identity.displayName ?? null}
      href={profileOf(identity.name)}
      name={identity.name}
      note={null}
      onRemove={handleRemove}
      presence={usePresence(identity.name)}
      removeLabel={`${TEXT.remove} ${identity.name}`}
      tabbable={props.tabbable}
    />
  );
}
