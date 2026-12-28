import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { useLocale } from "./useLocale";

describe("useLocale", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.cookie = "ltb-locale=; path=/; max-age=0";
    window.history.replaceState(null, "", "/");
  });

  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("switches locale and persists", () => {
    const { result } = renderHook(() => useLocale("es"));
    expect(result.current.dict.navBridge).toBe("Puente");
    act(() => {
      result.current.setLocale("en");
    });
    expect(result.current.locale).toBe("en");
    expect(window.localStorage.getItem("ltb-locale")).toBe("en");
    expect(document.documentElement.lang).toBe("en");
  });

  it("restores the stored locale on mount", async () => {
    window.localStorage.setItem("ltb-locale", "en");
    const { result } = renderHook(() => useLocale("es"));
    await waitFor(() => {
      expect(result.current.locale).toBe("en");
    });
    expect(result.current.dict.navBridge).toBe("Bridge");
    expect(document.documentElement.lang).toBe("en");
  });

  it("does not let localStorage override a new ?lang=", async () => {
    window.localStorage.setItem("ltb-locale", "es");
    window.history.replaceState(null, "", "/?lang=en");
    const { result } = renderHook(() => useLocale("en", "query"));
    await waitFor(() => {
      expect(window.localStorage.getItem("ltb-locale")).toBe("en");
    });
    expect(result.current.locale).toBe("en");
    expect(document.cookie).toContain("ltb-locale=en");

    act(() => {
      result.current.setLocale("es");
    });
    expect(window.location.search).toBe("?lang=es");
    expect(window.localStorage.getItem("ltb-locale")).toBe("es");
  });

  it("keeps the cookie locale resolved by the server", async () => {
    window.localStorage.setItem("ltb-locale", "es");
    const { result } = renderHook(() => useLocale("en", "cookie"));
    await waitFor(() => {
      expect(window.localStorage.getItem("ltb-locale")).toBe("en");
    });
    expect(result.current.locale).toBe("en");
  });

  it("does not persist a browser-detected locale", async () => {
    document.documentElement.lang = "";
    renderHook(() => useLocale("en", "browser"));
    await waitFor(() => {
      expect(document.documentElement.lang).toBe("en");
    });
    expect(window.localStorage.getItem("ltb-locale")).toBeNull();
  });
});
