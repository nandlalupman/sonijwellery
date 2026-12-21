import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { collections, collectionUrl, picture } from "@/lib/catalogue";
import { journal } from "@/lib/content";
export function CollectionGrid() {
  return (
    <div className="collectionGrid">
      {collections.map((c) => (
        <Link href={collectionUrl(c.id)} key={c.id}>
          <div className="photo">
            <img loading="lazy" src={picture(c.image)} alt="" />
          </div>
          <h3>
            {c.name} <ArrowUpRight />
          </h3>
        </Link>
      ))}
    </div>
  );
}
export function Stories({ all = false }: { all?: boolean }) {
  return (
    <div className="stories">
      {journal.slice(0, all ? 4 : 3).map((a) => (
        <Link href={"/journal/" + a.id} key={a.id}>
          <div className="photo">
            <img loading="lazy" src={picture(a.image)} alt="" />
          </div>
          <span className="micro">{a.tag}</span>
          <h3>{a.name}</h3>
        </Link>
      ))}
    </div>
  );
}
