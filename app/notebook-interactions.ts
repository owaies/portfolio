export function bindNotebook(book: HTMLElement) {
  const controller = new AbortController()
  const { signal } = controller
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  const pointer = matchMedia("(hover: hover) and (pointer: fine)")
  const cover = book.querySelector<HTMLElement>(".fn-print")!
  const bar = book.querySelector<HTMLElement>(".fn-chapters")!
  const links = Array.from(bar.querySelectorAll<HTMLAnchorElement>("a"))
  const chapters = links.map(link => book.querySelector<HTMLElement>(link.hash)!)
  const dialog = book.querySelector<HTMLDialogElement>(".fn-viewer")!
  const picture = dialog.querySelector<HTMLElement>(".fn-viewer-image")!
  let trigger: HTMLElement | null = null
  let frame = 0
  let tiltX = 0
  let tiltY = 0
  const update = () => {
    frame = 0
    const top = document.querySelector(".target-nav")?.getBoundingClientRect().height ?? 0
    bar.style.setProperty("--header", top + "px")
    const offset = top + bar.offsetHeight + 18
    book.style.setProperty("--chapter-offset", offset + "px")
    const rect = book.getBoundingClientRect()
    const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - innerHeight)))
    bar.style.setProperty("--read", String(progress))
    let active = 0
    chapters.forEach((section, i) => { if (section.getBoundingClientRect().top <= offset + 2) active = i })
    if (progress >= .999) active = chapters.length - 1
    links.forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current","location")
      else link.removeAttribute("aria-current")
    })
    const turn = Math.min(1, Math.max(0, -rect.top / Math.max(1, innerHeight)))
    cover.style.setProperty("--pitch", (reduced.matches ? 0 : tiltX + turn * 8) + "deg")
    cover.style.setProperty("--yaw", (reduced.matches ? 0 : tiltY - turn * 12) + "deg")
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
  book.dataset.interactive = "true"
  update()
  window.addEventListener("scroll", schedule, { passive:true, signal })
  window.addEventListener("resize", schedule, { signal })
  reduced.addEventListener("change", schedule, { signal })
  const resize = new ResizeObserver(schedule)
  resize.observe(book)
  cover.addEventListener("pointermove", event => {
    if (!pointer.matches || reduced.matches) return
    const r = cover.getBoundingClientRect()
    tiltX = (.5 - (event.clientY-r.top)/r.height) * 10
    tiltY = ((event.clientX-r.left)/r.width - .5) * 14
    schedule()
  }, {signal})
  cover.addEventListener("pointerleave", () => { tiltX = tiltY = 0; schedule() }, {signal})
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add("fn-arrived")
      reveal.unobserve(entry.target)
    }
  }, {threshold:0})
  book.querySelectorAll(".fn-entry,.fn-spread section").forEach(node => reveal.observe(node))
  book.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : null
    const link = target?.closest<HTMLAnchorElement>(".fn-chapters a")
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault()
      const section = book.querySelector<HTMLElement>(link.hash)!
      section.tabIndex = -1
      section.focus({preventScroll:true})
      section.scrollIntoView({behavior:reduced.matches ? "instant" : "smooth", block:"start"})
      history.replaceState(history.state, "", link.hash)
      return
    }
    const button = target?.closest<HTMLElement>(".fn-expand")
    const image = button?.parentElement?.querySelector("img")
    if (!button || !image) return
    trigger = button
    const enlarged = new Image()
    enlarged.src = image.currentSrc || image.src
    enlarged.alt = image.alt
    picture.replaceChildren(enlarged)
    dialog.querySelector(".fn-viewer-title")!.textContent = button.closest("article")?.querySelector("h3")?.textContent || "Screenshot"
    dialog.showModal()
  }, {signal})
  dialog.addEventListener("close", () => { picture.replaceChildren(); trigger?.focus({preventScroll:true}) }, {signal})
  return () => {
    controller.abort()
    resize.disconnect()
    reveal.disconnect()
    cancelAnimationFrame(frame)
    if (dialog.open) dialog.close()
    delete book.dataset.interactive
  }
}
