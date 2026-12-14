import { adminClient, newIdentity } from "./identities.ts";
import { expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { inDialog, inPane } from "./regions.ts";
import { openAt } from "./render.tsx";

const NONE = 0;
const ONE = 1;
const TWO = 2;
const LAST = -1;

function rolesList(): HTMLElement {
  return screen.getByRole("list", { name: "Roles" });
}

function roleNames(): readonly string[] {
  const names: string[] = [];
  for (const name of rolesList().querySelectorAll("a span.font-semibold")) {
    names.push(name.textContent);
  }
  return names;
}

function rolePanel(): HTMLElement {
  return screen.getByRole("complementary", { name: "Role" });
}

function memberNames(): readonly string[] {
  const list = within(rolePanel()).queryByRole("list", { name: "Identities" });
  if (list === null) {
    return [];
  }
  const names: string[] = [];
  for (const link of within(list).queryAllByRole("link")) {
    names.push((link.getAttribute("href") ?? "").split("profile=").at(LAST) ?? "");
  }
  return names;
}

async function createdRole(name: string): Promise<void> {
  fireEvent.click(await inPane().findByRole("button", { name: "Create a role" }));
  const dialog = await screen.findByRole("dialog", { name: "Create a role" });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "Role name" }), { target: { value: name } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Create" }));
}

async function renamedRole(to: string): Promise<void> {
  fireEvent.click(within(rolePanel()).getByRole("button", { name: "Rename" }));
  const dialog = await screen.findByRole("dialog", { name: "Rename the role" });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "New name" }), { target: { value: to } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Rename" }));
}

async function deletedRole(name: string): Promise<void> {
  fireEvent.click(within(rolePanel()).getByRole("button", { name: "Delete" }));
  await screen.findByRole("alertdialog", { name: `Delete ${name}?` });
  fireEvent.click(inDialog().getByRole("button", { name: "Delete" }));
}

function addBox(): HTMLElement {
  return within(rolePanel()).getByRole("combobox", { name: "Add member" });
}

async function addedMember(text: string, name: string): Promise<void> {
  const box = addBox();
  box.focus();
  fireEvent.input(box, { target: { value: text } });
  const options = await screen.findByRole("listbox", { name: "Identities to add" });
  fireEvent.mouseDown(await within(options).findByRole("option", { name: new RegExp(`^@${name}`, "u") }));
}

it("an admin creates a role from the Roles tab, which lists and opens it", { timeout: 10_000 }, async () => {
  expect.hasAssertions();

  const close = openAt({ client: adminClient(), hash: "#/roles" });
  await createdRole("web-role-edit-made");
  const heading = await within(await screen.findByRole("complementary", { name: "Role" })).findByRole("heading", {
    name: "web-role-edit-made",
  });

  expect([heading.textContent, roleNames().includes("web-role-edit-made"), globalThis.location.hash]).toStrictEqual([
    "web-role-edit-made",
    true,
    "#/roles/web-role-edit-made",
  ]);

  close();
});

it("a name in use shows the role_exists refusal in the dialog", { timeout: 10_000 }, async () => {
  expect.hasAssertions();

  await adminClient().createRole({ name: "web-role-edit-taken" });
  const close = openAt({ client: adminClient(), hash: "#/roles" });
  await createdRole("web-role-edit-taken");
  const dialog = screen.getByRole("dialog", { name: "Create a role" });

  await expect(within(dialog).findByText(/^Couldn't create the role \(role_exists\)/u)).resolves.toBeInstanceOf(
    HTMLElement,
  );

  close();
});

it("an admin renames a role from its view, and the list and the view follow", { timeout: 10_000 }, async () => {
  expect.hasAssertions();

  await adminClient().createRole({ name: "web-role-edit-old" });
  const close = openAt({ client: adminClient(), hash: "#/roles/web-role-edit-old" });
  await within(await screen.findByRole("complementary", { name: "Role" })).findByRole("button", { name: "Rename" });
  await renamedRole("web-role-edit-new");
  await waitFor(() => within(rolePanel()).getByRole("heading", { name: "web-role-edit-new" }));

  expect([roleNames().includes("web-role-edit-new"), roleNames().includes("web-role-edit-old")]).toStrictEqual([
    true,
    false,
  ]);
  expect(globalThis.location.hash).toBe("#/roles/web-role-edit-new");

  close();
});

it("an admin deletes a role, and focus lands on the Roles tab", { timeout: 10_000 }, async () => {
  expect.hasAssertions();

  await adminClient().createRole({ name: "web-role-edit-gone" });
  const close = openAt({ client: adminClient(), hash: "#/roles/web-role-edit-gone" });
  await within(await screen.findByRole("complementary", { name: "Role" })).findByRole("button", { name: "Delete" });
  await deletedRole("web-role-edit-gone");
  await waitFor(() => {
    expect(globalThis.document.activeElement).toHaveProperty("textContent", "Roles");
  });

  expect([roleNames().includes("web-role-edit-gone"), globalThis.location.hash]).toStrictEqual([false, "#/roles"]);

  close();
});

async function crewOpened(): Promise<() => void> {
  await newIdentity({ kind: "human", name: "web-role-edit-ada" });
  await newIdentity({ kind: "human", name: "web-role-edit-bob" });
  await adminClient().createRole({ name: "web-role-edit-crew" });
  await adminClient().addRoleMember("web-role-edit-crew", "web-role-edit-bob");
  const close = openAt({ client: adminClient(), hash: "#/roles/web-role-edit-crew" });
  await within(await screen.findByRole("complementary", { name: "Role" })).findByRole("combobox", {
    name: "Add member",
  });
  return close;
}

it("an admin adds a member from the Add member box and removes one, and the members and the row's count follow", {
  timeout: 10_000,
}, async () => {
  expect.hasAssertions();

  const close = await crewOpened();
  await addedMember("web-role-edit-", "web-role-edit-ada");
  await waitFor(() => {
    expect(memberNames()).toHaveLength(TWO);
  });
  fireEvent.click(within(rolePanel()).getByRole("button", { name: "Remove web-role-edit-bob" }));
  await waitFor(() => {
    expect(memberNames()).toHaveLength(ONE);
  });
  const row = within(rolesList()).getByRole("link", { name: /web-role-edit-crew/u });

  expect([memberNames(), row.textContent.includes("1 member")]).toStrictEqual([["web-role-edit-ada"], true]);

  close();
});

it("a non-admin sees no create, Add member, Remove, Rename or Delete", { timeout: 10_000 }, async () => {
  expect.hasAssertions();

  const { client } = await newIdentity({ kind: "human", name: "web-role-edit-viewer" });
  await adminClient().createRole({ name: "web-role-edit-seen" });
  await adminClient().addRoleMember("web-role-edit-seen", "web-role-edit-viewer");
  const close = openAt({ client, hash: "#/roles/web-role-edit-seen" });
  const panel = await screen.findByRole("complementary", { name: "Role" });
  await within(panel).findByRole("list", { name: "Identities" });

  expect([
    inPane().queryAllByRole("button", { name: "Create a role" }).length,
    within(panel).queryAllByRole("button", { name: /remove|rename|delete/iu }).length,
    within(panel).queryAllByRole("combobox").length,
  ]).toStrictEqual([NONE, NONE, NONE]);

  close();
});
