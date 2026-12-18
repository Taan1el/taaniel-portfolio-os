// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { photographyAssets } from "../../data/portfolio";
import { PhotoWidget } from "./photo-widget";

afterEach(() => {
  cleanup();
  localStorage.removeItem("portfolio.photoWidget.enabled");
});

it("loads photos only after opt-in, wraps navigation and remembers both settings", () => {
  const first = render(<PhotoWidget />);
  const toggle = () => fireEvent.click(screen.getByRole("checkbox", { name: "Photography" }));
  expect(screen.queryByRole("img")).toBeNull();
  toggle();
  fireEvent.click(screen.getByTitle("Previous photo"));
  expect(screen.getByRole("img").getAttribute("src")).toBe(photographyAssets.at(-1)?.src);
  fireEvent.click(screen.getByTitle("Next photo"));
  expect(screen.getByRole("img").getAttribute("src")).toBe(photographyAssets[0].src);
  first.unmount();
  const second = render(<PhotoWidget />);
  expect(screen.getByRole("img")).toBeTruthy();
  toggle();
  expect(screen.queryByRole("img")).toBeNull();
  second.unmount();
  render(<PhotoWidget />);
  expect(screen.queryByRole("img")).toBeNull();
});
