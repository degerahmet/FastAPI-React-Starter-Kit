import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { errorMessage } from "../api/client";
import { InputField } from "../components/FormField";
import { useAuth } from "../hooks/useAuth";
import { type Errors, isEmail, useForm } from "../hooks/useForm";

type LoginValues = { email: string; password: string };

function validate(values: LoginValues): Errors<LoginValues> {
  const errors: Errors<LoginValues> = {};
  if (!values.email) errors.email = "Email is required.";
  else if (!isEmail(values.email)) errors.email = "Enter a valid email address.";
  if (!values.password) errors.password = "Password is required.";
  return errors;
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  const form = useForm({ email: "", password: "" }, validate);
  const [serverError, setServerError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = form.handleSubmit(async ({ email, password }) => {
    setServerError(undefined);
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (error) {
      setServerError(errorMessage(error));
      setIsSubmitting(false);
    }
  });

  return (
    <section className="card auth-card" aria-labelledby="login-heading">
      <title>Log in | FastAPI React Starter</title>
      <h1 id="login-heading">Log in</h1>
      <form className="stack" onSubmit={submit} noValidate>
        <InputField label="Email" type="email" autoComplete="email" {...form.field("email")} />
        <InputField
          label="Password"
          type="password"
          autoComplete="current-password"
          {...form.field("password")}
        />
        {serverError && (
          <p className="form-error" role="alert">
            {serverError}
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="muted">
        No account yet? <Link to="/register">Create one</Link>
      </p>
    </section>
  );
}
