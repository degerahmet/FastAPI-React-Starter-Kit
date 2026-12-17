import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { errorMessage } from "../api/client";
import { InputField } from "../components/FormField";
import { useAuth } from "../hooks/useAuth";
import { type Errors, isEmail, useForm } from "../hooks/useForm";

const PASSWORD_MIN = 8;

type RegisterValues = { email: string; password: string; confirm: string };

function validate(values: RegisterValues): Errors<RegisterValues> {
  const errors: Errors<RegisterValues> = {};
  if (!values.email) errors.email = "Email is required.";
  else if (!isEmail(values.email)) errors.email = "Enter a valid email address.";
  if (values.password.length < PASSWORD_MIN) {
    errors.password = `Use at least ${PASSWORD_MIN} characters.`;
  }
  if (values.confirm !== values.password) errors.confirm = "Passwords do not match.";
  return errors;
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const form = useForm({ email: "", password: "", confirm: "" }, validate);
  const [serverError, setServerError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = form.handleSubmit(async ({ email, password }) => {
    setServerError(undefined);
    setIsSubmitting(true);
    try {
      await register(email, password);
      navigate("/", { replace: true });
    } catch (error) {
      setServerError(errorMessage(error));
      setIsSubmitting(false);
    }
  });

  return (
    <section className="card auth-card" aria-labelledby="register-heading">
      <title>Create account | FastAPI React Starter</title>
      <h1 id="register-heading">Create an account</h1>
      <form className="stack" onSubmit={submit} noValidate>
        <InputField label="Email" type="email" autoComplete="email" {...form.field("email")} />
        <InputField
          label="Password"
          type="password"
          autoComplete="new-password"
          hint={`At least ${PASSWORD_MIN} characters.`}
          {...form.field("password")}
        />
        <InputField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          {...form.field("confirm")}
        />
        {serverError && (
          <p className="form-error" role="alert">
            {serverError}
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="muted">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}
