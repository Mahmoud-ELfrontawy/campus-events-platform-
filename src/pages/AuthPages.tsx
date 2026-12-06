// Pages by Mahmoud Mohamed: Login and Register
import { Link } from "react-router-dom";
import PageHeading from "../components/PageHeading";

export function Login() {
  return (
    <main className="container-page auth-page"><div className="auth-page__content">
      <PageHeading title="Log in" description="Sign in to your CampusHub account." />
      <Link className="text-link" to="/register">
        Create an account
      </Link>
    </div></main>
  );
}

export function Register() {
  return (
    <main className="container-page auth-page"><div className="auth-page__content">
      <PageHeading title="Register" description="Join the campus community." />
      <Link className="text-link" to="/login">
        I already have an account
      </Link>
    </div></main>
  );
}
