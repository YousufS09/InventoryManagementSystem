import { NavLink } from "react-router-dom";
import {
  MdDashboard,
  MdPeopleOutline,
  MdOutlineSmartToy,
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
} from "react-icons/md";
import { HiOutlineCube } from "react-icons/hi";

import styles from "./Sidebar.module.css";

type Props = {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
};

const menuItems = [
  { icon: <MdDashboard />, label: "Dashboard", path: "/dashboard" },
  { icon: <HiOutlineCube />, label: "Products", path: "/products" },
  { icon: <MdPeopleOutline />, label: "Customers", path: "/customers" },
  { icon: <MdOutlineSmartToy />, label: "AI Assistant", path: "/assistant" },
];

const Sidebar = ({ collapsed, mobileOpen, onToggleCollapsed, onCloseMobile }: Props) => {
  return (
    <>
      {mobileOpen && <div className={styles.overlay} onClick={onCloseMobile} aria-hidden="true" />}

      <aside
        className={`${styles.sidebar} ${collapsed ? styles.collapsed : ""} ${mobileOpen ? styles.mobileOpen : ""}`}
        aria-label="Main navigation"
      >
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true">
            <HiOutlineCube />
          </span>
          {!collapsed && <span className={styles.brandName}>Inventory</span>}
        </div>

        <nav className={styles.menu}>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              title={collapsed ? item.label : undefined}
              onClick={onCloseMobile}
              className={({ isActive }) => `${styles.menuItem} ${isActive ? styles.active : ""}`}
            >
              <span className={styles.icon} aria-hidden="true">
                {item.icon}
              </span>
              {!collapsed && <span className={styles.menuLabel}>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className={styles.collapseBtn}
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <MdKeyboardDoubleArrowRight /> : <MdKeyboardDoubleArrowLeft />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </aside>
    </>
  );
};

export default Sidebar;
