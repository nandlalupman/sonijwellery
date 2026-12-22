import { Suspense } from "react";
import { Folio } from "@/components/Folio";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Cards } from "@/components/Shop";
import { Stories } from "@/components/Editorial";
import {
  Atelier,
  Archive,
  Orbit,
  Craft,
  Unwrap,
  Reveals,
} from "@/components/Experience";
import { products, demo } from "@/lib/catalogue";
import { Types, Portals, CompareMetals } from "@/components/Portals";
import { Chapters, Preview } from "@/components/HomeEdits";
import { GiftPreview } from "@/components/GiftCeremony";
import { ShopLook } from "@/components/Occasions";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <>
      <Hero />
      <Suspense>
        <Types />
        <Portals />
        <section className="section">
          <div className="sectionTitle">
            <div>
              <h2>
                New <em>Arrivals</em>
              </h2>
              <p className="note">{demo}</p>
            </div>
            <Link className="line" href="/new-arrivals">
              Explore the edit
            </Link>
          </div>
          <Cards items={[19, 11, 13, 17].map((id) => products[id])} />
        </section>
      </Suspense>
      <Suspense>
        <GiftPreview />
        <Orbit />
        <Folio />
      </Suspense>
      <Suspense>
        <Chapters />
        <CompareMetals />
        <Atelier />
        <Preview path="/statement">
          Made to Be <em>Remembered.</em>
        </Preview>
        <ShopLook />
      </Suspense>
      <Suspense>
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
          <Link className="line mt-8" href="/collections">
            Discover all collections
          </Link>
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
      </Suspense>
    </>
  );
}
