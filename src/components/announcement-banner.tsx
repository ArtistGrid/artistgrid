import { useState } from "react";
import { X } from "lucide-react";
import { renderInline } from "@/components/render-inline";
import { computeDismissalHash, isAnnouncementDismissed } from "@/lib/artist-utils";
import { ANNOUNCEMENT_MESSAGE, LOCAL_STORAGE_KEYS } from "@/lib/home-constants";
import { safeSetItem } from "@/lib/storage";
export function AnnouncementBanner() {
  const [visible, setVisible] = useState(
    () => !isAnnouncementDismissed(localStorage.getItem(LOCAL_STORAGE_KEYS.BANNER_HASH), ANNOUNCEMENT_MESSAGE)
  );
  if (!visible) return null;
  const dismiss = () => {
    setVisible(false);
    safeSetItem(LOCAL_STORAGE_KEYS.BANNER_HASH, computeDismissalHash(ANNOUNCEMENT_MESSAGE));
  };
  return (
    <aside aria-label="Site announcement" className="border-b border-white/10 bg-neutral-900">
      <div className="max-w-7xl mx-auto flex items-start gap-3 px-4 sm:px-6 py-2.5">
        <p className="flex-1 min-w-0 text-sm leading-relaxed text-neutral-300">{renderInline(ANNOUNCEMENT_MESSAGE)}</p>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss announcement"
          className="flex-shrink-0 -mr-1 p-1 rounded-md text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
