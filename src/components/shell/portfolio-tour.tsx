import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { create } from "zustand";
import { useSystemStore } from "@/stores/system-store";
import { unlockAchievement } from "@/stores/achievements-store";
import styles from "./portfolio-tour.module.css";

const stops = [
  { appId: "about", title: "About" },
  { appId: "projects", title: "Projects" },
  { appId: "photos", title: "Photos" },
  { appId: "contact", title: "Contact" },
] as const;

const useTour = create(() => ({ windowId: "", index: 0 }));

function visit(index: number) {
  const windowId = useSystemStore.getState().launchApp({ appId: stops[index].appId });
  useTour.setState({ windowId, index });
}

export function startTour() {
  visit(0);
}

export function PortfolioTour({ windowId }: { windowId: string }) {
  const index = useTour((state) => state.windowId === windowId ? state.index : -1);
  const nextButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (index >= 0) nextButton.current?.focus();
  }, [index]);
  if (index < 0) return null;

  const next = stops[index + 1];
  const exit = () => useTour.setState({ windowId: "", index: 0 });
  return (
    <nav className={styles.bar} aria-label="Portfolio tour">
      <button type="button" disabled={!index} aria-label="Previous stop" title="Previous stop" onClick={() => visit(index - 1)}>
        <ArrowLeft size={16} />
      </button>
      <span aria-live="polite">{index + 1} / {stops.length} · {stops[index].title}</span>
      <button type="button" className={styles.next} ref={nextButton} onClick={() => {
        if (next) return visit(index + 1);
        exit();
        unlockAchievement("tour");
        useSystemStore.getState().launchApp({ appId: "achievements" });
      }}>
        {next ? <>{next.title} <ArrowRight size={16} /></> : <>Finish <Check size={16} /></>}
      </button>
      <button type="button" aria-label="End tour" title="End tour" onClick={exit}><X size={16} /></button>
    </nav>
  );
}
