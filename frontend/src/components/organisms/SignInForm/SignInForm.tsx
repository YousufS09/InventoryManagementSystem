import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import InputField from "../../molecules/InputField/InputField";
import Button from "../../atoms/Button/Button";
import AuthLayout from "../../../layouts/AuthLayout";
import styles from "../../../styles/authForm.module.css";
import { apiRequest, getErrorMessage } from "../../../services/api";
import { useAuth, type User } from "../../../context/AuthContext";
import { signinFormSchema, type SigninFormValues } from "../../../validation/schemas";

const SigninForm: React.FC = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SigninFormValues>({
    resolver: zodResolver(signinFormSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: SigninFormValues) => {
    setServerError(null);

    try {
      const data = await apiRequest<{ user: User }>("/api/auth/signin", {
        method: "POST",
        body: values,
      });

      setUser(data.user);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error, "Sign in failed."));
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Use the email and password for your account."
      footer={
        <>
          New here? <Link to="/signup">Create an account</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className={styles.form} noValidate>
        <InputField
          label="Email"
          id="email"
          type="email"
          autoComplete="email"
          autoFocus
          error={errors.email?.message}
          {...register("email")}
        />

        <div className={styles.passwordField}>
          <InputField
            label="Password"
            id="password"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <Link to="/forgot-password" className={styles.forgotLink}>
            Forgot password?
          </Link>
        </div>

        {serverError && (
          <p className={styles.errorMessage} role="alert">
            {serverError}
          </p>
        )}

        <div className={styles.submit}>
          <Button text={isSubmitting ? "Signing in..." : "Sign in"} type="submit" disabled={isSubmitting} />
        </div>
      </form>
    </AuthLayout>
  );
};

export default SigninForm;
