import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Insight.scss";

const PROXY_URL = import.meta.env.VITE_PROXY_URL;
const CLIENT_TIMEOUT_MS = 30000;

const KEYBOARD_CLOSE_MS = 400;

// The on-screen keyboard can shrink the viewport, which would re-centre the page
// under the header and lift the volume controls over the input. While typing, keep
// the page at its full height and anchor the header and footer to it.
function holdPage() {
  document.body.style.minHeight = `${document.body.offsetHeight}px`;
  document.body.style.position = "relative";
}

function releasePage() {
  document.body.style.minHeight = "";
  document.body.style.position = "";
}

const FALLBACK_PROVERB =
  "A wandering mind finds unseen paths; the journey within reveals the way forward.";

async function fetchProverb(insight) {
  if (!PROXY_URL) {
    console.error("VITE_PROXY_URL is not set");
    return FALLBACK_PROVERB;
  }
  try {
    const res = await fetch(PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ insight }),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
    const data = await res.json().catch(() => null);
    if (data?.fallback) console.warn(`Proverb fallback used: ${data.reason}`);
    if (typeof data?.proverb === "string" && data.proverb.trim()) {
      return data.proverb.trim();
    }
    console.error(`Unexpected proxy response (HTTP ${res.status})`, data);
  } catch (err) {
    console.error(`Error generating proverb: ${err.message}`);
  }
  return FALLBACK_PROVERB;
}

export default function Insight() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const releaseTimer = useRef(null);

  const handleFocus = () => {
    clearTimeout(releaseTimer.current);
    holdPage();
  };
  const handleBlur = () => {
    releaseTimer.current = setTimeout(releasePage, KEYBOARD_CLOSE_MS);
  };

  useEffect(
    () => () => {
      clearTimeout(releaseTimer.current);
      releasePage();
    },
    []
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    const insight = event.target[0].value.trim();
    if (!insight || loading) return;

    setLoading(true);
    const proverb = await fetchProverb(insight);
    localStorage.setItem("insight", proverb);
    navigate(`/end`);
  };

  return (
    <>
      <main className="insight">
        <form className="insight__form" onSubmit={handleSubmit}>
          <input
            type="text"
            maxLength={500}
            disabled={loading}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
          <button type="submit" className="insight__button" disabled={loading}>
            {loading ? (
              <span aria-live="polite">
                Thinking
                <span className="insight__dots" aria-hidden="true">
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </span>
            ) : (
              "Submit"
            )}
          </button>
        </form>
      </main>
    </>
  );
}
