import React from "react";
import styles from "./Button.module.css";

type ButtonProps = {
  text: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary";
  fullWidth?: boolean;
};

const Button: React.FC<ButtonProps> = ({
  text,
  onClick,
  disabled = false,
  type = "button",
  variant = "primary",
  fullWidth = true,
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${styles.button} ${styles[variant]} ${fullWidth ? styles.fullWidth : ""}`}
    >
      {text}
    </button>
  );
};

export default Button;
