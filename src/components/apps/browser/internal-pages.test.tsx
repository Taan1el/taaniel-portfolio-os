import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { buildSeedFileSystem } from "@/data/seedFileSystem";
import { NewTabPage } from "./internal-pages";

afterEach(cleanup);

it("wraps through the photo collection and opens the selected local file", () => {
  const visit = vi.fn();
  const nodes = buildSeedFileSystem();
  const update = vi.fn();
  const page = (index: number) => <NewTabPage nodes={nodes} onVisit={visit} index={index} setIndex={update} />;
  const { rerender } = render(page(0));
  fireEvent.click(screen.getByLabelText("Previous photo"));
  rerender(page(update.mock.calls[0][0]));
  fireEvent.click(screen.getByText("The Red Cap"));
  expect(visit).toHaveBeenCalledWith("/Media/Photography/The Red Cap.jpg");
  fireEvent.click(screen.getByLabelText("Next photo"));
  rerender(page(update.mock.calls[1][0]));
  expect(screen.getByText("Alps or the Dolomites")).toBeTruthy();
});

it("keeps search usable without photographs", () => {
  const visit = vi.fn();
  render(<NewTabPage nodes={{}} onVisit={visit} index={0} setIndex={vi.fn()} />);
  expect(screen.queryByLabelText("Next photo")).toBeNull();
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "design" } });
  fireEvent.submit(screen.getByRole("search"));
  expect(visit).toHaveBeenCalledWith("design");
});
