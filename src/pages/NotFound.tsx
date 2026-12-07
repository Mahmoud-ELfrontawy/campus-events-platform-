// Page by Mahmoud Mohamed
import { tr } from "../i18n";
import { Link } from "react-router-dom";
import PageHeading from "../components/PageHeading";

export default function NotFound() {
  return (
    <main className="container-page page-main">
      <PageHeading title={"Page not found"} description="The page you requested does not exist." />
      <Link className="text-link" to="/">
        {" "}{tr("Back to home")}{" "}</Link>
    </main>
  );
}
