import { boardCommand, boardSyntax } from "./board-command.ts";
import { openRoutes, routes } from "./route-list.ts";
import { Array as Arr } from "effect";
import type { ServeLayers } from "./serve-stores.ts";
import { healthPath } from "../../../http/index.ts";

export function serverCommands(layers: ServeLayers): readonly [ReturnType<typeof boardCommand>] {
  return [boardCommand(layers)];
}

export const serverSyntax = [boardSyntax] as const;

export { cookoutServer, type ServeLayers } from "./serve.ts";

export const routeNames: readonly { readonly method: string; readonly path: string }[] = [
  { method: "GET", path: healthPath },
  ...Arr.map([...routes, ...openRoutes], ({ method, path }) => ({ method, path })),
];
