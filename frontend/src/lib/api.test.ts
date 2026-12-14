import { afterEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./api";

describe("apiRequest", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("does not add a JSON content type to GET requests", async () => {
    vi.stubGlobal("localStorage", { getItem: () => null });
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ status: "ok" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/health");

    const requestHeaders = new Headers(fetchMock.mock.calls[0][1].headers);
    expect(requestHeaders.has("Content-Type")).toBe(false);
  });

  it("sets a JSON content type when sending a JSON body", async () => {
    vi.stubGlobal("localStorage", { getItem: () => null });
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ token: "token" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "user@example.com", password: "password" }),
    });

    const requestHeaders = new Headers(fetchMock.mock.calls[0][1].headers);
    expect(requestHeaders.get("Content-Type")).toBe("application/json");
  });
});
