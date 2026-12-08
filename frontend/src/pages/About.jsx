import { Link } from 'react-router-dom';
import { ArrowRight, HeartHandshake, Leaf, Ruler, Sparkles } from 'lucide-react';
import SmartImage from '../components/SmartImage';

const VALUES = [
  {
    icon: Leaf,
    title: 'Fabric first',
    text: 'Breathable cottons, soft knits and handloom weaves chosen for how they feel after the tenth wash, not just the first.',
  },
  {
    icon: Ruler,
    title: 'Every body, every age',
    text: 'From 0–3 months to 5XL, our fits are developed around real measurements and real routines.',
  },
  {
    icon: HeartHandshake,
    title: 'Honest pricing',
    text: 'Direct-to-family pricing with clear fabric and fit descriptions. No inflated labels, no seasonal gimmicks.',
  },
  {
    icon: Sparkles,
    title: 'Considered design',
    text: 'Fewer, better pieces designed to be worn together — across generations and across occasions.',
  },
];

const TIMELINE = [
  { year: '2022', title: 'A family frustration', text: 'Three generations, five stores, one afternoon lost. The idea for a single family wardrobe began at a dining table.' },
  { year: '2023', title: 'First fabric studies', text: 'We tested cottons, modal blends and handloom weaves with new parents, teenagers and grandparents.' },
  { year: '2024', title: 'Generations Wear launches', text: 'Our first collection of 40 pieces spans newborn essentials through relaxed senior tailoring.' },
  { year: '2026', title: 'One family wardrobe', text: '81 considered pieces, six generations, six collections and a growing community across India.' },
];

export default function About() {
  return (
    <div>
      <section className="bg-cream">
        <div className="container-luxe grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div>
            <p className="eyebrow">Our story</p>
            <h1 className="mt-4 font-serif text-5xl leading-[0.98] sm:text-6xl">
              One family.
              <br />
              Every generation.
              <br />
              <em className="font-normal text-gold">Every style.</em>
            </h1>
            <p className="mt-7 max-w-lg text-sm leading-7 text-muted">
              Generations Wear began with a simple frustration: shopping for a family meant visiting five different
              stores, each with a different idea of quality. We wanted one place where a grandmother, a new parent and a
              teenager could all find something that felt considered.
            </p>
            <p className="mt-4 max-w-lg text-sm leading-7 text-muted">
              So we build around fabric first and fit second, with sizing that runs from a newborn&apos;s first outfit
              to 5XL. Every piece is designed to be lived in — for the school run, the office, the festival and the
              quiet Sunday at home.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary">
                Shop the collection <ArrowRight size={14} />
              </Link>
              <Link to="/contact" className="btn-outline">
                Talk to our team
              </Link>
            </div>
          </div>
          <div className="relative">
            <SmartImage src="/seed/family-1.jpg" alt="A family across three generations" className="aspect-[4/5] w-full object-cover" />
            <div className="absolute -bottom-6 -left-4 hidden max-w-[230px] bg-ink p-6 text-white sm:block">
              <p className="font-serif text-4xl leading-none text-gold">81</p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-white/70">
                considered pieces for six generations
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-luxe py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">What we stand for</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Clothes should belong to the person wearing them.</h2>
        </div>
        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="border-t border-ink/15 pt-5">
              <Icon size={20} className="text-gold" strokeWidth={1.4} />
              <h3 className="mt-4 font-serif text-2xl">{title}</h3>
              <p className="mt-2 text-[12px] leading-6 text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink py-20 text-white">
        <div className="container-luxe grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <SmartImage src="/seed/traditional-2.jpg" alt="Traditional handloom craft" className="aspect-[4/3] w-full object-cover" />
          <div>
            <p className="eyebrow">Craft & care</p>
            <h2 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">Made slowly, worn for years.</h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-white/65">
              Our handloom pieces are woven in small batches with partner clusters in Tamil Nadu and West Bengal. We
              work with natural and low-impact dyes wherever possible, and we keep production runs small so that nothing
              has to be discarded at the end of a season.
            </p>
            <p className="mt-4 max-w-lg text-sm leading-7 text-white/65">
              Care instructions on every product page are written by the people who make the fabric. Follow them and a
              Generations Wear piece should stay in the family wardrobe for years — often passed down.
            </p>
          </div>
        </div>
      </section>

      <section className="container-luxe py-20">
        <p className="eyebrow">How we got here</p>
        <h2 className="mt-3 font-serif text-4xl sm:text-5xl">A quiet, deliberate build.</h2>
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {TIMELINE.map((entry) => (
            <div key={entry.year} className="border-t border-ink/15 pt-5">
              <p className="font-serif text-3xl text-gold">{entry.year}</p>
              <h3 className="mt-3 text-sm font-semibold">{entry.title}</h3>
              <p className="mt-2 text-[12px] leading-6 text-muted">{entry.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-cream">
        <div className="container-luxe grid gap-8 py-16 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">The family promise</p>
            <h2 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">
              If it is not right, we will make it right.
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-muted">
              Honest fabric descriptions, a fit range that includes every body in the family and a team that answers
              messages. If something arrives that you would not wear, tell us and we will arrange a return or exchange.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link to="/shop" className="btn-primary">
              Start shopping <ArrowRight size={14} />
            </Link>
            <Link to="/contact" className="btn-outline">
              Ask a question
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
