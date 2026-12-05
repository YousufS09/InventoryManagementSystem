import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { MdOutlineMarkEmailRead } from "react-icons/md";

import styles from "../../styles/authForm.module.css";
import AuthLayout from "../../layouts/AuthLayout";
import { apiRequest, getErrorMessage } from "../../services/api";
import Button from "../../components/atoms/Button/Button";
import InputField from "../../components/molecules/InputField/InputField";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) {
      setError("Enter the email you signed up with.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await apiRequest("/api/auth/forgot-password", {
        method: "POST",
        body: { email: email.trim() },
      });
      setSubmitted(true);
    } catch (err) {
      setError(getErrorMessage(err, "Could not send the reset link. Try again."));
    } finally {
      setLoading(false);
    }
  };

  const footer = (
    <>
      Remembered it? <Link to="/signin">Back to sign in</Link>
    </>
  );

  if (submitted) {
    return (
      <AuthLayout title="Check your email" footer={footer}>
        <div className={styles.status}>
          <span className={`${styles.statusIcon} ${styles.statusSuccess}`} aria-hidden="true">
            <MdOutlineMarkEmailRead />
          </span>
          <p className={styles.statusText}>
            If <strong>{email.trim()}</strong> has an account, a password reset link is on its way.
          </p>
          <p className={styles.hint}>The link expires in 1 hour. Check your spam folder if it doesn't arrive.</p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your account email and we'll send you a reset link."
      footer={footer}
    >
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <InputField
          label="Email"
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          autoFocus
          error={error ?? undefined}
        />
        <div className={styles.submit}>
          <Button text={loading ? "Sending..." : "Send reset link"} type="submit" disabled={loading} />
        </div>
      </form>
    </AuthLayout>
  );
}
