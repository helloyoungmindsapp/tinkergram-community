// DOM matchers (toHaveAttribute, toBeDisabled, …) for the jsdom UI tests.
import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
});
