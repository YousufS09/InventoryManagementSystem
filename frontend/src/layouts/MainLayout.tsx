import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { MdMenu } from "react-icons/md";

import Sidebar from "../components/organisms/Sidebar/Sidebar";
import ProfileMenu from "../components/molecules/ProfileMenu/ProfileMenu";

import styles from "./MainLayout.module.css";

type Props = {
  children: ReactNode;
};

const COLLAPSED_KEY = "sidebarCollapsed";
const MOBILE_QUERY = "(max-width: 768px)";

const MainLayout = ({ children }: Props) => {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === "true");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);

  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const handleChange = () => setIsMobile(query.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((value) => {
      localStorage.setItem(COLLAPSED_KEY, String(!value));
      return !value;
    });
  };

  const sidebarCollapsed = collapsed && !isMobile;

  return (
    <div className={`${styles.page} ${sidebarCollapsed ? styles.collapsed : ""}`}>
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileOpen}
        onToggleCollapsed={toggleCollapsed}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={styles.main}>
        <header className={styles.topBar}>
          <div className={styles.topLeft}>
            <button
              type="button"
              className={styles.menuBtn}
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <MdMenu />
            </button>
          </div>

          <ProfileMenu />
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
};

export default MainLayout;
