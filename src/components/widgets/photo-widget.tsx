import { useState } from "react";
import { Camera, ChevronLeft, ChevronRight } from "lucide-react";
import { photographyAssets } from "../../data/portfolio";
import "./photo-widget.css";

const preference = "portfolio.photoWidget.enabled";

export function PhotoWidget() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(preference) === "true";
    } catch {
      return false;
    }
  });
  const [index, setIndex] = useState(0);
  const photo = photographyAssets[index];

  function toggle(next: boolean) {
    setEnabled(next);
    try {
      localStorage.setItem(preference, String(next));
    } catch {
      // Keep the control usable when storage is blocked.
    }
  }

  function step(delta: number) {
    const count = photographyAssets.length;
    setIndex(current => (current + delta + count) % count);
  }

  return (
    <section className="photo-widget" aria-label="Photography widget">
      <label>
        <Camera size={16} aria-hidden="true" />
        Photography
        <input type="checkbox" checked={enabled} onChange={event => toggle(event.target.checked)} />
      </label>
      {enabled && photo && (
        <figure>
          <img src={photo.src} alt={photo.title} />
          <figcaption>
            <button type="button" title="Previous photo" onClick={() => step(-1)}>
              <ChevronLeft size={18} />
            </button>
            <span aria-live="polite">{photo.title}</span>
            <button type="button" title="Next photo" onClick={() => step(1)}>
              <ChevronRight size={18} />
            </button>
          </figcaption>
        </figure>
      )}
    </section>
  );
}
