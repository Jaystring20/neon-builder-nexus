import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactCTASection from "@/components/ContactCTASection";
import overview from "@/assets/case-studies/sentra/overview.webp";
import insights from "@/assets/case-studies/sentra/insights.webp";
import evidence from "@/assets/case-studies/sentra/evidence.webp";
import alerts from "@/assets/case-studies/sentra/alerts.webp";

// Sentra is a prototype and every figure here comes from its sample dataset.
// Keep the "sample data" wording until there is a live client to describe
// (PRODUCT.md: never call something a result unless it is measured).

const steps = [
  { title: "Collect", text: "Emails labelled Feedback in Gmail are picked up automatically, every minute." },
  { title: "Understand", text: "AI identifies the sentiment, topic, problem and severity, and writes a one-line summary." },
  { title: "Organise", text: "Each email becomes one row in a Google Sheet your team can open, check and correct." },
  { title: "Act", text: "The dashboard shows trends, recurring problems and alerts, with the original emails one click away." },
];

const views = [
  { title: "What is getting worse", text: "Issues reported more often than in the previous period." },
  { title: "What is urgent", text: "High-severity problems, such as duplicate charges." },
  { title: "What is working", text: "The things customers consistently praise." },
  { title: "What is being done", text: "A status for each issue, from New to Resolved." },
];

const decisions = [
  {
    title: "AI reads. Fixed rules decide.",
    text: "AI interprets each message. Clear rules decide what counts as a trend or an alert, so the same data always gives the same answer and anyone can check why an alert appeared.",
  },
  {
    title: "Every insight shows its evidence.",
    text: "Behind each trend and alert is a button that opens the messages it came from. You read what customers said, not just a chart about them.",
  },
  {
    title: "A failed analysis never loses an email.",
    text: "If the AI can't analyse a message, it is still saved and marked for a person to review.",
  },
];

const Shot = ({ src, alt, caption, priority = false }: { src: string; alt: string; caption: string; priority?: boolean }) => (
  <figure>
    <img
      src={src}
      alt={alt}
      width={1920}
      height={1200}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className="h-auto w-full border border-foreground/[0.08]"
    />
    <figcaption className="mt-3 text-sm text-muted-foreground">{caption}</figcaption>
  </figure>
);

const heading = "font-display-refined text-3xl leading-[1.05] text-foreground sm:text-4xl";

const Sentra = () => {
  // The router keeps the scroll position, so a click low on the list page
  // would otherwise open this one partway down.
  useEffect(() => window.scrollTo({ top: 0, behavior: "instant" }), []);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Sentra: customer feedback intelligence"
        description="Use case: how an AI workflow turns a feedback inbox into a live view of trends, recurring problems and alerts, with the original emails behind every insight."
        path="/case-studies/sentra"
      />
      <Navbar />

      <main>
        <section className="relative overflow-hidden pt-32 pb-12 md:pt-40 md:pb-16">
          <div className="blueprint-grid" />
          <div className="container-narrow relative z-10">
            <Link
              to="/case-studies"
              className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-primary"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              All case studies
            </Link>
            <p className="mt-8 text-sm font-medium text-primary">Use case: Sentra</p>
            <h1 className="font-display-refined hero-animate mt-3 max-w-4xl text-balance text-[2.6rem] leading-[1.02] text-foreground sm:text-6xl lg:text-7xl">
              Spot customer problems <span className="text-primary">before they spread.</span>
            </h1>
            <p
              className="hero-animate mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground"
              style={{ animationDelay: "120ms" }}
            >
              Sentra reads customer emails as they arrive and turns them into a live view of what needs fixing, what is
              working and what is getting worse.
            </p>
            <dl className="mt-10 grid gap-6 border-y border-border/40 py-6 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-muted-foreground">Suits</dt>
                <dd className="mt-1 text-base text-foreground">Online stores, service businesses and support teams</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Built with</dt>
                <dd className="mt-1 text-base text-foreground">Gmail, n8n, Gemini, Google Sheets and a custom dashboard</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Status</dt>
                <dd className="mt-1 text-base text-foreground">Working prototype, shown with sample data</dd>
              </div>
            </dl>
            <div className="mt-10">
              <Shot
                src={overview}
                alt="Sentra overview dashboard with feedback totals, a trend chart and a sentiment breakdown"
                caption="The overview: how customers feel and what they talk about most. Sample data."
                priority
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="problem" className="container-narrow py-14 md:py-20">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
            <h2 id="problem" className={`${heading} lg:col-span-5`}>One complaint looks like a bad day.</h2>
            <p className="text-lg leading-relaxed text-foreground/90 lg:col-span-7">
              Your customers are already telling you what to fix. The message is just spread across hundreds of emails.
              Read one by one, it is hard to tell a single bad day from a pattern that is costing you customers.
            </p>
          </div>
        </section>

        <section aria-labelledby="how" className="container-narrow py-14 md:py-20">
          <h2 id="how" className={heading}>From inbox to action.</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t border-primary/40 pt-5">
                <h3 className="font-heading text-xl font-medium tracking-tight text-foreground">
                  <span className="text-primary">{i + 1}.</span> {s.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="views" className="container-narrow py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <h2 id="views" className={heading}>What your team can see.</h2>
              <dl className="mt-8 divide-y divide-border/40 border-y border-border/40">
                {views.map((v) => (
                  <div key={v.title} className="py-4">
                    <dt className="text-base font-medium text-foreground">{v.title}</dt>
                    <dd className="mt-1 text-base text-muted-foreground">{v.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-7">
              <Shot
                src={alerts}
                alt="Sentra alerts page listing six active alerts above a table of issues"
                caption="Alerts and issues, each with its supporting feedback. Sample data."
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="example" className="container-narrow py-14 md:py-20">
          <div className="max-w-2xl">
            <h2 id="example" className={heading}>See it work.</h2>
            <p className="mt-5 text-lg leading-relaxed text-foreground/90">
              In our sample data for a fictional store, reports of slow support replies rise from 3 to 30 between one
              30-day period and the next. Sentra flags the trend, raises an alert and gathers all 30 messages in one
              place.
            </p>
          </div>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            <Shot
              src={insights}
              alt="Sentra insights page showing slow support response time as an emerging trend"
              caption="Sentra flags what is changing. Sample data."
            />
            <Shot
              src={evidence}
              alt="A side panel listing the customer messages behind the slow support insight"
              caption="One click opens the messages behind it. Sample data."
            />
          </div>
        </section>

        <section aria-labelledby="trust" className="container-narrow py-14 md:py-20">
          <h2 id="trust" className={heading}>Built to be checked.</h2>
          <ul className="mt-8">
            {decisions.map((d) => (
              <li key={d.title} className="grid gap-3 border-t border-border/40 py-8 md:grid-cols-[1fr_1.4fr] md:gap-12">
                <h3 className="font-heading text-xl font-medium tracking-tight text-foreground sm:text-2xl">{d.title}</h3>
                <p className="text-base leading-relaxed text-muted-foreground">{d.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="yours" className="container-narrow py-14 md:py-20">
          <div className="max-w-2xl border-l-2 border-secondary pl-6">
            <h2 id="yours" className={heading}>Make it yours.</h2>
            <p className="mt-5 text-lg leading-relaxed text-foreground/90">
              The themes, severity levels and alert rules can be adapted to your business. For live customer data, secure
              logins and private data storage would be part of the setup.
            </p>
            <p className="mt-6 text-base text-muted-foreground">
              More on{" "}
              <Link to="/services/ai-automation" className="font-medium text-primary hover:text-foreground">
                AI and automation
              </Link>
            </p>
          </div>
        </section>

        <ContactCTASection />
      </main>

      <Footer />
    </div>
  );
};

export default Sentra;
