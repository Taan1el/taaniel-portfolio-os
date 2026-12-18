import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { getAppDefinition } from "@/lib/app-registry";
import { originalGameIds, primaryGameIds, boardGameIds } from "@/lib/games";
import { useSystemStore } from "@/stores/system-store";
import type { AppWindow } from "@/types/system";
import { ProjectsApp } from "./projects-app";

const originalLaunch = useSystemStore.getState().launchApp;
afterEach(() => {
  cleanup();
  useSystemStore.setState({ launchApp: originalLaunch });
});

it("launches Next Stop and each bundled game from the projects briefcase", () => {
  const launchApp = vi.fn();
  useSystemStore.setState({ launchApp });
  const view = render(<ProjectsApp window={{ appId: "projects" } as AppWindow} />);
  fireEvent.click(view.getByLabelText("Open the briefcase"));
  fireEvent.click(view.getByText("Playable projects"));
  expect(view.getByRole("button", { name: "Play Next Stop" })).toBeTruthy();
  for (const appId of [...originalGameIds, ...primaryGameIds, ...boardGameIds]) {
    const game = getAppDefinition(appId)!;
    fireEvent.click(view.getByRole("button", { name: `Play ${game.title}` }));
    expect(launchApp).toHaveBeenLastCalledWith({ appId });
  }
});
