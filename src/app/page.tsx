import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { YourTools } from "@/components/site/pins";
import { SearchBox } from "@/components/site/search-box";
import { Shelf } from "@/components/site/shelf";
import { categories } from "@/tools/categories";
import { tools, toolsIn } from "@/tools/registry";

export default function Home() {
  return (
    <>
      <section className="welcome">
        <h1>What do you need to do?</h1>
        <SearchBox variant="hero" />
        <p>Search {tools.length} free tools, or paste text, a link or a file right here.</p>
        <Shelf />
      </section>
      <YourTools />
      <section className="aisles" aria-label="All tools by category">
        {categories.map((category) => {
          const list = toolsIn(category.id);
          return (
            <article key={category.id} data-category={category.id}>
              <Link href={`/category/${category.id}`} className="aisle-sign">
                <category.icon aria-hidden />
                <h2>{category.name}</h2>
              </Link>
              <ul>
                {list.slice(0, 7).map((tool) => (
                  <li key={tool.slug}>
                    <Link href={`/tools/${tool.slug}`} prefetch={false}>
                      {tool.name}
                    </Link>
                  </li>
                ))}
                {list.length > 7 && (
                  <li>
                    <Link href={`/category/${category.id}`} className="aisle-more">
                      All {list.length}
                      <ArrowRight aria-hidden />
                    </Link>
                  </li>
                )}
              </ul>
            </article>
          );
        })}
      </section>
    </>
  );
}
