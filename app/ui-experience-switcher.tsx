"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { Check, Sparkles } from "lucide-react"
import { isUIExperienceId, UI_EXPERIENCES, type UIExperienceId } from "@/lib/ui-experiences"

const EXPERIENCE_COOKIE = "portfolio-ui-experience"
const EXPERIENCE_ORDER: UIExperienceId[] = [
  "digital-architecture",
  "organic-intelligence",
  "neural-interface",
  "obsidian-forge",
  "field-notes",
  "oxblood",
]
const SCROLL_RESET_KEY = "portfolio-ui-experience-scroll-reset"

function applyPreference(experience: UIExperienceId) {
  const secure = location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${EXPERIENCE_COOKIE}=${experience}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`
  document.body.setAttribute("data-ui-experience", experience)
  document.body.classList.add("ui-experience-transitioning")
  try {
    localStorage.setItem(EXPERIENCE_COOKIE, experience)
    sessionStorage.setItem(SCROLL_RESET_KEY, "1")
  } catch {
    // The server can still read the preference cookie when storage is unavailable.
  }
  history.scrollRestoration = "manual"
}

function subscribePreview(update: () => void) {
  window.addEventListener("popstate", update)
  return () => window.removeEventListener("popstate", update)
}

export default function UIExperienceSwitcher({ active }: { active: UIExperienceId }) {
  const [open, setOpen] = useState(false)
  const [preference, setCurrent] = useState<UIExperienceId>(active)
  const preview = useSyncExternalStore(subscribePreview, () => new URLSearchParams(location.search).get("ui-preview"), () => null)
  const current = isUIExperienceId(preview) ? preview : preference

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SCROLL_RESET_KEY) === "1") {
        window.sessionStorage.removeItem(SCROLL_RESET_KEY)
        window.history.scrollRestoration = "manual"
        window.requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior }))
      }
    } catch {
      // Storage can be unavailable in privacy-restricted browser contexts.
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open])

  const choose = (experience: UIExperienceId) => {
    if (experience === current && !preview) {
      setOpen(false)
      return
    }

    applyPreference(experience)
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior })
    setCurrent(experience)
    setOpen(false)
    const url = new URL(window.location.href)
    url.searchParams.delete("ui-preview")
    window.location.replace(url.href)
  }

  const selected = UI_EXPERIENCES[current]

  return (
    <div className={`ui-experience-switcher ${open ? "is-open" : ""}`}>
      <button
        type="button"
        className="ui-experience-trigger"
        onClick={() => setOpen(value => !value)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`UI Experience: ${selected.name}`}
      >
        <Sparkles size={14} />
        <span>UI Experience</span>
        <i aria-hidden="true" style={{ background: selected.accent }} />
      </button>

      {open && (
        <>
          <button className="ui-experience-backdrop" aria-label="Close UI Experience menu" onClick={() => setOpen(false)} />
          <div className="ui-experience-panel" role="dialog" aria-label="Choose UI Experience">
            <div className="ui-experience-heading">
              <span>INTERFACE</span>
              <strong>UI EXPERIENCE</strong>
              <small>Your preference is saved on this device.</small>
            </div>
            <div className="ui-experience-options">
              {EXPERIENCE_ORDER.map(id => {
                const item = UI_EXPERIENCES[id]
                const isCurrent = id === current
                return (
                  <button
                    key={id}
                    type="button"
                    className={`ui-experience-option ${isCurrent ? "is-current" : ""}`}
                    onClick={() => choose(id)}
                    style={{ "--experience-accent": item.accent } as React.CSSProperties}
                  >
                    <span className="ui-experience-icon" aria-hidden="true">{item.icon}</span>
                    <span className="ui-experience-copy">
                      <strong>{item.name}</strong>
                      <small>{item.tagline}</small>
                    </span>
                    {isCurrent && <span className="ui-experience-current"><Check size={12} /> CURRENT</span>}
                    <span className="ui-experience-dot" aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
