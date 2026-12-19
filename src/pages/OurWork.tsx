import { useEffect, useMemo } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactCTASection from "@/components/ContactCTASection";
import ProjectFilm from "@/components/ProjectFilm";
import PagePreview from "@/components/PagePreview";
import { NEEDS, forNeed, needLabel, onPlatformDomain, type Need, type PortfolioProject } from "@/data/portfolio";
import { usePortfolio } from "@/hooks/useSiteContent";

// Copy: docs/our-work-copy.md. Real screenshots only (PRODUCT.md, principle
// 2). A visitor arrives with a need, so the page is organised by need: pick
// one and the closest build leads, told the same way every time (the problem,
// what we built, what exists now) so cases can be compared at a glance. No
// totals or percentages, because the list is hand-picked rather than
// complete, which is also why the chips carry no counts.

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

// A full case study needs a story and a screenshot, and a real domain: builds
// that only have a platform address go to the bottom list until they do.
const hasCase = (p: PortfolioProject) => Boolean(p.story && p.image) && !onPlatformDomain(p);

// A link to the live site when there is one, otherwise a plain frame. The
// capture scrolls on hover (PagePreview), so a tall page shows itself.
const CaseImage = ({
  project,
  className = "",
  label = true,
}: {
  project: PortfolioProject;
  className?: string;
  /** Show the address over the capture. Off for small thumbnails, which already sit beside a link. */
  label?: boolean;
}) => {
  const Frame = project.url ? "a" : "div";
  return (
    <Frame
      {...(project.url
        ? {
            href: project.url,
            target: "_blank",
            rel: "noreferrer",
            "aria-label": `Visit ${project.displayDomain}`,
          }
        : {})}
      className={`group relative block overflow-hidden border border-foreground/[0.08] bg-card/40 ${className}`}
    >
      {project.image ? (
        <PagePreview src={project.image} title={project.title} />
      ) : (
        <div aria-hidden="true" className="story-standin absolute inset-0" />
      )}
      {label && (
        <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-background/95 to-transparent px-5 pb-4 pt-14 text-sm font-medium text-foreground">
          {project.displayDomain}
          {project.url && (
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          )}
        </span>
      )}
    </Frame>
  );
};

type CaseProps = {
  project: PortfolioProject;
  wide?: boolean;
  onNeed: (need: Need) => void;
  reveal: (i?: number) => object;
};

// One case study. The same three questions in the same order on every
// project, so a reader can compare builds instead of re-learning each layout.
const Case = ({ project, wide = false, onNeed, reveal }: CaseProps) => {
  const story = project.story!;
  return (
    <motion.article
      id={project.id}
      aria-labelledby={`${project.id}-title`}
      {...reveal()}
      className={`scroll-mt-44 ${wide ? "md:col-span-2" : ""}`}
    >
      <div className={wide ? "grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12" : ""}>
        <CaseImage project={project} className={`aspect-[16/10] ${wide ? "lg:col-span-7" : ""}`} />
        <div className={wide ? "lg:col-span-5" : "mt-6"}>
          <p className="text-sm font-medium text-primary">{project.category}</p>
          <h2
            id={`${project.id}-title`}
            className={`mt-2 font-display-refined leading-[1.05] text-foreground ${
              wide ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"
            }`}
          >
            {project.title}
          </h2>
          <dl className="mt-6 space-y-5">
            <div>
              <dt className="text-sm text-muted-foreground">The problem</dt>
              <dd className="mt-1 text-base leading-snug text-foreground/90">{story.problem}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">What we built</dt>
              <dd className="mt-2">
                <ul className="flex flex-wrap gap-2">
                  {story.built.map((item) => (
                    <li key={item} className="border border-primary/30 bg-primary/5 px-3 py-1.5 text-sm text-foreground">
                      {item}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">What exists now</dt>
              <dd className="mt-1 border-l-2 border-secondary pl-4 text-base text-foreground/90">{story.outcome}</dd>
            </div>
          </dl>
          {project.needs && project.needs.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-5 text-sm text-muted-foreground" aria-label="What this build proves">
              {project.needs.map((n) => (
                <li key={n}>
                  <button
                    type="button"
                    onClick={() => onNeed(n)}
                    className="min-h-11 underline decoration-border underline-offset-4 transition-colors motion-snap hover:text-primary hover:decoration-primary"
                  >
                    {needLabel(n)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {project.film && (
        <div className="mt-10">
          <ProjectFilm film={project.film} />
        </div>
      )}
    </motion.article>
  );
};

const OurWork = () => {
  const projects = usePortfolio();
  const reduce = useReducedMotion();
  const location = useLocation();
  const [params, setParams] = useSearchParams();

  const raw = params.get("need");
  const need: Need | "all" = NEEDS.some((n) => n.id === raw) ? (raw as Need) : "all";

  // Only offer a need that at least one project proves.
  const offered = useMemo(
    () => NEEDS.filter((n) => projects.some((p) => p.needs?.includes(n.id))),
    [projects],
  );

  const results = useMemo(() => forNeed(projects, need), [projects, need]);
  const cases = results.filter(hasCase);
  const ledger = results
    .filter((p) => !hasCase(p))
    .sort((a, b) => Number(onPlatformDomain(a)) - Number(onPlatformDomain(b)));
  const [lead, ...rest] = cases;

  // The grid is two columns. A film makes a case wide, and so does a last
  // case that would otherwise sit alone beside an empty half.
  const wideAt = (() => {
    let col = 0;
    return rest.map((p, i) => {
      if (p.film) {
        col = 0;
        return true;
      }
      const alone = col === 0 && i === rest.length - 1;
      col = alone ? 0 : (col + 1) % 2;
      return alone;
    });
  })();

  const choose = (next: Need | "all") => {
    const q = new URLSearchParams(params);
    if (next === "all") q.delete("need");
    else q.set("need", next);
    setParams(q, { replace: true, preventScrollReset: true });
  };

  // A link from the home page lands on #project-id; the router does not
  // scroll to hashes on its own, and the case may be lower than the fold.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 250);
    return () => window.clearTimeout(t);
  }, [location.hash]);

  const reveal = (i = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.7, delay: i * 0.08, ease: EASE },
  });

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Our Work"
        description="Brands and platforms built by Digital Creatives Hub, sorted by what you need: the problem each one had, what we built, and what exists now."
        path="/our-work"
      />
      <Navbar />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden pt-32 pb-10 md:pt-40 md:pb-14">
          <div className="blueprint-grid" />
          <div className="container-narrow relative z-10">
            <h1 className="font-display-refined hero-animate max-w-4xl text-balance text-[2.6rem] leading-[1.02] text-foreground sm:text-6xl lg:text-7xl">
              Built to move. <span className="text-primary">Still moving.</span>
            </h1>
            <p
              className="hero-animate mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground"
              style={{ animationDelay: "120ms" }}
            >
              A hand-picked selection of the brands and platforms we&rsquo;ve shipped. Start with what you need.
            </p>
          </div>
        </section>

        {/* Choose a need: the closest build leads. Sticky so it stays in reach
            while reading the cases; the chips scroll sideways on a phone. */}
        <div className="sticky top-[4.5rem] z-30 border-y border-border/40 bg-background/90 backdrop-blur-md">
          <div className="container-narrow">
            <p id="needs-label" className="label-mono pt-3">
              What do you need?
            </p>
            <div
              role="group"
              aria-labelledby="needs-label"
              className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-3 pt-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
            >
              {[{ id: "all" as const, label: "All work" }, ...offered].map((n) => {
                const active = need === n.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => choose(n.id)}
                    className={`min-h-11 shrink-0 snap-start whitespace-nowrap border px-3.5 text-sm transition-colors motion-snap ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border/60 text-foreground/80 hover:border-primary/50 hover:text-foreground"
                    }`}
                  >
                    {n.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {need === "all" ? "Showing all work." : `Showing work for: ${needLabel(need)}.`}
        </p>

        {/* Results. Keyed by the chosen need so a change reads as a new set. */}
        <motion.div
          key={need}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {need !== "all" && (
            <div className="container-narrow pt-10">
              <p className="max-w-xl text-base text-muted-foreground">
                Builds that prove <span className="text-foreground">{needLabel(need).toLowerCase()}</span>, closest first.
              </p>
            </div>
          )}

          {results.length === 0 && (
            <div className="container-narrow py-24">
              <p className="text-lg text-foreground">Nothing here yet.</p>
              <button
                type="button"
                onClick={() => choose("all")}
                className="mt-4 min-h-11 border border-primary px-5 text-sm text-primary transition-colors motion-snap hover:bg-primary hover:text-primary-foreground"
              >
                Show all work
              </button>
            </div>
          )}

          {lead && (
            <section aria-label="Closest match" className="container-narrow pt-12 md:pt-16">
              <Case project={lead} wide onNeed={choose} reveal={reveal} />
            </section>
          )}

          {rest.length > 0 && (
            <section aria-label="More case studies" className="container-narrow">
              <div className="grid gap-x-10 gap-y-20 border-t border-border/40 pt-16 mt-16 md:grid-cols-2 md:pt-20 md:mt-20">
                {rest.map((project, i) => (
                  <Case key={project.id} project={project} wide={wideAt[i]} onNeed={choose} reveal={reveal} />
                ))}
              </div>
            </section>
          )}

          {ledger.length > 0 && (
            <section aria-labelledby="more-heading" className="container-narrow py-20 md:py-28">
              <h2 id="more-heading" className="font-display-refined text-4xl leading-[1.05] text-foreground sm:text-5xl">
                More we&rsquo;ve shipped.
              </h2>
              <ul className="mt-12 divide-y divide-border/40 border-y border-border/40">
                {ledger.map((project, i) => (
                  <motion.li
                    key={project.id}
                    id={project.id}
                    {...reveal(i)}
                    className="grid scroll-mt-44 gap-5 py-8 sm:grid-cols-[11rem_1fr] sm:items-center md:grid-cols-[11rem_1fr_auto] md:gap-8"
                  >
                    <CaseImage project={project} label={false} className="aspect-[16/10]" />
                    <div>
                      <p className="text-sm font-medium text-primary">{project.category}</p>
                      <h3 className="mt-1 font-heading text-xl font-medium tracking-tight text-foreground">
                        {project.title}
                      </h3>
                      <p className="mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">
                        {project.description}
                      </p>
                    </div>
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary transition-colors motion-snap hover:text-primary/80"
                      >
                        Visit {project.displayDomain}
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                  </motion.li>
                ))}
              </ul>
            </section>
          )}
        </motion.div>

        <ContactCTASection />
      </main>

      <Footer />
    </div>
  );
};

export default OurWork;
