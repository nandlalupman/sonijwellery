import { PageTurn } from "./StoriesInMotion";
import Link from "next/link";
import { destinations } from "@/lib/discovery";
export function Preview({
  path,
  children,
}: {
  path: string;
  children: React.ReactNode;
}) {
  const collection = destinations[path];
  return (
    <Link
      prefetch={false}
      href={path}
      className={"featureStory feature" + path.slice(1)}
    >
      <div className="photo">
        <img
          alt=""
          loading="lazy"
          width={624}
          height={624}
          src={collection.image}
        />
      </div>
      <div>
        <p className="micro">{collection.name}</p>
        <h2>{children}</h2>
        <span className="line">Discover the edit</span>
      </div>
    </Link>
  );
}
export function Chapters() {
  return (
    <PageTurn>
      <Preview path="/wedding">
        For the Day.
        <br />
        <em>For Every Day After.</em>
      </Preview>
      <div>
        <Preview path="/antique">
          Treasures <em>Beyond Time.</em>
        </Preview>
        <Preview path="/traditional">
          Heritage, <em>Reimagined.</em>
        </Preview>
      </div>
      <Preview path="/everyday">
        Little Details.
        <br />
        <em>Lasting Impressions.</em>
      </Preview>
    </PageTurn>
  );
}
