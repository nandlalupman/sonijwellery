import { Suspense } from "react";
import { Contact } from "@/components/Contact";
import Mirror from "@/components/Mirror";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pages, site, journal, info, business } from "@/lib/content";
import { products, productUrl, picture, demo } from "@/lib/catalogue";
import {
  Cards,
  Gallery,
  Buy,
  Catalogue,
  Checkout,
  Bag,
} from "@/components/Shop";
import { Stories, CollectionGrid } from "@/components/Editorial";
import { Atelier, Craft, Unwrap, Reveals } from "@/components/Experience";
import { PersonalShelf } from "@/components/Shop";
import { destinations } from "@/lib/discovery";
import { Destination, Directory } from "@/components/Destination";
type Props = { params: Promise<{ slug: string[] }> };
export const generateStaticParams = () =>
  Object.keys(pages).map((path) => ({ slug: path.slice(1).split("/") }));
export async function generateMetadata({ params }: Props) {
  const path = "/" + (await params).slug.join("/");
  const item = products.find((p) => productUrl(p) === path);
  const article = journal.find((a) => "/journal/" + a.id === path);
  const title = pages[path];
  return {
    title,
    description:
      item?.description ||
      article?.paragraphs[0] ||
      title + " — Explore the BELZARELLE concept boutique.",
    alternates: { canonical: path },
    openGraph: {
      title,
      images: [
        destinations[path]?.image ||
          picture(item?.id ?? article?.image ?? "portrait"),
      ],
    },
    robots: {
      index: !["/wishlist", "/search", "/bag", "/checkout"].includes(path),
    },
  };
}
export default async function Page({ params }: Props) {
  const path = "/" + (await params).slug.join("/"),
    title = pages[path];
  if (!title) notFound();
  const p = products.find((p) => productUrl(p) === path);
  const a = journal.find((a) => "/journal/" + a.id === path);
  const crumb = p
    ? "/jewellery"
    : a
      ? "/journal"
      : path.startsWith("/collections/")
        ? "/collections"
        : "";
  const trail = [
    { label: "Home", url: "/" },
    ...(crumb ? [{ label: pages[crumb], url: crumb }] : []),
    { label: title, url: path },
  ];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: trail.map(({ label, url }, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: label,
              item: site + url,
            })),
          }),
        }}
      />
      {path === "/virtual-try-on" ? (
        <Suspense fallback={<div className="page">Preparing your mirror…</div>}>
          <Mirror key={path} />
        </Suspense>
      ) : destinations[path] ? (
        <Destination path={path} />
      ) : (
        <div className={"page" + (p ? " pdp" : "")}>
          <nav className="crumb" aria-label="Breadcrumb">
            {trail.map(({ label, url }) =>
              url === path ? (
                <span key={url}>{label}</span>
              ) : (
                <Link key={url} href={url}>
                  {label}　/
                </Link>
              ),
            )}
          </nav>
          {p ? (
            <>
              <div className="product">
                <Gallery p={p} />
                <Buy p={p} />
              </div>
              <h2>
                You may also <em>like</em>
              </h2>
              <p className="note">{demo}</p>
              <Cards
                items={products
                  .filter((it) => it.id !== p.id)
                  .sort(
                    (x, y) =>
                      Number(y.category === p.category) -
                      Number(x.category === p.category),
                  )
                  .slice(0, 4)}
              />
              <PersonalShelf id={p.id} />
            </>
          ) : (
            <>
              <h1>{title}</h1>
              {path === "/bag" ? (
                <Bag />
              ) : path === "/checkout" ? (
                <Checkout />
              ) : path === "/journal" ? (
                <Stories all />
              ) : path === "/collections" ? (
                <>
                  <Directory />
                  <CollectionGrid />
                </>
              ) : a ? (
                <article className="reading">
                  <img src={picture(a.image)} alt={a.tag} />
                  <div>
                    <span className="micro">{a.tag}</span>
                    {a.paragraphs.map((s) => (
                      <p key={s}>{s}</p>
                    ))}
                    <Link className="line" href="/journal">
                      Return to journal
                    </Link>
                  </div>
                </article>
              ) : path === "/about" || path === "/our-world" ? (
                <article className="reading">
                  <img
                    src={picture(path === "/about" ? "profile" : "portrait")}
                    alt="Jewellery portrait"
                  />
                  <div>
                    <span className="micro">Crafted for Forever</span>
                    <h2>
                      {path === "/about"
                        ? "An individual expression"
                        : "A language of detail"}
                    </h2>
                    {path === "/about" && (
                      <p>
                        {business.team.join(" and ")} are the people behind
                        BELZARELLE.
                      </p>
                    )}
                    <p>
                      BELZARELLE takes inspiration from Italian ornament. A
                      carved leaf, the scalloped edge of a fan, a portrait in
                      relief. Familiar forms take on a different scale when worn
                      close to the skin.
                    </p>
                    <p>
                      Our design studies pair the richness of antique jewellery
                      with the simplicity of a modern silhouette. Each piece
                      invites its own way of wearing.
                    </p>
                    <Link
                      className="line"
                      href={path === "/about" ? "/our-world" : "/antique-edit"}
                    >
                      {path === "/about"
                        ? "Discover Our World"
                        : "Explore the Antique Edit"}
                    </Link>
                  </div>
                </article>
              ) : info[path] ? (
                <div className="info">
                  {info[path].map(([q, s], i) => (
                    <details key={q} open={!i}>
                      <summary>{q}</summary>
                      <p>{s}</p>
                    </details>
                  ))}
                  {[
                    "/contact",
                    "/faq",
                    "/shipping-returns",
                    "/jewellery-care",
                  ].includes(path) && <Contact />}
                </div>
              ) : (
                <>
                  <p className="note text-center">
                    {path === "/antique-edit"
                      ? "Antique-inspired designs · "
                      : ""}
                    {demo}
                  </p>
                  <Catalogue path={path} />
                </>
              )}
            </>
          )}
        </div>
      )}
      {path === "/our-world" && (
        <>
          <Craft />
          <Atelier />
        </>
      )}
      {(p || path === "/about") && <Unwrap />}
      <Reveals />
    </>
  );
}
