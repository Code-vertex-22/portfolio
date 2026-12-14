import { useState } from "react";
import { ArrowUpRight, ExternalLink, FolderGit2, Layers, Sparkles } from "lucide-react";
import { GitHubIcon } from "../components/BrandIcons";
import Reveal from "../components/Reveal";
import SectionHeading from "../site/SectionHeading";
import Modal from "../components/Modal";
import ProjectCover from "../components/ProjectCover";

function ProjectLinks({ project, compact = false }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {project.live_url && (
        <a
          href={project.live_url}
          target="_blank"
          rel="noopener noreferrer"
          className={compact ? "btn-primary px-4 py-2.5 text-xs" : "btn-primary px-5 py-3 text-sm"}
        >
          <ExternalLink className="h-4 w-4" /> Live demo
        </a>
      )}
      {project.github_url && (
        <a
          href={project.github_url}
          target="_blank"
          rel="noopener noreferrer"
          className={compact ? "btn-secondary px-4 py-2.5 text-xs" : "btn-secondary px-5 py-3 text-sm"}
        >
          <GitHubIcon className="h-4 w-4" /> GitHub
        </a>
      )}
      {!project.live_url && !project.github_url && (
        <span className="text-xs italic text-muted">Repository links coming soon</span>
      )}
    </div>
  );
}

function ProjectModal({ project, onClose }) {
  if (!project) return null;
  const paragraphs = (project.description || project.summary || "").split(/\n{2,}/).filter(Boolean);

  return (
    <Modal open={Boolean(project)} onClose={onClose} title={project.title} size="lg">
      <div className="overflow-hidden rounded-2xl border border-line">
        <ProjectCover project={project} className="aspect-[16/9]" />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {project.year && <span className="chip">{project.year}</span>}
        {project.tech?.map((tech) => (
          <span key={tech} className="chip">
            {tech}
          </span>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="text-[15px] leading-relaxed text-muted">
            {paragraph}
          </p>
        ))}
      </div>

      <div className="mt-7">
        <ProjectLinks project={project} />
      </div>
    </Modal>
  );
}

export default function Projects({ projects }) {
  const [selected, setSelected] = useState(null);
  const featured = projects.find((project) => project.featured) || projects[0];
  const rest = projects.filter((project) => project.id !== featured?.id);

  return (
    <section id="projects" className="relative py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading
          index="03"
          label="Selected work"
          title="A space for my work."
          description="Frontend projects and UI/UX designs will be added here."
        />

        {projects.length === 0 ? (
          <Reveal className="mt-12">
            <div className="card flex flex-col items-center gap-4 px-6 py-16 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand">
                <FolderGit2 className="h-6 w-6" />
              </span>
              <div>
                <h3 className="text-lg font-semibold">Projects are on the way</h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                  My project collection will appear here once the repositories are added.
                </p>
              </div>
              <a href="#contact" className="btn-secondary px-5 py-2.5 text-xs">
                Start a conversation <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </Reveal>
        ) : (
          <>
            <Reveal className="mt-12">
              <article className="group card overflow-hidden transition-shadow duration-500 hover:shadow-lift lg:grid lg:grid-cols-[1.06fr_0.94fr]">
                <div className="relative min-h-[240px] overflow-hidden lg:min-h-[420px]">
                  <ProjectCover
                    project={featured}
                    priority
                    className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="flex flex-col p-7 sm:p-9">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/15 bg-brand-soft px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand">
                      <Sparkles className="h-3 w-3" /> Featured
                    </span>
                    {featured.year && (
                      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                        {featured.year}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-2xl font-semibold leading-tight sm:text-[2rem]">
                    {featured.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{featured.summary}</p>

                  {featured.tech?.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {featured.tech.map((tech) => (
                        <span key={tech} className="chip">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-7">
                    <button
                      type="button"
                      onClick={() => setSelected(featured)}
                      className="btn-primary group/btn px-5 py-3 text-sm"
                    >
                      View case study
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                    </button>
                    <ProjectLinks project={featured} compact />
                  </div>
                </div>
              </article>
            </Reveal>

            {rest.length > 0 && (
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {rest.map((project, index) => (
                  <Reveal key={project.id} delay={index * 80}>
                    <article className="group card flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                      <div className="relative aspect-[16/9] overflow-hidden">
                        <ProjectCover
                          project={project}
                          className="h-full w-full transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-lg font-semibold leading-snug">{project.title}</h3>
                          {project.year && (
                            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-widest text-muted">
                              {project.year}
                            </span>
                          )}
                        </div>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                          {project.summary}
                        </p>
                        {project.tech?.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {project.tech.slice(0, 4).map((tech) => (
                              <span key={tech} className="chip">
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="mt-auto flex items-center justify-between gap-2 pt-5">
                          <button
                            type="button"
                            onClick={() => setSelected(project)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand transition-colors hover:text-brand-strong"
                          >
                            View details <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                          <div className="flex items-center gap-1">
                            {project.github_url && (
                              <a
                                href={project.github_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${project.title} on GitHub`}
                                className="grid h-8 w-8 place-items-center rounded-full text-muted transition hover:bg-brand-soft hover:text-brand"
                              >
                                <GitHubIcon className="h-4 w-4" />
                              </a>
                            )}
                            {project.live_url && (
                              <a
                                href={project.live_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${project.title} live site`}
                                className="grid h-8 w-8 place-items-center rounded-full text-muted transition hover:bg-brand-soft hover:text-brand"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )}

            <Reveal delay={120}>
              <p className="mt-8 flex items-center justify-center gap-2 text-xs text-muted">
                <Layers className="h-3.5 w-3.5 text-brand/60" />
                More experiments and case studies are added as they ship.
              </p>
            </Reveal>
          </>
        )}
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
