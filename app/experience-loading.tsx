'use client'

import { useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { isUIExperienceId, type UIExperienceId } from '@/lib/ui-experiences'

const LOADING_COPY: Record<UIExperienceId, { label: string; sublabel: string }> = {
  'digital-architecture': { label: 'DIGITAL ARCHITECTURE', sublabel: 'Constructing your workspace' },
  'organic-intelligence': { label: 'ORGANIC INTELLIGENCE', sublabel: 'Awakening the living system' },
  'neural-interface': { label: 'NEURAL INTERFACE', sublabel: 'Linking the neural mesh' },
  'oxblood': { label:'WORK IN MOTION', sublabel:'Opening projects' },
  'field-notes': { label: 'FIELD NOTES', sublabel: 'Opening the notebook' },
  'obsidian-forge': { label: 'OBSIDIAN FORGE', sublabel: 'Igniting the forge' },
}

export default function ExperienceLoadingScreen({ active }: { active: UIExperienceId }) {
  const pathname = usePathname()
  const isAdminRoute = pathname.startsWith('/admin')
  const [visible, setVisible] = useState(() => !isAdminRoute)
  const [fading, setFading] = useState(false)
  const preview = useSearchParams().get('ui-preview')
  const experience = isUIExperienceId(preview) ? preview : active

  useEffect(() => {
    if (isAdminRoute) return

    let disposed = false
    let hiding = false
    const startedAt = performance.now()
    const minDuration = 900
    const maxDuration = 2400
    let hideTimer: number | null = null

    let exitTimer: number | null = null
    const hide = () => {
      if (disposed || hiding) return
      hiding = true
      setFading(true)
      exitTimer = window.setTimeout(() => setVisible(false), 560)
    }

    const markReady = () => {
      if (disposed || hiding) return
      const remaining = Math.max(0, minDuration - (performance.now() - startedAt))
      hideTimer = window.setTimeout(hide, remaining)
    }

    if (document.readyState === 'complete') markReady()
    else window.addEventListener('load', markReady, { once: true })

    const hard = window.setTimeout(hide, maxDuration)

    return () => {
      disposed = true
      window.removeEventListener('load', markReady)
      window.clearTimeout(hard)
      if (hideTimer !== null) window.clearTimeout(hideTimer)
      if (exitTimer !== null) window.clearTimeout(exitTimer)
    }
  }, [experience, isAdminRoute])

  if (isAdminRoute || !visible) return null
  const copy = LOADING_COPY[experience]

  return (
    <div id="experience-loading-screen" className={`experience-loading-screen experience-loading-${experience}${fading ? ' is-fading' : ''}`} aria-hidden="true">
      <div className="experience-loader-atmosphere" />
      <div className="experience-loader-grid" />
      <div className="experience-loader-noise" />
      <div className="experience-loader-vignette" />

      <div className="experience-loader-scene" aria-hidden="true">
        {(experience === 'oxblood' || experience === 'field-notes') &&
          <div className="loader-folio"><i/><i/><i/></div>}
        {experience === 'digital-architecture' && <div className="architecture-loader"><div className="architecture-floor"/><span/><span/><span/><span/><span/><i className="architecture-beam architecture-beam-a"/><i className="architecture-beam architecture-beam-b"/></div>}
        {experience === 'organic-intelligence' && <div className="organic-loader"><div className="organic-core"/><i/><i/><i/><i/><i/><i/><span className="organic-ring organic-ring-a"/><span className="organic-ring organic-ring-b"/></div>}
        {experience === 'neural-interface' && <div className="neural-loader"><div className="neural-core"/><span/><span/><span/><span/><span/><span/><span/><span/><i className="neural-ring neural-ring-a"/><i className="neural-ring neural-ring-b"/></div>}
        {experience === 'obsidian-forge' && <div className="forge-loader"><div className="forge-core"/><span/><span/><span/><span/><i className="forge-ring forge-ring-a"/><i className="forge-ring forge-ring-b"/></div>}
      </div>

      <div className="experience-loader-content">
        <div className="experience-loader-mark">MO<span>·</span></div>
        <div className="experience-loader-kicker">{copy.label}</div>
        <div className="experience-loader-line"><span /></div>
        <p>{copy.sublabel}</p>
      </div>
      <div className="experience-loader-progress" aria-hidden="true"><span /></div>
    </div>
  )
}
