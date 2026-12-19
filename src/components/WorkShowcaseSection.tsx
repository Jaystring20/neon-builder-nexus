import { useLayoutEffect, useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { portfolioProjects, showcaseOrder, needLabel } from "@/data/portfolio";
import PagePreview from "@/components/PagePreview";

/**
 * Scroll-driven horizontal gallery.
 *
 * The section is tall; the viewport-height panel inside it is sticky. As you
 * scroll the tall section, the panel stays put and the card track translates
 * sideways — so vertical scrolling reads as horizontal travel. This is the
 * pattern from the reference: a headline pinned on the left while the work
 * moves past it.
 *
 * It exists because the page was a column of prose. A reader scrolling past
 * six text sections has nothing to look at; this gives the work itself a
 * turn, and it is the one place the portfolio is shown rather than described.
 *
 * Scroll travel is derived from the card count rather than hardcoded, so
 * adding a project lengthens the section instead of speeding the track up.
 */

// One flagship per need, then the strongest of the rest (see showcaseOrder),
// so the first screens show the range of what we build rather than the first
// eight entries in a file. Each card opens its case on Our Work.
const SHOWCASE = showcaseOrder(portfolioProjects, 8);


const WorkShowcaseSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    // Track from the moment the panel pins to the moment it unpins, so the
    // track starts moving exactly when the section takes over the viewport.
    offset: ["start start", "end end"],
  });

  /**
   * Travel is measured, not calculated in CSS.
   *
   * The obvious version interpolates to a calc() string mixing px, vw and rem.
   * Framer-motion interpolates plain numbers reliably and mixed-unit calc()
   * strings unreliably, so this measures the real track and viewport and hands
   * useTransform two numbers. It also self-corrects: the measurement re-runs on
   * resize, so the last card lands flush at any width instead of overshooting
   * on wide displays and stopping short on narrow ones.
   */
  const [travel, setTravel] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      // scrollWidth is the full content width including the trailing link;
      // clientWidth is what fits. The difference is exactly how far to move.
      const overflow = track.scrollWidth - track.clientWidth;
      setTravel(overflow > 0 ? overflow : 0);
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Images arriving late change scrollWidth, so re-measure once they settle
  // rather than trusting the first-paint number.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const imgs = Array.from(track.querySelectorAll("img"));
    const pending = imgs.filter((img) => !img.complete);
    if (pending.length === 0) return;

    const remeasure = () => {
      const t = trackRef.current;
      if (!t) return;
      const overflow = t.scrollWidth - t.clientWidth;
      setTravel(overflow > 0 ? overflow : 0);
    };
    pending.forEach((img) => img.addEventListener("load", remeasure, { once: true }));
    return () => pending.forEach((img) => img.removeEventListener("load", remeasure));
  }, []);

  const x = useTransform(scrollYProgress, [0, 1], [0, -travel]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="work-showcase-heading"
      // Height drives how long the pin lasts. One viewport per card is the
      // ratio that felt right in the reference — less and the track whips
      // past, more and it drags.
      style={{ height: `${SHOWCASE.length * 60}vh` }}
      className="relative"
    >
      {/* pt clears the fixed navbar. Without it the panel centres against the
          full viewport and the heading sits underneath the nav bar, which is
          only visible once the section pins — the geometry looks correct in
          every measurement right up until you look at it. */}
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-20 md:pt-24">
        <div className="container-narrow mb-4 md:mb-6">
          <div className="max-w-md">
            <p className="label-mono mb-2">Selected work</p>
            <h2
              id="work-showcase-heading"
              className="font-display-refined mb-2 text-2xl leading-tight text-foreground md:text-3xl"
            >
              Pick the problem. See what we built.
            </h2>
            <p className="text-sm text-muted-foreground">
              Each tile opens the full case: the problem, what we built, what exists now.
            </p>
          </div>
        </div>

        {/* The moving track. Padding-left matches the container so the first
            card starts on the same vertical edge as the headline above it. */}
        <motion.ul
          ref={trackRef}
          style={reduceMotion ? undefined : { x }}
          className={
            "flex list-none gap-6 pl-4 sm:pl-6 lg:pl-8 " +
            // Reduced motion gets a plain horizontal scroller — same content,
            // same order, driven by the reader instead of by the page.
            (reduceMotion ? "overflow-x-auto pb-4" : "")
          }
        >
          {SHOWCASE.map((project) => {
            const Icon = project.icon;
            // Width is responsive rather than a fixed 460px: at 460 the card
            // stands 374px tall, which together with the header overflows a
            // short viewport and clips the captions. Because travel is
            // measured from the DOM, shrinking the cards needs no other
            // change — the track re-measures itself.
            return (
              <li key={project.id} className="w-[300px] shrink-0 sm:w-[380px] lg:w-[440px]">
                <Link
                  to={`/our-work#${project.id}`}
                  className="group block border border-border/40 bg-card/30 backdrop-blur-sm transition-colors motion-snap hover:border-primary/40"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-muted/20">
                    {project.image ? (
                      <PagePreview src={project.image} title={project.title} />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Icon className="h-12 w-12 text-primary/25" aria-hidden="true" />
                      </div>
                    )}

                    <div className="absolute right-3 top-3 translate-y-1 opacity-0 transition-all motion-snap group-hover:translate-y-0 group-hover:opacity-100">
                      <div className="bg-primary p-1.5 text-primary-foreground">
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border/30 p-5">
                    <p className="label-mono mb-2">
                      {project.needs?.[0] ? needLabel(project.needs[0]) : project.category}
                    </p>
                    <h3 className="text-base font-semibold leading-snug text-foreground transition-colors motion-snap group-hover:text-primary">
                      {project.title}
                    </h3>
                  </div>
                </Link>
              </li>
            );
          })}

          <li className="flex shrink-0 items-center pr-8" style={{ width: 280 }}>
            <Link
              to="/our-work"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors motion-snap hover:text-primary/80"
            >
              See all work
              <ArrowUpRight className="h-4 w-4 transition-transform motion-snap group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </li>
        </motion.ul>
      </div>
    </section>
  );
};

export default WorkShowcaseSection;
