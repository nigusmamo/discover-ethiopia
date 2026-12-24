import Image from "next/image";
import Link from "next/link";
import {
  ALL_PHOTOS,
  BETE_GIYORGIS,
  CHURCH_GROUPS,
  GONDAR,
  LALIBELA,
  MISSION_PHOTO,
  type HeritageSite,
  type Photo,
} from "@/features/catalogue/heritage";
import HeroScene from "./HeroScene";

/*
 * Landing page sections. All are server components; the only client pieces are
 * the header, the 3D hero backdrop and the scroll-reveal observer.
 */

function Arrow({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden>
      <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function Credit({ photo, className = "" }: { photo: Photo; className?: string }) {
  return (
    <p className={`text-[11px] leading-snug text-sand/80 ${className}`}>
      Photo:{" "}
      <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-limestone-2 hover:underline">
        {photo.author}
      </a>
      ,{" "}
      <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-limestone-2 hover:underline">
        {photo.license}
      </a>
    </p>
  );
}

function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <p className="eyebrow flex items-center gap-4 text-bronze">
      <span className="tabular-nums text-sand">{index}</span>
      <span className="h-px w-10 bg-bronze/50" />
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ Hero */

export function Hero() {
  return (
    <section id="top" className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-basalt">
      {/* Still render of the reconstruction: shown first, and kept where 3D is unavailable. */}
      <Image
        src="/images/hero-poster.jpg"
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover object-[72%_50%]"
      />
      <div className="absolute inset-0 -z-20">
        <HeroScene />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-basalt via-basalt/20 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-36 bg-linear-to-b from-basalt/55 to-transparent" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-basalt/75 via-basalt/15 to-transparent" />

      <div className="mx-auto w-full max-w-7xl px-5 pb-16 pt-32 sm:px-8 md:pb-24">
        <p className="eyebrow hero-rise text-bronze [--rise-delay:100ms]">Digital heritage of Ethiopia</p>
        <h1 className="hero-rise mt-6 max-w-4xl font-display text-[2.75rem] leading-[1.02] font-medium tracking-[-0.01em] text-limestone [--rise-delay:200ms] sm:text-6xl lg:text-[5.25rem]">
          History is not just something you read.{" "}
          <em className="font-normal text-limestone-2">It&rsquo;s somewhere you can go.</em>
        </h1>
        <p className="hero-rise mt-7 max-w-xl text-base leading-relaxed text-limestone-2 [--rise-delay:350ms] sm:text-lg">
          Step inside Ethiopia&rsquo;s extraordinary historical places. Explore their architecture, uncover their stories and experience
          heritage in an entirely new way.
        </p>
        <div className="hero-rise mt-10 flex flex-col gap-3 [--rise-delay:500ms] sm:flex-row sm:items-center sm:gap-4">
          <Link
            href="/#heritage"
            className="group inline-flex items-center justify-center gap-3 rounded-full bg-bronze px-7 py-3.5 text-sm font-medium text-basalt transition hover:bg-bronze-2"
          >
            Explore Heritage
            <Arrow className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link
            href="/#about"
            className="inline-flex items-center justify-center rounded-full border border-white/25 px-7 py-3.5 text-sm text-limestone transition hover:border-white/60 hover:bg-white/5"
          >
            Discover Our Mission
          </Link>
        </div>

        <div className="hero-rise mt-16 flex items-end justify-between gap-6 border-t border-white/12 pt-5 [--rise-delay:700ms]">
          <p className="text-xs text-sand">
            <span className="text-limestone-2">Bete Giyorgis, Lalibela</span> · procedural 3D reconstruction
          </p>
          <a href="#explore" className="eyebrow hidden items-center gap-3 text-sand transition hover:text-limestone sm:flex">
            Scroll
            <span className="relative h-8 w-px overflow-hidden bg-white/15">
              <span className="absolute inset-x-0 top-0 h-3 animate-[scroll-cue_2.2s_ease-in-out_infinite] bg-bronze" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------- Featured experience */

const FEATURES = [
  { value: "11", label: "Discovery points, with their sources" },
  { value: "8", label: "Viewpoints, from the rim to the courtyard floor" },
  { value: "On foot", label: "Walk the trench, tunnel and courtyard" },
];

export function FeaturedExperience() {
  const site = BETE_GIYORGIS;
  return (
    <section id="explore" className="scroll-mt-20 bg-basalt py-24 md:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
        <figure className="reveal lg:col-span-7">
          <Link href={site.href!} className="group relative block aspect-[4/3] overflow-hidden rounded-sm bg-basalt-2">
            <Image
              src={site.photo.src}
              alt={site.photo.alt}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]"
              style={{ objectPosition: site.photo.focus }}
            />
            <span className="eyebrow absolute left-4 top-4 rounded-full bg-basalt/75 px-3 py-1.5 text-limestone backdrop-blur">Available now</span>
          </Link>
          <figcaption className="mt-3 flex justify-between gap-4">
            <span className="text-[11px] text-sand/80">The church today, from the rim of its courtyard.</span>
            <Credit photo={site.photo} />
          </figcaption>
        </figure>

        <div className="reveal lg:col-span-5" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
          <SectionLabel index="01">Featured experience</SectionLabel>
          <h2 className="mt-8 font-display text-5xl font-medium tracking-[0.04em] text-limestone sm:text-6xl">BETE GIYORGIS</h2>
          <p className="eyebrow mt-3 text-sand">Lalibela, Ethiopia</p>
          <p className="mt-7 text-lg leading-relaxed text-limestone-2">{site.summary}</p>

          <dl className="mt-10 divide-y divide-white/8 border-y border-white/8">
            {FEATURES.map((f) => (
              <div key={f.label} className="flex items-baseline gap-6 py-4">
                <dt className="w-24 shrink-0 font-display text-2xl text-bronze-2">{f.value}</dt>
                <dd className="text-sm text-limestone-2">{f.label}</dd>
              </div>
            ))}
          </dl>

          <Link
            href={site.href!}
            className="group mt-10 inline-flex items-center gap-3 rounded-full bg-limestone px-7 py-3.5 text-sm font-medium text-basalt transition hover:bg-white"
          >
            Enter the Experience
            <Arrow className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- Explore Lalibela */

/** One church. `wide` lays it out image-beside-text, for a group with a single church. */
function ChurchCard({ church, index, wide = false }: { church: HeritageSite; index: number; wide?: boolean }) {
  const available = church.status === "available" && church.href;
  const body = (
    <>
      <div className={`relative aspect-[4/3] overflow-hidden bg-basalt-3 ${wide ? "md:aspect-auto md:min-h-[22rem]" : ""}`}>
        <Image
          src={church.photo.src}
          alt={church.photo.alt}
          fill
          sizes={wide ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"}
          className={`object-cover transition duration-[1200ms] ease-out ${
            available ? "group-hover:scale-[1.04]" : "saturate-[0.55] group-hover:saturate-[0.8]"
          }`}
          style={{ objectPosition: church.photo.focus }}
        />
        <span
          className={`eyebrow absolute left-3 top-3 rounded-full px-3 py-1.5 backdrop-blur ${
            available ? "bg-bronze text-basalt" : "bg-basalt/75 text-limestone-2"
          }`}
        >
          {available ? "Explore in 3D" : "Coming soon"}
        </span>
      </div>
      <div className={`flex flex-1 flex-col pt-5 ${wide ? "md:justify-center md:pt-0" : ""}`}>
        <h4 className={`font-display leading-tight text-limestone ${wide ? "text-4xl" : "text-[1.65rem]"}`}>{church.name}</h4>
        {church.alsoKnownAs && <p className="mt-1 text-xs text-sand">{church.alsoKnownAs}</p>}
        <p className="mt-3 text-sm leading-relaxed text-limestone-2">{church.summary}</p>
        {available && (
          <span className="mt-5 inline-flex items-center gap-2 text-sm text-bronze-2">
            Enter the experience <Arrow className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        )}
      </div>
    </>
  );
  const style = { "--reveal-delay": `${(index % 3) * 90}ms` } as React.CSSProperties;
  return (
    <li className={`reveal flex flex-col ${wide ? "sm:col-span-2 xl:col-span-3" : ""}`} style={style}>
      {available ? (
        <Link
          href={church.href!}
          className={`group flex flex-1 flex-col rounded-sm outline-offset-4 ${wide ? "md:grid md:grid-cols-2 md:gap-12" : ""}`}
        >
          {body}
        </Link>
      ) : (
        <div
          className={`group flex flex-1 flex-col ${wide ? "md:grid md:grid-cols-2 md:gap-12" : ""}`}
          aria-label={`${church.name}, coming soon`}
        >
          {body}
        </div>
      )}
      <Credit photo={church.photo} className="mt-4" />
    </li>
  );
}

export function LalibelaSection() {
  return (
    <section id="heritage" className="scroll-mt-20 bg-basalt-2 py-24 md:py-36">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="reveal lg:col-span-5">
            <SectionLabel index="02">Explore Lalibela</SectionLabel>
            <h2 className="mt-8 font-display text-5xl leading-[1.05] font-medium text-limestone sm:text-6xl">
              Eleven churches,
              <br />
              <em className="font-normal text-limestone-2">cut from the rock.</em>
            </h2>
          </div>
          <div className="reveal space-y-5 text-lg leading-relaxed text-limestone-2 lg:col-span-6 lg:col-start-7" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
            {LALIBELA.intro.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
            <dl className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {LALIBELA.facts.map((f) => (
                <div key={f.label}>
                  <dt className="font-display text-3xl text-bronze-2 sm:text-4xl">{f.value}</dt>
                  <dd className="mt-1 text-xs leading-snug text-sand">{f.label}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-sand">
              Source:{" "}
              <a href={LALIBELA.source.url} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                {LALIBELA.source.label}
              </a>
            </p>
          </div>
        </div>

        <div className="mt-20 space-y-20">
          {CHURCH_GROUPS.map((group) => (
            <div key={group.id}>
              <div className="reveal flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-4">
                <h3 className="font-display text-3xl text-limestone">{group.title}</h3>
                <p className="eyebrow text-sand">
                  {group.note} · {group.churches.length} {group.churches.length === 1 ? "church" : "churches"}
                </p>
              </div>
              <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
                {group.churches.map((church, i) => (
                  <ChurchCard key={church.id} church={church} index={i} wide={group.churches.length === 1} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Explore Gondar */

export function GondarSection() {
  return (
    <section className="relative isolate overflow-hidden bg-basalt">
      <div className="grid min-h-[80svh] lg:grid-cols-2">
        <div className="relative min-h-[50svh] lg:order-2">
          <Image src={GONDAR.photo.src} alt={GONDAR.photo.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover saturate-[0.7]" />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-basalt/70 to-transparent lg:bg-linear-to-r lg:from-basalt lg:via-transparent" />
          <Credit photo={GONDAR.photo} className="absolute bottom-4 right-5" />
        </div>
        <div className="flex items-center px-5 py-20 sm:px-8 lg:order-1 lg:py-32 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-16">
          <div className="reveal max-w-lg">
            <SectionLabel index="03">Now in Gondar</SectionLabel>
            <h2 className="mt-8 font-display text-6xl font-medium tracking-[0.06em] text-limestone sm:text-7xl">GONDAR</h2>
            <p className="eyebrow mt-3 text-sand">Ethiopia</p>
            <p className="mt-8 font-display text-2xl italic leading-snug text-limestone-2">{GONDAR.tagline}</p>
            <p className="mt-6 text-base leading-relaxed text-limestone-2/90">{GONDAR.summary}</p>
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <Link
                href={GONDAR.explore.href}
                className="group inline-flex items-center gap-2.5 rounded-full bg-bronze px-5 py-2.5 text-sm font-semibold text-basalt transition hover:bg-bronze-2"
              >
                Explore {GONDAR.explore.name} <Arrow className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href={GONDAR.enclosure.href}
                className="group inline-flex items-center gap-2.5 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-limestone transition hover:border-bronze hover:text-bronze-2"
              >
                Explore {GONDAR.enclosure.name} <Arrow className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a href={GONDAR.source.url} target="_blank" rel="noopener noreferrer" className="text-xs text-sand underline-offset-2 hover:underline">
                Source: {GONDAR.source.label}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Our mission */

const PILLARS = [
  {
    title: "Digital preservation",
    text: "Recording the form of historic places in detail, so that they can be studied and remembered as they are today.",
  },
  {
    title: "Heritage education",
    text: "Pairing every reconstruction with explanations drawn from published sources, and saying clearly what is estimated.",
  },
  {
    title: "Architectural exploration",
    text: "Letting visitors move through the spaces themselves: from the rim, down the trenches, to the foot of the walls.",
  },
  {
    title: "Historical storytelling",
    text: "Telling the history and the traditions of each place, and keeping the two distinct.",
  },
  {
    title: "Global accessibility",
    text: "Opening Ethiopia's heritage to anyone with a browser, wherever they are.",
  },
];

export function MissionSection() {
  return (
    <section id="about" className="scroll-mt-20 bg-limestone py-24 text-basalt md:py-36">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow flex items-center gap-4 text-tuff">
            <span className="tabular-nums text-earth">04</span>
            <span className="h-px w-10 bg-tuff/50" />
            Our mission
          </p>
          <h2 className="reveal mt-8 font-display text-5xl leading-[1.05] font-medium sm:text-6xl">
            Preserving heritage by letting people <em className="font-normal text-tuff">stand inside it.</em>
          </h2>
          <figure className="reveal mt-12" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
              <Image src={MISSION_PHOTO.src} alt={MISSION_PHOTO.alt} fill sizes="(min-width: 1024px) 38vw, 100vw" className="object-cover" />
            </div>
            <figcaption className="mt-3 text-[11px] text-earth">
              Carved saint inside Bete Golgotha, Lalibela. Photo:{" "}
              <a href={MISSION_PHOTO.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                {MISSION_PHOTO.author}
              </a>
              ,{" "}
              <a href={MISSION_PHOTO.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                {MISSION_PHOTO.license}
              </a>
            </figcaption>
          </figure>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <p className="reveal text-xl leading-relaxed text-basalt/80">
            Discover Ethiopia is an interactive digital heritage platform. It begins in Lalibela, with Bete Giyorgis and Bete Maryam rebuilt in
            the browser from photographs, published measurements and scholarship, and grows one site at a time.
          </p>
          <ol className="mt-12 border-t border-basalt/15">
            {PILLARS.map((p, i) => (
              <li
                key={p.title}
                className="reveal grid grid-cols-[3rem_1fr] gap-4 border-b border-basalt/15 py-6"
                style={{ "--reveal-delay": `${i * 70}ms` } as React.CSSProperties}
              >
                <span className="pt-1 font-display text-lg text-tuff tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-display text-2xl">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-basalt/70">{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="reveal mt-8 text-sm text-basalt/60">
            Reconstructions are interpretations: where a dimension or detail could not be confirmed, it is estimated, and the experience
            says so.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- Footer */

/** Every experience that can be entered, in catalogue order. */
const AVAILABLE = [
  ...CHURCH_GROUPS.flatMap((g) => g.churches)
    .filter((c) => c.status === "available" && c.href)
    .map((c) => ({ id: c.id, name: c.name, href: c.href!, place: "Lalibela" })),
  { id: "fasilides-castle", name: GONDAR.explore.name, href: GONDAR.explore.href, place: "Gondar" },
  { id: "fasil-ghebbi", name: "Fasil Ghebbi", href: GONDAR.enclosure.href, place: "Gondar" },
];

export function SiteFooter() {
  return (
    <footer className="bg-basalt pt-20 pb-10 text-limestone-2">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-[0.8125rem] font-medium tracking-[0.28em] text-limestone">DISCOVER ETHIOPIA</p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-sand">
              An interactive digital heritage platform for exploring, understanding and preserving Ethiopia&rsquo;s historic architecture.
            </p>
          </div>
          <nav aria-label="Footer" className="md:col-span-2">
            <p className="eyebrow text-sand">Navigate</p>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                ["Home", "/#top"],
                ["Explore", "/#explore"],
                ["Heritage", "/#heritage"],
                ["About", "/#about"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="transition hover:text-limestone">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-2">
            <p className="eyebrow text-sand">Available now</p>
            <ul className="mt-5 space-y-3">
              {AVAILABLE.map((site) => (
                <li key={site.id}>
                  <Link href={site.href} className="group inline-flex items-center gap-2 text-sm text-limestone transition hover:text-bronze-2">
                    {site.name} <Arrow className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <p className="mt-0.5 text-xs text-sand">{site.place}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-3">
            <p className="eyebrow text-sand">About</p>
            <p className="mt-5 text-sm leading-relaxed text-sand">
              Built with procedural Three.js geometry, without imported models. Content is drawn from the sources cited in each experience.
            </p>
          </div>
        </div>

        <details className="mt-16 border-t border-white/10 pt-6 text-xs text-sand">
          <summary className="cursor-pointer select-none transition hover:text-limestone-2">Photography credits</summary>
          <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_PHOTOS.map(({ title, photo }) => (
              <li key={photo.src}>
                {title}:{" "}
                <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                  {photo.author}
                </a>
                , <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{photo.license}</a>, via
                Wikimedia Commons
              </li>
            ))}
          </ul>
        </details>

        <div className="mt-10 flex flex-col justify-between gap-3 text-xs text-sand/80 sm:flex-row">
          <p>© 2026 Discover Ethiopia. All rights reserved.</p>
          <p>Photographs remain the work of their authors, used under the licences listed.</p>
        </div>
      </div>
    </footer>
  );
}
