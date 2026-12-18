import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useAchievementsStore } from "@/stores/achievements-store";
import { useSystemStore } from "@/stores/system-store";
import { PortfolioTour, startTour } from "./portfolio-tour";

const original = useSystemStore.getState().launchApp;
afterEach(() => {
  cleanup();
  useSystemStore.setState({ launchApp: original });
  useAchievementsStore.setState({ unlocked: [] });
});

it("keeps navigation in the current window and rewards only a finished tour", () => {
  const launch = vi.fn(({ appId }: { appId: string }) => appId);
  useSystemStore.setState({ launchApp: launch });
  render(<>{["about", "projects", "photos", "contact"].map(id =>
    <PortfolioTour key={id} windowId={id} />
  )}</>);
  const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  act(startTour);
  click("Projects");
  click("Previous stop");
  click("End tour");
  expect(screen.queryByRole("navigation")).toBeNull();
  expect(useAchievementsStore.getState().unlocked).not.toContain("tour");
  act(startTour);
  for (const name of ["Projects", "Photos", "Contact", "Finish"]) {
    expect(screen.getAllByRole("navigation")).toHaveLength(1);
    click(name);
  }
  expect(launch).toHaveBeenLastCalledWith({ appId: "achievements" });
  expect(useAchievementsStore.getState().unlocked).toContain("tour");
});
