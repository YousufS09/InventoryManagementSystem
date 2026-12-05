import type { ReactNode } from "react";
import { HiOutlineCube } from "react-icons/hi";

import styles from "./AuthLayout.module.css";

type Props = {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
};

const AuthLayout = ({ title, subtitle, children, footer }: Props) => (
  <div className={styles.page}>
    <main className={styles.column}>
      <div className={styles.brand}>
        <span className={styles.brandMark} aria-hidden="true">
          <HiOutlineCube />
        </span>
        <span className={styles.brandName}>Inventory</span>
      </div>

      <div className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        <div className={styles.body}>{children}</div>
      </div>

      {footer && <p className={styles.footer}>{footer}</p>}
    </main>
  </div>
);

export default AuthLayout;
