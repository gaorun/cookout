interface PageTab {
  readonly href: string;
  readonly label: string;
  readonly current: boolean;
}

interface PageTabsParts {
  readonly label: string;
  readonly tabs: readonly PageTab[];
}

interface RoleChipsParts {
  readonly label: string;
  readonly names: readonly string[];
}

interface RoleRowMember {
  readonly name: string;
  readonly agent: boolean;
}

interface RoleRowParts {
  readonly href: string;
  readonly name: string;
  readonly detail: string;
  readonly automatic: string | null;
  readonly members: readonly RoleRowMember[];
  readonly active: boolean;
}

export type { PageTab, PageTabsParts, RoleChipsParts, RoleRowMember, RoleRowParts };
