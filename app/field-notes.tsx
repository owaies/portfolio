import Image from "next/image"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import type { Certificate, Education, Experience, Language, Project, Resume, Skill } from "@/types/portfolio"

type NotebookProps = {
  content: Record<string, string>
  portrait: string
  projects: Project[]
  skills: Skill[]
  education: Education[]
  experience: Experience[]
  certificates: Certificate[]
  languages: Language[]
  resume: Pick<Resume, "id" | "label" | "resume_pdf" | "preview_image"> | null
  unavailable: boolean
}

function ProjectEntry({ project, number }: { project: Project; number: number }) {
  const date = new Date(project.created_at)
  const summary = project.short_description || project.detailed_description
  const notes = [
    project.detailed_description !== summary && project.detailed_description,
    project.technologies?.length && `Built with ${project.technologies.join(", ")}.`,
  ].filter((note): note is string => typeof note === "string" && !!note)

  return <article className="fn-entry" id={`entry-${project.id}`}>
    <header><span className="fn-index">Entry {String(number).padStart(2, "0")}</span>
      {Number.isFinite(date.getTime()) && <time dateTime={project.created_at}>{date.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })}</time>}</header>
    {project.thumbnail && <div className="fn-screenshot"><Image src={project.thumbnail} alt={`${project.title} preview`} fill sizes="(max-width: 720px) 100vw, 42vw" unoptimized /><button className="fn-expand" type="button" aria-label={`Enlarge ${project.title} screenshot`} aria-haspopup="dialog">Enlarge ↗</button></div>}
    <h3>{project.title}</h3>{summary && <p>{summary}</p>}
    {notes.length > 0 && <details><summary>Project annotations</summary><ol>{notes.map(note => <li key={note}>{note}</li>)}</ol></details>}
    <div className="fn-links">
      {project.live_demo_url && <a href={project.live_demo_url}>Live demo <ArrowUpRight size={15}/></a>}
      {project.github_url && <a href={project.github_url}>Source code <ArrowUpRight size={15}/></a>}
    </div>
  </article>
}

export default function FieldNotes({ content, portrait, projects, skills, education, experience, certificates, languages, resume, unavailable }: NotebookProps) {
  const featured = projects.find(p => /hand gesture navigator/i.test(p.title)) ?? projects.find(p => p.featured) ?? projects[0]
  const entries = featured ? [featured, ...projects.filter(p => p.id !== featured.id)] : projects
  return <main className="field-notes" id="home">
    <div className="fn-paper">
      <header className="fn-mast"><span>Engineering notebook</span><strong>Field Notes</strong><span>Mohammed Owaies</span></header>
      <section className="fn-cover" aria-label="Introduction">
        <div><p className="fn-kicker">Artificial intelligence &amp; machine learning</p>
          <h1>Mohammed<br/><em>Owaies.</em></h1>
          <p className="fn-deck">{content.hero_subtitle}</p>
          <a className="fn-button" href={featured ? `#entry-${featured.id}` : "#about-copy"}>{featured ? "Open the featured entry" : "Meet the author"} <ArrowDownRight size={20}/></a>
        </div>
        <figure className="fn-print"><div><Image src={portrait} alt="Mohammed Owaies" fill sizes="(max-width: 720px) 80vw, 35vw" unoptimized priority /></div><figcaption>{content.about_role}<span>{content.about_company}</span></figcaption></figure>
      </section>
      <nav className="fn-chapters" aria-label="Notebook chapters">
        {[["projects","Entries"],["about-copy","Profile"],["experience","Journey"],["contact","Contact"]].map(([id,label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        <span className="fn-reading-track" aria-hidden="true"><i/></span>
      </nav>
      <dialog className="fn-viewer" aria-label="Project screenshot">
        <form method="dialog"><strong className="fn-viewer-title"/><button type="submit" autoFocus>Close ×</button></form>
        <div className="fn-viewer-image"/>
      </dialog>
      {unavailable && <p role="status" className="fn-status">Some published records are unavailable in this environment.</p>}
      <section id="projects"><h2>Project entries</h2>
        {entries.length ? <div className="fn-entries">{entries.map((p,i) => <ProjectEntry key={p.id} project={p} number={i+1}/>)}</div> : <p>Project entries will appear here when available.</p>}
      </section>
      <div className="fn-spread">
        <section id="about-copy"><h2>About the author</h2><p>{content.about_text_1}</p><p>{content.about_text_2}</p><p className="fn-index">{content.about_status}</p></section>
        <section id="skills"><h2>Tools &amp; methods</h2><ul className="fn-tags">{skills.map(s => <li key={s.id}>{s.name}</li>)}</ul></section>
      </div>
      <div className="fn-spread">
        <section id="experience"><h2>Experience &amp; education</h2>
          {experience.map(e => <article className="fn-line" key={e.id}><h3>{e.role}</h3><p>{e.company} · {e.period}</p>{e.description && <p>{e.description}</p>}</article>)}
          {education.map(e => <article className="fn-line" key={e.id}><h3>{e.degree}</h3><p>{e.institution}</p><small>{e.period} · {e.status}</small></article>)}
        </section>
        <section id="certificates"><h2>Credentials</h2>
          {certificates.map(c => <article className="fn-line" key={c.id}><h3>{c.title}</h3><p>{c.issuing_organization}</p>{(c.certificate_pdf || c.credential_url) && <a href={c.certificate_pdf ? `/api/certificate?id=${encodeURIComponent(c.id)}` : c.credential_url!}>View credential ↗</a>}</article>)}
          {languages.length > 0 && <><h3>Languages</h3><ul className="fn-tags">{languages.map(l => <li key={l.id}>{l.name} · {l.proficiency_level}</li>)}</ul></>}
        </section>
      </div>
      <footer id="contact"><h2>Correspondence</h2><div className="fn-links"><a href={`mailto:${content.contact_email}`}>{content.contact_email}</a><a href={content.github_url}>GitHub ↗</a><a href={content.linkedin_url}>LinkedIn ↗</a>{resume?.resume_pdf && <a href={`/api/resume/${resume.id}?download=1`}>Download résumé ↓</a>}</div></footer>
    </div>
  </main>
}
