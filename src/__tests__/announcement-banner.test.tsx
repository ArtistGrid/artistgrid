import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { AnnouncementBanner } from "@/components/announcement-banner";
import { computeDismissalHash } from "@/lib/artist-utils";
import { ANNOUNCEMENT_MESSAGE, LOCAL_STORAGE_KEYS } from "@/lib/home-constants";
describe("AnnouncementBanner", () => {
  beforeEach(() => localStorage.clear());
  it("stays dismissed for the current message", () => {
    render(<AnnouncementBanner />);
    fireEvent.click(screen.getByLabelText("Dismiss announcement"));
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    cleanup();
    render(<AnnouncementBanner />);
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
  });
  it("shows when only the popup or an older message was dismissed", () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.MESSAGE_HASH, computeDismissalHash(ANNOUNCEMENT_MESSAGE));
    localStorage.setItem(LOCAL_STORAGE_KEYS.BANNER_HASH, computeDismissalHash("older"));
    render(<AnnouncementBanner />);
    expect(screen.getByRole("complementary")).toBeInTheDocument();
  });
});
