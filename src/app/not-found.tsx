import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page not-found">
      <h1>This page is not on the shelf</h1>
      <p>The link may be old or mistyped. Search above, or look through everything on the home page.</p>
      <Link href="/" className="button primary">
        See all tools
      </Link>
    </div>
  );
}
