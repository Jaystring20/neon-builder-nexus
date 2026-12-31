import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactCTASection from "@/components/ContactCTASection";
import sentraOverview from "@/assets/case-studies/sentra/overview.webp";

const studies = [
  {
    slug: "sentra",
    label: "Use case: AI and automation",
    title: "Sentra",
    line: "Turn a feedback inbox into a live view of what customers need.",
    status: "Working prototype, shown with sample data.",
    image: sentraOverview,
    imageAlt: "The Sentra overview dashboard, showing sample customer feedback",
  },
];

const CaseStudies = () => (
  <div className="min-h-screen bg-background">
    <SEO
      title="Case Studies"
      description="A closer look at what Digital Creatives Hub builds: the problem, how the system works and the decisions behind it."
      path="/case-studies"
    />
    <Navbar />

    <main>
      <section className="relative overflow-hidden pt-32 pb-12 md:pt-40 md:pb-16">
        <div className="blueprint-grid" />
        <div className="container-narrow relative z-10">
          <h1 className="font-display-refined hero-animate max-w-4xl text-balance text-[2.6rem] leading-[1.02] text-foreground sm:text-6xl lg:text-7xl">
            Case studies. <span className="block text-primary">How it works, and why.</span>
          </h1>
          <p
            className="hero-animate mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground"
            style={{ animationDelay: "120ms" }}
          >
            A closer look at what we build: the problem, the system and the decisions behind it.
          </p>
        </div>
      </section>

      <section aria-label="All case studies" className="container-narrow pb-12">
        <ul>
          {studies.map((s) => (
            <li key={s.slug} className="border-t border-border/40 py-10 md:py-14">
              <Link
                to={`/case-studies/${s.slug}`}
                className="group grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12"
              >
                <img
                  src={s.image}
                  alt={s.imageAlt}
                  width={1920}
                  height={1200}
                  className="h-auto w-full border border-foreground/[0.08] lg:col-span-7"
                />
                <div className="lg:col-span-5">
                  <p className="text-sm font-medium text-primary">{s.label}</p>
                  <h2 className="mt-2 font-display-refined text-4xl leading-[1.05] text-foreground sm:text-5xl">
                    {s.title}
                  </h2>
                  <p className="mt-4 text-lg leading-snug text-foreground/90">{s.line}</p>
                  <p className="mt-3 text-sm text-muted-foreground">{s.status}</p>
                  <span className="mt-6 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-primary group-hover:text-foreground">
                    Read the use case
                    <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className="border-t border-border/40 pt-8 text-base text-muted-foreground">
          Looking for live sites and platforms?{" "}
          <Link to="/our-work" className="font-medium text-primary hover:text-foreground">
            See our work
          </Link>
        </p>
      </section>

      <ContactCTASection />
    </main>

    <Footer />
  </div>
);

export default CaseStudies;
