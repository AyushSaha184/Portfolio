import { Github, Linkedin } from 'lucide-react';
import { NAV_ITEMS, PROFILE, PROJECTS } from '../data/portfolio';

export function Footer() {
  return (
    <footer className="relative bg-[#f1f6f9] text-[#0f1318] pt-6 pb-[max(2rem,env(safe-area-inset-bottom,0px))] sm:pb-[max(3rem,env(safe-area-inset-bottom,0px))]">
      <div className="container-shell">
        <div className="rounded-[24px] sm:rounded-[32px] bg-white px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12 shadow-[0_22px_56px_-26px_rgba(12,26,48,0.08)] border border-black/[0.04]">
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 pb-12 sm:pb-16 lg:pb-24">
            {/* Projects Column */}
            <div>
              <p className="text-[13px] font-medium text-[#8d98a4] mb-4">
                Projects
              </p>
              <ul className="flex flex-col gap-2.5">
                {PROJECTS.slice(0, 5).map((project) => (
                  <li key={project.id}>
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[15px] font-medium text-[#0f1318] hover:text-[#0099ff] transition-colors"
                    >
                      {project.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pages Column */}
            <div>
              <p className="text-[13px] font-medium text-[#8d98a4] mb-4">
                Portfolio
              </p>
              <ul className="flex flex-col gap-2.5">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="text-[15px] font-medium text-[#0f1318] hover:text-[#0099ff] transition-colors"
                    >
                      {item.label.charAt(0) + item.label.slice(1).toLowerCase()}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#contact"
                    className="text-[15px] font-medium text-[#0f1318] hover:text-[#0099ff] transition-colors"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Column */}
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-[#8d98a4] mb-4">
                Contact
              </p>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="text-[15px] font-medium text-[#0f1318] hover:text-[#0099ff] transition-colors [overflow-wrap:anywhere]"
                  >
                    {PROFILE.email}
                  </a>
                </li>
                <li>
                  <a
                    href="#contact"
                    className="text-[15px] font-medium text-[#0f1318] hover:text-[#0099ff] transition-colors"
                  >
                    Send a message
                  </a>
                </li>
              </ul>
            </div>

            {/* Social Column */}
            <div>
              <p className="text-[13px] font-medium text-[#8d98a4] mb-4">
                Follow
              </p>
              <div className="flex items-center gap-1 text-[#0f1318]">
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:text-[#0099ff] hover:bg-black/[0.04] transition-colors"
                >
                  <Linkedin className="w-6 h-6" />
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="inline-flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full hover:text-[#0099ff] hover:bg-black/[0.04] transition-colors"
                >
                  <Github className="w-6 h-6" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4">
            <span className="text-[20px] font-bold tracking-[-0.03em] text-[#0f1318]">
              {PROFILE.brand}
            </span>

            <div className="flex flex-col sm:items-end gap-1.5 text-[13px] text-[#7c8794]">
              <p>
                {PROFILE.name} © {new Date().getFullYear()}
              </p>
              <a
                href="#start"
                className="text-[#535c66] hover:text-[#0f1318] transition-colors"
              >
                Up
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
