// Page by Mahmoud Mohamed
import { Link } from "react-router-dom";
import PageHeading from "../components/PageHeading";

export default function NotFound() {
  return (
    <main className="container-page page-main">
      <PageHeading title="Page not found" description="The page you requested does not exist." />
      <Link className="text-link" to="/">
        Back to home
      </Link>
    </main>
  );
}
