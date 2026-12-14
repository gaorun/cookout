import type { ReactNode } from "react";
import { RoleBody } from "./role-body.tsx";
import type { RoleBodyProps } from "./role-body.tsx";
import { SidePanel } from "../../design-system/layout.tsx";
import { hrefOf } from "../../paths/index.ts";
import { useProfileClose } from "./use-profile-close.ts";

const TEXT = { close: "Close role", role: "Role" } as const;

export function RoleView(props: RoleBodyProps): ReactNode {
  const handleClose = useProfileClose();
  return (
    <SidePanel
      closeHref={hrefOf({ name: "roles" })}
      closeLabel={TEXT.close}
      detail={TEXT.role}
      edge={null}
      label={TEXT.role}
      onClose={handleClose}
      title={props.name}
    >
      <RoleBody
        editing={props.editing}
        identities={props.identities}
        keymap={props.keymap}
        me={props.me}
        name={props.name}
        route={props.route}
      />
    </SidePanel>
  );
}
