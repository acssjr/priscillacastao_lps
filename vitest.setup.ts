import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Outside of the server there is no page cache to refresh.
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

afterEach(() => cleanup());
