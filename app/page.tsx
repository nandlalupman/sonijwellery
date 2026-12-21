import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Cards } from "@/components/Shop";
import { Stories, CollectionGrid } from "@/components/Editorial";
import {
  Atelier,
  Archive,
  Orbit,
  Craft,
  Unwrap,
  Reveals,
} from "@/components/Experience";
import { products, demo } from "@/lib/catalogue";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <>
      <Hero />
      <Orbit />
      <section className="section">
        <div className="sectionTitle">
          <h2>
            Shop by <em>Collection</em>
          </h2>
          <Link className="line" href="/collections">
            All collections
          </Link>
        </div>
        <CollectionGrid />
      </section>
      <Atelier />
      <Craft />
      <Archive />
      <section className="section">
        <div className="sectionTitle">
          <div>
            <h2>
              Selected <em>Pieces</em>
            </h2>
            <p className="note">{demo}</p>
          </div>
          <Link className="line" href="/jewellery">
            View all jewellery
          </Link>
        </div>
        <Cards items={products.slice(0, 4)} />
      </section>
      <Unwrap />
      <section className="section">
        <div className="sectionTitle">
          <h2>
            The <em>Journal</em>
          </h2>
          <Link href="/journal" className="line">
            All stories
          </Link>
        </div>
        <Stories />
      </section>
      <Reveals />
    </>
  );
}
