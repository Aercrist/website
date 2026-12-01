import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";

/* Any URL the site does not have. The header and the footer reach every page. */

export default function NotFound() {
  return (
    <PageFrame tone="night">
      <section className="hero band-night hero--mast">
        <div className="container">
          <div className="cols hero__grid">
            <h1>Page not found.</h1>
            <div className="hero__side">
              <p className="lead">There is nothing at this address. The menu above and the links below reach every page.</p>
              <div className="hero__actions">
                <Link href="/" className="btn btn--accent">
                  Go to the home page
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
