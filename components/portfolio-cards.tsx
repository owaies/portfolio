import Image from "next/image"
import { Code2, ExternalLink, GraduationCap } from "lucide-react"
import type { Education, Project } from "@/types/portfolio"

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="portfolio-project">
      <div className="portfolio-project-media">
        {project.thumbnail
          ? <Image src={project.thumbnail} alt="" fill sizes="(max-width: 700px) 100vw, 400px" unoptimized />
          : <Code2 size={36} aria-hidden="true" />}
      </div>
      <div className="portfolio-project-body">
        <small>{project.deployment_type === "deployed" ? "Deployed" : "Local"} · {project.tag || "Project"}</small>
        <h3>{project.title}</h3>
        <p>{project.short_description || project.detailed_description}</p>
        {!!project.technologies?.length && <ul aria-label="Technologies">{project.technologies.slice(0, 5).map(tech => <li key={tech}>{tech}</li>)}</ul>}
        <div className="portfolio-project-actions">
          {project.live_demo_url && <a href={project.live_demo_url} target="_blank" rel="noreferrer"><ExternalLink size={14}/>Live demo</a>}
          {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer"><Code2 size={14}/>Code</a>}
        </div>
      </div>
    </article>
  )
}

export function EducationCard({ item }: { item: Education }) {
  const normalizePeriod = (text: string) => text.replace(/[–—]/g, "-").replace(/\s/g, "")
  const details = item.details?.trim()
  return (
    <article className="portfolio-education">
      <GraduationCap size={20} aria-hidden="true" />
      <h3>{item.degree}</h3>
      <p>{item.institution}</p>
      <div className="education-period"><span>{item.period}</span>{item.status && <span>{item.status}</span>}</div>
      {details && normalizePeriod(details) !== normalizePeriod(item.period || "") && <p className="education-result">{details}</p>}
    </article>
  )
}
