import type { Certificate, Education, Experience, Language, Project, Resume, Skill } from "@/types/portfolio"
import MotionDeck from "./motion-deck"
type WorkInMotionProps = {
  content: Record<string, string>
  portrait: string
  projects: Project[]
  skills: Skill[]
  education: Education[]
  experience: Experience[]
  certificates: Certificate[]
  languages: Language[]
  resume: Pick<Resume, "id" | "label" | "resume_pdf" | "preview_image"> | null
}


export default function WorkInMotion({content,portrait,projects,skills,education,experience,certificates,languages,resume}:WorkInMotionProps) {
 return <main id="home" className="ox-site">
   <MotionDeck projects={projects} portrait={portrait}/>
      <div className="ox-spread">
        <section id="about-copy"><h2>Profile &amp; skills</h2><p>{content.about_text_1}</p><p>{content.about_text_2}</p><p className="ox-index">{content.about_status}</p></section>
        <section id="skills"><h2>Tools &amp; methods</h2><ul className="ox-tags">{skills.map(s => <li key={s.id}>{s.name}</li>)}</ul></section>
      </div>
      <div className="ox-spread ox-journey">
        <section id="experience"><h2>Experience &amp; education</h2>
          {experience.map(e => <article className="ox-line" key={e.id}><h3>{e.role}</h3><p>{e.company} · {e.period}</p>{e.description && <p>{e.description}</p>}</article>)}
          {education.map(e => <article className="ox-line" key={e.id}><h3>{e.degree}</h3><p>{e.institution}</p><small>{e.period} · {e.status}</small></article>)}
        </section>
        <section id="certificates"><h2>Credentials</h2>
          <div className="ox-credential-list">{certificates.map(c => <article className="ox-line" key={c.id}><h3>{c.title}</h3><p>{c.issuing_organization}</p>{(c.certificate_pdf || c.credential_url) && <a href={c.certificate_pdf ? `/api/certificate?id=${encodeURIComponent(c.id)}` : c.credential_url!}>View credential ↗</a>}</article>)}</div>
          {languages.length > 0 && <><h3>Languages</h3><ul className="ox-tags">{languages.map(l => <li key={l.id}>{l.name} · {l.proficiency_level}</li>)}</ul></>}
        </section>
      </div>
      <footer id="contact"><h2>Let’s build something.</h2><div className="ox-links"><a href={`mailto:${content.contact_email}`}>{content.contact_email}</a><a href={content.github_url}>GitHub ↗</a><a href={content.linkedin_url}>LinkedIn ↗</a>{resume?.resume_pdf && <a href={`/api/resume/${resume.id}?download=1`}>Download résumé ↓</a>}</div></footer>
  </main>
}
