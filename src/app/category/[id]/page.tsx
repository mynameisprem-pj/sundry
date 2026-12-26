import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolLink } from "@/components/site/tool-tile";
import { categories } from "@/tools/categories";
import { getCategory, toolsIn } from "@/tools/registry";

export const dynamicParams = false;
export const generateStaticParams = () => categories.map(({ id }) => ({ id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const category = getCategory(id);
  if (!category) return {};
  return { title: `${category.name} tools`, description: category.blurb, alternates: { canonical: `/category/${id}` } };
}

export default async function CategoryPage({ params }: Props) {
  const category = getCategory((await params).id);
  if (!category) notFound();
  return (
    <div className="page">
      <header className="category-head" data-category={category.id}>
        <category.icon aria-hidden />
        <div>
          <h1>{category.name}</h1>
          <p>{category.blurb}</p>
        </div>
      </header>
      <ul className="tool-grid">
        {toolsIn(category.id).map((tool) => (
          <li key={tool.slug}>
            <ToolLink tool={tool} />
          </li>
        ))}
      </ul>
    </div>
  );
}
