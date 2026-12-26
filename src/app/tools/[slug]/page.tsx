import { Globe, MonitorCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PinButton } from "@/components/site/pins";
import { ToolRunner } from "@/components/site/tool-runner";
import { ToolIcon, ToolLink } from "@/components/site/tool-tile";
import { site } from "@/lib/site";
import { getCategory, getTool, tools, toolsIn } from "@/tools/registry";

export const dynamicParams = false;
export const generateStaticParams = () => tools.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = getTool((await params).slug);
  if (!tool) return {};
  const description = `${tool.summary} Free, with no sign-up.`;
  return {
    title: tool.name,
    description,
    alternates: { canonical: `/tools/${tool.slug}` },
    openGraph: { title: `${tool.name} | ${site.name}`, description },
  };
}

export default async function ToolPage({ params }: Props) {
  const tool = getTool((await params).slug);
  if (!tool) notFound();
  const category = getCategory(tool.category)!;
  const siblings = toolsIn(tool.category);
  const start = siblings.findIndex(({ slug }) => slug === tool.slug) + 1;
  const related = [...siblings.slice(start), ...siblings.slice(0, start - 1)].slice(0, 6);

  return (
    <div className="page tool-page">
      <header className="tool-head">
        <ToolIcon tool={tool} />
        <div>
          <h1>{tool.name}</h1>
          <p>{tool.summary}</p>
        </div>
        <PinButton slug={tool.slug} />
      </header>
      <ToolRunner key={tool.slug} slug={tool.slug} />
      <p className="privacy-line">
        {tool.network ? <Globe aria-hidden /> : <MonitorCheck aria-hidden />}
        {tool.network ?? "Works on your device. What you add here is not uploaded."}
      </p>
      <section className="related">
        <h2>
          More in <Link href={`/category/${category.id}`}>{category.name}</Link>
        </h2>
        <ul className="tool-grid">
          {related.map((other) => (
            <li key={other.slug}>
              <ToolLink tool={other} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
