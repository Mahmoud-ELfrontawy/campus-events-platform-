// Pages by Mahmoud Mohamed: Login and Register
import { tr } from "../i18n";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, LockKeyhole, LogIn, UserPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import PageHeading from "../components/PageHeading";
import { useCampusHub } from "../context/CampusHubContext";
import { DEMO_CREDENTIALS } from "../services/authService";
import type { CampusRole } from "../types/student.types";

const homeForRole: Record<CampusRole, string> = {
  Student: "/student/dashboard",
  Organizer: "/organizer/dashboard",
  Admin: "/admin",
};

export function Login() {
  const { currentUser, login, notify } = useCampusHub();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (currentUser) navigate(homeForRole[currentUser.role], { replace: true });
  }, [currentUser, navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await login(email, password);
      if (!result.success || !result.value) {
        setError(result.message);
        notify(result.message, "error");
        return;
      }
      notify("Signed in successfully.");
      navigate(homeForRole[result.value.role], { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="container-page auth-page"><div className="auth-page__content">
    <PageHeading title={"Welcome back"} description="Sign in to your CampusHub demo account." />
    <form className="auth-form" onSubmit={submit}>
      <label className="field">{tr("Email address")}<input className="field__control" required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@campus.test" /></label>
      <label className="field">{tr("Password")}<span className="auth-password"><input className="field__control" required type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={tr("Enter your password")} /><button type="button" className="auth-password__toggle" aria-label={tr(showPassword ? "Hide password" : "Show password")} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
      {error && <p className="auth-form__error" role="alert">{tr(error)}</p>}
      <Button type="submit" disabled={submitting} icon={<LogIn size={16} />}>{submitting ? tr("Signing in…") : tr("Log in")}</Button>
      <p className="auth-form__switch">{tr("New to CampusHub?")}{" "}<Link to="/register">{tr("Create a student account")}</Link></p>
    </form>

    <section className="demo-credentials"><div className="demo-credentials__heading"><span><LockKeyhole size={16} /></span><div><h2>{tr("Demo accounts")}</h2><p>{tr("Use these sample accounts to explore each workspace.")}</p></div></div>
      <dl>{Object.entries({ Student: DEMO_CREDENTIALS.student, Organizer: DEMO_CREDENTIALS.organizer, Admin: DEMO_CREDENTIALS.admin }).map(([role, credentials]) => <div key={role}><dt>{tr(role)}</dt><dd><span>{credentials.email}</span><code>{credentials.password}</code></dd></div>)}</dl>
      <p>{tr("Demo credentials are public and are not secure accounts.")}</p>
    </section>
  </div></main>;
}

export function Register() {
  const { currentUser, registerStudent, notify } = useCampusHub();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (currentUser) navigate(homeForRole[currentUser.role], { replace: true });
  }, [currentUser, navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await registerStudent({ name, email, password });
      if (!result.success || !result.value) {
        setError(result.message);
        notify(result.message, "error");
        return;
      }
      notify("Student account created.");
      navigate(homeForRole.Student, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="container-page auth-page"><div className="auth-page__content">
    <PageHeading title={"Join CampusHub"} description="Create a student account to register for campus events." />
    <form className="auth-form" onSubmit={submit}>
      <label className="field">{tr("Full name")}<input className="field__control" required maxLength={80} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder={tr("Your full name")} /></label>
      <label className="field">{tr("Email address")}<input className="field__control" required type="email" maxLength={120} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@campus.test" /></label>
      <label className="field">{tr("Password")}<span className="auth-password"><input className="field__control" required minLength={8} autoComplete="new-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={tr("At least 8 characters")} /><button type="button" className="auth-password__toggle" aria-label={tr(showPassword ? "Hide password" : "Show password")} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
      <label className="field">{tr("Confirm password")}<input className="field__control" required minLength={8} autoComplete="new-password" type={showPassword ? "text" : "password"} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder={tr("Re-enter your password")} /></label>
      <div className="auth-role-note"><UserPlus size={16} /><span>{tr("Public registration creates a Student account. Organizer and Admin access is limited to the provided demo accounts.")}</span></div>
      {error && <p className="auth-form__error" role="alert">{tr(error)}</p>}
      <Button type="submit" disabled={submitting} icon={<UserPlus size={16} />}>{submitting ? tr("Creating account…") : tr("Create student account")}</Button>
      <p className="auth-form__switch">{tr("Already have an account?")}{" "}<Link to="/login">{tr("Log in")}</Link></p>
    </form>
  </div></main>;
}
