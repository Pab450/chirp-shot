import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <section className="sheet sheet--narrow">
      <h1>Nothing grew here</h1>
      <p>This page does not exist. It may have moved.</p>
      <Link className="button button--ink" to="/">
        Back to the feeder
      </Link>
    </section>
  );
}
