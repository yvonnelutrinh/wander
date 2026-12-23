import { AnimatePresence, motion } from "motion/react";
import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { IndexContext } from "../../data/IndexContext";
import { readPalette } from "../../utils/palette";
import "./JourneyNav.scss";

const STOPS = [
  { path: "/", name: "welcome", hint: "where it begins" },
  { path: "/select", name: "colour", hint: "choose your palette" },
  { path: "/ground", name: "ground", hint: "arrive where you are" },
  { path: "/breathe", name: "breathe", hint: "settle into rhythm" },
  { path: "/compare", name: "wander", hint: "find unlikely connections" },
  { path: "/end", name: "reflect", hint: "receive your proverb" },
];

const FALLBACK_COLOR = "var(--color)";

// Spread the user's palette across the stops, if they've made one.
function getStopColors() {
  const palette = readPalette();
  return STOPS.map((_, i) =>
    palette
      ? palette[Math.round((i / (STOPS.length - 1)) * (palette.length - 1))]
      : FALLBACK_COLOR
  );
}

const listVariants = {
  open: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
  closed: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
};
const itemVariants = {
  open: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  closed: { opacity: 0, y: 12, transition: { duration: 0.25 } },
};

function TrailIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M5 19c3-1 4-4 7-4s3.5-3 2-5-1-4 3-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="0.5 3"
      />
      <circle cx="5" cy="19" r="1.75" fill="currentColor" />
      <circle cx="17" cy="5" r="1.75" fill="currentColor" />
    </svg>
  );
}

export default function JourneyNav() {
  const [open, setOpen] = useState(false);
  const [colors, setColors] = useState(getStopColors);
  const triggerRef = useRef(null);
  const firstLinkRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const indexStore = useContext(IndexContext);

  const currentPath = `/${pathname.split("/")[1]}`;

  useEffect(() => {
    if (!open) return;
    setColors(getStopColors()); // pick up a palette chosen since last open
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    const focusTimer = setTimeout(() => firstLinkRef.current?.focus(), 200);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(focusTimer);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const goTo = (path) => {
    // Start every section from its first slide.
    indexStore.setIndex(0);
    if (path === "/") indexStore.setStarted(false);
    setOpen(false);
    navigate(path);
  };

  return (
    <>
      <button
        ref={triggerRef}
        className="journey-nav__trigger"
        onClick={() => setOpen(true)}
        aria-label="Open journey map"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <TrailIcon />
      </button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              className="journey-nav"
              role="dialog"
              aria-modal="true"
              aria-label="Journey map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              onClick={(e) => e.target === e.currentTarget && close()}
            >
              <button
                className="journey-nav__close"
                onClick={close}
                aria-label="Close journey map"
              >
                <span aria-hidden="true">×</span>
              </button>

              <nav className="journey-nav__panel">
                <motion.ol
                  className="journey-nav__stops"
                  variants={listVariants}
                  initial="closed"
                  animate="open"
                  exit="closed"
                >
                  {STOPS.map((stop, i) => {
                    const isCurrent = stop.path === currentPath;
                    return (
                      <motion.li
                        key={stop.path}
                        variants={itemVariants}
                        className="journey-nav__stop"
                        style={{
                          "--stop-color": colors[i],
                          "--next-color": colors[i + 1] ?? colors[i],
                        }}
                      >
                        <button
                          ref={i === 0 ? firstLinkRef : undefined}
                          className={`journey-nav__link${
                            isCurrent ? " journey-nav__link--current" : ""
                          }`}
                          onClick={() => (isCurrent ? close() : goTo(stop.path))}
                          aria-current={isCurrent ? "page" : undefined}
                        >
                          <span className="journey-nav__dot" aria-hidden="true" />
                          <span className="journey-nav__number" aria-hidden="true">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="journey-nav__text">
                            <span className="journey-nav__name">{stop.name}</span>
                            <span className="journey-nav__hint">
                              {isCurrent ? "you are here" : stop.hint}
                            </span>
                          </span>
                        </button>
                      </motion.li>
                    );
                  })}
                </motion.ol>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
