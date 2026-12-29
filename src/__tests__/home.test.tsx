import { describe, it, expect, vi, beforeEach, beforeAll } from "vitest";
import { render, screen, waitFor, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ArtistGallery from "@/pages/Home";
import { PlayerProvider } from "@/providers";
import { SettingsProvider } from "@/hooks/use-settings";
import { computeDismissalHash } from "@/lib/artist-utils";
import { ANNOUNCEMENT_MESSAGE, LOCAL_STORAGE_KEYS } from "@/lib/home-constants";
beforeAll(() => {
  window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
  window.HTMLMediaElement.prototype.pause = vi.fn();
  Object.defineProperty(window, "mediaSession", { configurable: true, value: { setActionHandler: vi.fn() } });
});
const CSV = `name,url,image
Kanye West,https://docs.google.com/spreadsheets/d/abc123def456ghi789jklmno,https://assets.artistgrid.cx/kanyewest.webp
Drake,https://docs.google.com/spreadsheets/d/def456ghi789jklmnoabc123,https://assets.artistgrid.cx/drake.webp`;
function mockCsv(body: string, ok = true) {
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok,
    status: ok ? 200 : 500,
    text: async () => body,
    clone: () => ({ ok, status: ok ? 200 : 500, text: async () => body }),
  }) as unknown as typeof fetch;
}
function wrap(ui: React.ReactNode) {
  return (
    <MemoryRouter>
      <SettingsProvider>
        <PlayerProvider>{ui}</PlayerProvider>
      </SettingsProvider>
    </MemoryRouter>
  );
}
describe("Home (ArtistGallery)", () => {
  beforeEach(() => {
    localStorage.clear();
    mockCsv(CSV);
  });
  it("loads and renders artists from CSV", async () => {
    render(wrap(<ArtistGallery />));
    await waitFor(() => expect(screen.getByText("Kanye West")).toBeInTheDocument());
    expect(screen.getByText("Drake")).toBeInTheDocument();
  });
  it("shows the announcement to visitors who dismissed an older one, then remembers the new dismissal", async () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.MESSAGE_HASH, computeDismissalHash("an older announcement"));
    render(wrap(<ArtistGallery />));
    fireEvent.click(await screen.findByText("Got it!"));
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.MESSAGE_HASH)).toBe(computeDismissalHash(ANNOUNCEMENT_MESSAGE));
    cleanup();
    render(wrap(<ArtistGallery />));
    await waitFor(() => expect(screen.getByText("Kanye West")).toBeInTheDocument());
    expect(screen.queryByText("Got it!")).not.toBeInTheDocument();
  });
  it("shows error message when CSV fetch fails", async () => {
    mockCsv("", false);
    render(wrap(<ArtistGallery />));
    await waitFor(() => expect(screen.getByText("Error Loading Artists")).toBeInTheDocument());
  });
  it("shows no results when CSV has no rows", async () => {
    mockCsv("name,url,image");
    render(wrap(<ArtistGallery />));
    await waitFor(() => expect(screen.getByText(/No Artists Found/)).toBeInTheDocument());
  });
  it("keeps cached data when the fresh CSV is malformed", async () => {
    render(wrap(<ArtistGallery />));
    await waitFor(() => expect(screen.getByText("Kanye West")).toBeInTheDocument());
    cleanup();
    mockCsv("badcol1,badcol2\nx,y");
    render(wrap(<ArtistGallery />));
    await waitFor(() => expect(screen.getByText("Kanye West")).toBeInTheDocument());
    expect(screen.getByText("Drake")).toBeInTheDocument();
  });
  it("keeps cached data when the fresh CSV parses to zero rows", async () => {
    render(wrap(<ArtistGallery />));
    await waitFor(() => expect(screen.getByText("Kanye West")).toBeInTheDocument());
    cleanup();
    mockCsv("name,url\n");
    render(wrap(<ArtistGallery />));
    await waitFor(() => expect(screen.getByText("Kanye West")).toBeInTheDocument());
  });
  it("filters artists when searching via the header search input", async () => {
    const centerEl = document.createElement("div");
    centerEl.id = "header-center";
    document.body.appendChild(centerEl);
    render(wrap(<ArtistGallery />));
    await waitFor(() => expect(screen.getByText("Kanye West")).toBeInTheDocument());
    const searchInput = screen.getByLabelText("Search artists");
    expect(searchInput).not.toHaveFocus();
    fireEvent.change(searchInput, { target: { value: "Drake" } });
    await waitFor(() => {
      expect(screen.getByText("Drake")).toBeInTheDocument();
      expect(screen.queryByText("Kanye West")).not.toBeInTheDocument();
    });
    centerEl.remove();
  });
});
