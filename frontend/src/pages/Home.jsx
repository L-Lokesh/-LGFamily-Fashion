import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  HeartHandshake,
  PackageCheck,
  Ruler,
  ShieldCheck,
  Sparkles,
  Truck,
  Undo2,
} from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';
import SmartImage from '../components/SmartImage';
import NewsletterForm from '../components/NewsletterForm';
import { ProductGridSkeleton } from '../components/Skeletons';
import { ErrorState } from '../components/States';
import { AGE_GROUPS } from '../lib/format';

const GENERATION_IMAGES = {
  newborn: '/seed/baby-1.jpg',
  kids: '/seed/kids-2.jpg',
  teens: '/seed/teens-1.jpg',
  'young-adults': '/seed/women-2.jpg',
  adults: '/seed/men-3.jpg',
  seniors: '/seed/seniors-3.jpg',
};

const OCCASIONS = [
  { title: 'Everyday ease', note: 'Soft, useful, repeat-wear pieces', to: '/shop?collection=everyday-essentials', image: '/seed/unisex-2.jpg' },
  { title: 'Work & formal', note: 'Tailoring that moves with you', to: '/shop?collection=office-formal', image: '/seed/men-1.jpg' },
  { title: 'Celebration', note: 'Indian craft for the big days', to: '/shop?collection=traditional-ethnic', image: '/seed/traditional-2.jpg' },
  { title: 'Family matching', note: 'One look, every generation', to: '/shop?collection=family-matching', image: '/seed/family-2.jpg' },
];

const TESTIMONIALS = [
  {
    quote:
      'I dressed three generations for my daughter’s engagement from one store. The colours photographed beautifully and everyone was comfortable all evening.',
    name: 'Lakshmi R.',
    detail: 'Bengaluru · Wedding collection',
  },
  {
    quote:
      'The newborn pieces are genuinely soft — no scratchy seams. I have washed the rompers a dozen times and they still look new.',
    name: 'Ayesha K.',
    detail: 'Mumbai · Newborn collection',
  },
  {
    quote:
      'Finally, clothing for my father that looks considered rather than clinical. The pull-on trousers are his new favourite.',
    name: 'Rahul M.',
    detail: 'Pune · Senior collection',
  },
];

const PROMISES = [
  { icon: Truck, title: 'Free shipping over ₹999', text: 'Delivered across India in 3–6 working days.' },
  { icon: PackageCheck, title: 'Cash on delivery', text: 'Pay when your order reaches your door.' },
  { icon: Undo2, title: 'Easy 7-day returns', text: 'Simple exchanges if the fit is not right.' },
  { icon: Ruler, title: 'Real size guidance', text: 'Sizing from first outfits to 5XL.' },
];

export default function Home() {
  const [data, setData] = useState({ newIn: [], best: [], trending: [], family: [], categories: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function load() {
    setLoading(true);
    setError(false);
    try {
      const [newIn, best, trending, family, categories] = await Promise.all([
        api.get('/products?sort=newest&limit=8'),
        api.get('/products?sort=best-selling&limit=8'),
        api.get('/products?isTrending=true&limit=4'),
        api.get('/products?collection=family-matching&limit=4'),
        api.get('/categories'),
      ]);
      setData({
        newIn: newIn.data.products,
        best: best.data.products,
        trending: trending.data.products,
        family: family.data.products,
        categories: categories.data.categories,
      });
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const mainCategories = useMemo(
    () => data.categories.filter((category) => category.group === 'main').slice(0, 8),
    [data.categories]
  );

  return (
    <div>
      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-cream">
        <div className="container-luxe grid min-h-[620px] items-center gap-10 py-14 lg:grid-cols-[1.02fr_1fr] lg:gap-16 lg:py-20">
          <div className="relative z-10 max-w-xl animate-fadeUp">
            <p className="eyebrow flex items-center gap-3">
              <span className="inline-block h-px w-10 bg-gold" />
              Autumn / Winter Edit 2026
            </p>
            <h1 className="mt-6 font-serif text-5xl leading-[0.95] tracking-tight sm:text-6xl lg:text-[76px]">
              Clothing for
              <br />
              every chapter
              <br />
              <em className="font-normal text-gold">of family.</em>
            </h1>
            <p className="mt-7 max-w-md text-sm leading-7 text-muted sm:text-[15px]">
              Thoughtful design from a newborn&apos;s first outfit to the pieces our grandparents reach for every day.
              One family. Every generation. Every style.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/shop?sort=newest" className="btn-primary">
                Shop new arrivals <ArrowRight size={14} />
              </Link>
              <Link to="/shop?collection=family-matching" className="btn-outline">
                Explore family sets
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-[11px] text-muted">
              <span className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-gold" /> Secure checkout
              </span>
              <span className="flex items-center gap-2">
                <HeartHandshake size={15} className="text-gold" /> Sizes 0–3M to 5XL
              </span>
              <span className="flex items-center gap-2">
                <Sparkles size={15} className="text-gold" /> 81 considered pieces
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
            <div className="relative ml-auto w-[86%] overflow-hidden">
              <SmartImage
                src="/seed/women-1.jpg"
                alt="Generations Wear editorial — women's autumn collection"
                className="aspect-[4/5] w-full object-cover"
                loading="eager"
              />
              <span className="absolute left-5 top-5 bg-paper/90 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.18em]">
                The family edit
              </span>
            </div>
            <div className="absolute -bottom-8 left-0 w-[42%] border-[6px] border-cream sm:-bottom-10">
              <SmartImage
                src="/seed/kids-3.jpg"
                alt="Generations Wear kids collection"
                className="aspect-[3/4] w-full object-cover"
                loading="eager"
              />
            </div>
            <div className="absolute -right-2 top-1/2 hidden -translate-y-1/2 rotate-90 text-[9px] font-semibold uppercase tracking-[0.3em] text-muted lg:block">
              Generations Wear · 2026
            </div>
          </div>
        </div>
      </section>

      {/* 2. Service promises */}
      <section className="border-b border-ink/10 bg-paper">
        <div className="container-luxe grid grid-cols-2 gap-x-6 gap-y-7 py-8 lg:grid-cols-4">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon size={20} strokeWidth={1.4} className="mt-0.5 shrink-0 text-gold" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em]">{title}</p>
                <p className="mt-1 text-[11px] leading-5 text-muted">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Shop by generation */}
      <section className="container-luxe py-20 lg:py-24">
        <SectionHeader
          eyebrow="Every generation"
          title="Shop by generation"
          description="A wardrobe that grows with your family — designed around real bodies, real routines and real celebrations."
          to="/shop"
          linkLabel="Shop all clothing"
        />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {AGE_GROUPS.map((group) => (
            <Link
              key={group.value}
              to={`/shop?ageGroup=${group.value}`}
              className="group relative overflow-hidden bg-cream"
            >
              <SmartImage
                src={GENERATION_IMAGES[group.value]}
                alt={group.full}
                className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/5 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] text-white/70">{group.range}</p>
                <p className="mt-0.5 font-serif text-lg leading-tight sm:text-xl">{group.full}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/80 transition group-hover:text-gold">
                  Shop now <ArrowUpRight size={11} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Featured categories */}
      <section className="bg-cream py-20 lg:py-24">
        <div className="container-luxe">
          <SectionHeader
            eyebrow="Find your corner"
            title="A category for every occasion"
            description="From everyday cotton to handcrafted occasion wear, explore the pieces our customers return to."
            to="/shop"
            linkLabel="View everything"
          />
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-5">
            {loading
              ? Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="skeleton aspect-[4/5] w-full" />
                ))
              : mainCategories.map((category) => (
                  <Link
                    key={category._id}
                    to={`/shop?category=${category.slug}`}
                    className="group relative overflow-hidden bg-sand"
                  >
                    <SmartImage
                      src={category.image}
                      alt={category.name}
                      className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
                      <div>
                        <p className="font-serif text-xl leading-tight">{category.name}</p>
                        <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-white/70">Explore collection</p>
                      </div>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/40 transition group-hover:border-gold group-hover:bg-gold">
                        <ArrowUpRight size={14} />
                      </span>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* 5. New arrivals */}
      <section className="container-luxe py-20 lg:py-24">
        <SectionHeader
          eyebrow="Just arrived"
          title="New in this week"
          description="The latest additions across womenswear, menswear, kids and the comfort collection."
          to="/shop?sort=newest"
          linkLabel="All new arrivals"
        />
        <div className="mt-10">
          {error ? (
            <ErrorState onRetry={load} />
          ) : loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
              {data.newIn.slice(0, 8).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Editorial story */}
      <section className="bg-ink text-white">
        <div className="container-luxe grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-20 lg:py-24">
          <div className="relative order-2 lg:order-1">
            <SmartImage
              src="/seed/family-1.jpg"
              alt="Three generations of a family together"
              className="aspect-[5/4] w-full object-cover"
            />
            <div className="absolute -bottom-6 -right-3 hidden max-w-[210px] bg-sand p-5 text-ink sm:block lg:-right-8">
              <p className="font-serif text-3xl leading-none text-gold">“</p>
              <p className="mt-1 font-serif text-lg leading-snug">
                Clothes should feel like they belong to the person wearing them.
              </p>
              <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
                Aditi Rao, Founder
              </p>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="eyebrow">The Generations story</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
              Designed to be worn,
              <br />
              not just bought.
            </h2>
            <div className="mt-6 space-y-4 text-sm leading-7 text-white/65">
              <p>
                Generations Wear began with a simple frustration: shopping for a family meant visiting five different
                stores, each with a different idea of quality. We wanted one place where a grandmother, a new parent and
                a teenager could all find something that felt considered.
              </p>
              <p>
                So we build around fabric first — breathable cottons, soft knits, handloom weaves — and fit second, with
                sizing that runs from 0–3 months to 5XL. Every piece is designed to be lived in.
              </p>
            </div>
            <Link to="/about" className="mt-8 inline-flex items-center gap-3 border-b border-white/30 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition hover:border-gold hover:text-gold">
              Read our story <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Best sellers */}
      <section className="container-luxe py-20 lg:py-24">
        <SectionHeader
          eyebrow="Loved by families"
          title="Best sellers"
          description="The pieces our customers keep coming back to, in sizes for every generation."
          to="/shop?sort=best-selling"
          linkLabel="Shop best sellers"
        />
        <div className="mt-10">
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
              {data.best.slice(0, 8).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 8. Family matching feature */}
      <section className="container-luxe">
        <div className="grid overflow-hidden bg-sand lg:grid-cols-[1.15fr_1fr]">
          <div className="relative min-h-[320px]">
            <SmartImage
              src="/seed/family-3.jpg"
              alt="Family wearing coordinated outfits"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
            <p className="eyebrow">The family matching edit</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight">One look. Every generation.</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-ink/65">
              Coordinated cotton sets for the whole family, designed so nobody has to compromise on comfort. Choose one
              colour story, then pick the pieces that suit each person.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {data.family.slice(0, 3).map((product) => (
                <Link key={product._id} to={`/product/${product.slug}`} className="group">
                  <SmartImage
                    src={product.image}
                    alt={product.name}
                    className="aspect-square w-full bg-paper object-cover transition group-hover:opacity-90"
                  />
                  <p className="mt-2 line-clamp-1 text-[10px] font-medium">{product.name}</p>
                </Link>
              ))}
            </div>
            <Link to="/shop?collection=family-matching" className="btn-primary mt-8 w-fit">
              Shop family sets <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Shop by occasion */}
      <section className="container-luxe py-20 lg:py-24">
        <SectionHeader
          eyebrow="Dress the moment"
          title="Shop by occasion"
          description="Quiet everyday layers, polished workwear and pieces made for celebration."
          to="/shop"
          linkLabel="Browse all"
        />
        <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          {OCCASIONS.map((occasion) => (
            <Link key={occasion.title} to={occasion.to} className="group relative block overflow-hidden">
              <SmartImage
                src={occasion.image}
                alt={occasion.title}
                className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="font-serif text-2xl">{occasion.title}</p>
                <p className="mt-1 text-[10px] leading-4 text-white/70">{occasion.note}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-gold">
                  Discover <ArrowUpRight size={11} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 10. Traditional edit */}
      <section className="bg-cream py-16 lg:py-20">
        <div className="container-luxe grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <SmartImage
              src="/seed/traditional-1.jpg"
              alt="Traditional Indian occasion wear"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="absolute -bottom-5 left-5 bg-paper px-5 py-3 shadow-soft">
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold">Handloom & craft</p>
              <p className="mt-1 font-serif text-lg">Made for celebration</p>
            </div>
          </div>
          <div>
            <p className="eyebrow">The festive edit</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">Traditional wear, reimagined for comfort.</h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-muted">
              Cotton sarees that drape without fuss, kurtas cut for real movement and coordinated family sets for
              weddings, festivals and everything in between. Craft that looks heritage, feels modern.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {['Sarees', 'Kurta sets', 'Ethnic frocks', 'Family sets', 'Nehru jackets'].map((tag) => (
                <span key={tag} className="border border-ink/15 bg-paper px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-muted">
                  {tag}
                </span>
              ))}
            </div>
            <Link to="/shop?collection=traditional-ethnic" className="btn-outline mt-8">
              Shop traditional wear <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* 11. Trending rail */}
      <section className="container-luxe py-20 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Right now</p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Trending this week</h2>
          </div>
          <Link to="/shop?isTrending=true" className="btn-ghost">
            See all trending <ArrowRight size={13} />
          </Link>
        </div>
        <div className="mt-10">
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
              {data.trending.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 12. Testimonials */}
      <section className="border-y border-ink/10 bg-paper py-20 lg:py-24">
        <div className="container-luxe">
          <div className="text-center">
            <p className="eyebrow">From our families</p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Worn, washed and loved</h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3 lg:gap-12">
            {TESTIMONIALS.map((testimonial) => (
              <figure key={testimonial.name} className="border-t border-ink/15 pt-6">
                <div className="flex gap-0.5 text-gold" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <span key={index}>★</span>
                  ))}
                </div>
                <blockquote className="mt-4 font-serif text-xl leading-snug text-ink/85">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="mt-5 text-[10px] font-semibold uppercase tracking-[0.16em]">
                  {testimonial.name}
                  <span className="mt-1 block font-normal normal-case tracking-normal text-muted">
                    {testimonial.detail}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 13. Gallery */}
      <section className="container-luxe py-20 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">@generationswear</p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">The family album</h2>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="btn-ghost"
          >
            Follow along <ArrowUpRight size={13} />
          </a>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {[
            '/seed/women-3.jpg',
            '/seed/men-2.jpg',
            '/seed/kids-4.jpg',
            '/seed/baby-2.jpg',
            '/seed/teens-1.jpg',
            '/seed/seniors-2.jpg',
          ].map((image, index) => (
            <a
              key={image}
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="group relative block overflow-hidden bg-cream"
            >
              <SmartImage
                src={image}
                alt={`Generations Wear community photo ${index + 1}`}
                className="aspect-square w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 grid place-items-center bg-ink/0 text-white opacity-0 transition group-hover:bg-ink/30 group-hover:opacity-100">
                <ArrowUpRight size={20} />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 14. Newsletter */}
      <section className="bg-sand">
        <div className="container-luxe grid items-center gap-8 py-16 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="eyebrow">Join the family</p>
            <h2 className="mt-3 max-w-lg font-serif text-4xl leading-tight sm:text-5xl">
              Good things, occasionally.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-ink/65">
              New arrivals, restocks and family styling notes — plus 10% off your first order over ₹1,499. No daily
              emails, ever.
            </p>
          </div>
          <div className="lg:pl-10">
            <NewsletterForm />
            <p className="mt-3 text-[10px] leading-5 text-muted">
              By joining you agree to receive occasional email updates. Unsubscribe any time.
            </p>
          </div>
        </div>
      </section>

      {/* 15. Closing promise */}
      <section className="container-luxe py-20 text-center lg:py-24">
        <p className="eyebrow">Our promise</p>
        <h2 className="mx-auto mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-5xl">
          Fewer, better pieces — made for the people you love.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-muted">
          Fair pricing, honest fabric descriptions and a fit range that includes every body in the family. If something
          is not right, our team is one message away.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link to="/shop" className="btn-primary">
            Start shopping <ArrowRight size={14} />
          </Link>
          <Link to="/contact" className="btn-outline">
            Talk to our team
          </Link>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ eyebrow, title, description, to, linkLabel }) {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">{title}</h2>
        {description && <p className="mt-4 max-w-xl text-sm leading-7 text-muted">{description}</p>}
      </div>
      {to && linkLabel && (
        <Link to={to} className="btn-ghost shrink-0">
          {linkLabel} <ArrowRight size={13} />
        </Link>
      )}
    </div>
  );
}
