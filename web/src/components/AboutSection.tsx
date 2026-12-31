import Image from "next/image";
import Link from "next/link";

const values = [
  {
    title: "Discover",
    body: "Browse kitchens from cooks around the world — weeknight dinners, party trays, and everything in between.",
  },
  {
    title: "Cook",
    body: "Plan seven dinners, scale a recipe to your table, and dump the ingredients straight into your grocery list.",
  },
  {
    title: "Share",
    body: "Post your own dishes, save the ones you love, and leave a note for the next person who cooks it.",
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="flex min-h-[100dvh] flex-col justify-center bg-primary text-white"
    >
      <div className="mx-auto grid w-full max-w-[1300px] items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl lg:aspect-[5/4]">
          <Image
            src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1400&q=80"
            alt="Home cooks preparing a meal together"
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-secondary">
            About BiteBasket
          </p>
          <h2 className="font-miniver mt-3 text-4xl text-white md:text-5xl">
            A kitchen table, not a billboard
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-white/85">
            BiteBasket is a community recipe book. Cooks post the dishes they
            actually make, other cooks save them, and everyone can scale,
            shop, and print without wading through ads.
          </p>
          <p className="mt-4 leading-relaxed text-white/75">
            Whether you are feeding two on a Tuesday or a crowd on Saturday,
            the idea is the same: find a recipe you trust, cook it your way,
            and leave the kitchen a little prouder than you found it.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#recipes"
              className="rounded-full bg-secondary px-6 py-3 font-semibold text-primary transition hover:brightness-110"
            >
              Explore recipes
            </a>
            <Link
              href="/create-recipe"
              className="rounded-full border-2 border-secondary px-6 py-3 font-semibold text-secondary transition hover:bg-secondary hover:text-primary"
            >
              Share a recipe
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <ul className="mx-auto grid max-w-[1300px] gap-8 px-5 py-12 md:grid-cols-3 md:py-16">
          {values.map((value) => (
            <li key={value.title}>
              <h3 className="text-lg font-semibold text-secondary">{value.title}</h3>
              <p className="mt-2 leading-relaxed text-white/80">{value.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
