import AutoScroll from "embla-carousel-auto-scroll";
import useEmblaCarousel from "embla-carousel-react";
import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Children,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import appConfig from "@/lib/core/config";
import { cn } from "@/lib/core/utilities";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

// The system setting, or "stop animations" in the accessibility panel (a class on <html>).
const subscribeToReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  const observer = new MutationObserver(onChange);
  query.addEventListener("change", onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => {
    query.removeEventListener("change", onChange);
    observer.disconnect();
  };
};

// The server cannot know the setting, so it renders the usual case: motion allowed.
const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    subscribeToReducedMotion,
    () =>
      window.matchMedia(REDUCED_MOTION).matches ||
      document.documentElement.classList.contains("no-motion"),
    () => false,
  );

/** Cards that drift sideways. They are rendered on the server, so the row keeps its height while it loads. */
export default function AutoScrollRow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const itemCount = Children.count(children);
  const t = useTranslations("general");
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const canMove = !prefersReducedMotion && !isPaused;
  const autoScroll = useMemo(
    () =>
      AutoScroll({
        active: canMove && itemCount >= 2,
        breakpoints: {
          "(min-width: 1024px)": {
            active: canMove && itemCount >= 4,
          },
        },
        speed: 0.5,
        stopOnFocusIn: true,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    [itemCount, canMove],
  );
  const [emblaRef] = useEmblaCarousel(
    {
      align: "start",
      containScroll: false,
      direction: appConfig.LOCAL.dir,
      loop: true,
    },
    [autoScroll],
  );

  return (
    <div>
      {/* A keyboard user who tabs to a card stops the row, and Embla brings that card into view. */}
      <div ref={emblaRef} className={cn("overflow-hidden", className)}>
        <ul className="flex gap-4">
          {Children.map(children, (child) => (
            <li className="carousel-item">{child}</li>
          ))}
        </ul>
      </div>

      {!prefersReducedMotion && itemCount >= 2 && (
        <button
          type="button"
          aria-label={t(isPaused ? "playMotion" : "pauseMotion")}
          className={cn("icon-button mt-5", itemCount < 4 && "lg:hidden")}
          onClick={() => setIsPaused((paused) => !paused)}
        >
          {isPaused ? (
            <Play className="size-5" />
          ) : (
            <Pause className="size-5" />
          )}
        </button>
      )}
    </div>
  );
}
