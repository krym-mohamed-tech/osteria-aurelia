import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ShoppingBag,
  User,
  LogOut,
  LayoutDashboard,
  Menu as MenuIcon,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import LanguageSwitcher from "../common/LanguageSwitcher";

export default function Navbar() {
  const { t } = useTranslation();
  const { isAuthenticated, isStaffOrAdmin, user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg oa-navbar sticky-top py-2">
      <div className="container">
        <Link className="navbar-brand oa-brand" to="/">
          Osteria Aurelia
        </Link>

        <div className="d-flex align-items-center gap-2 d-lg-none">
          <LanguageSwitcher />
          <Link to="/cart" className="btn btn-sm position-relative text-dark">
            <ShoppingBag size={20} />
            {itemCount > 0 && (
              <span
                className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                style={{ fontSize: "0.65rem" }}
              >
                {itemCount}
              </span>
            )}
          </Link>
          <button
            className="navbar-toggler border-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#oaMainNav"
            aria-controls="oaMainNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <MenuIcon size={22} />
          </button>
        </div>

        <div className="collapse navbar-collapse" id="oaMainNav">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink className="nav-link oa-nav-link" to="/" end>
                {t("nav.home")}
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link oa-nav-link" to="/menu">
                {t("nav.menu")}
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link oa-nav-link" to="/reservations">
                {t("nav.reservations")}
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link oa-nav-link" to="/track-order">
                {t("nav.trackOrder")}
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link oa-nav-link" to="/about">
                {t("nav.about")}
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link oa-nav-link" to="/contact">
                {t("nav.contact")}
              </NavLink>
            </li>
          </ul>

          <div className="d-lg-none border-top pt-3 mt-2">
            {isAuthenticated ? (
              <div className="d-grid gap-2">
                <Link
                  className="btn btn-aurelia-outline d-flex align-items-center justify-content-center gap-2"
                  to="/account"
                >
                  <User size={17} /> {t("nav.account")}
                </Link>
                {isStaffOrAdmin && (
                  <Link
                    className="btn btn-aurelia-outline d-flex align-items-center justify-content-center gap-2"
                    to="/admin"
                  >
                    <LayoutDashboard size={17} /> {t("nav.admin")}
                  </Link>
                )}
                <button
                  className="btn btn-outline-danger d-flex align-items-center justify-content-center gap-2"
                  onClick={handleLogout}
                >
                  <LogOut size={17} /> {t("nav.logout")}
                </button>
              </div>
            ) : (
              <div className="d-grid gap-2">
                <Link to="/login" className="btn btn-aurelia-outline">
                  {t("nav.login")}
                </Link>
                <Link to="/register" className="btn btn-aurelia">
                  {t("nav.register")}
                </Link>
              </div>
            )}
          </div>

          <div className="d-none d-lg-flex align-items-center gap-3">
            <LanguageSwitcher />

            <Link
              to="/cart"
              className="btn btn-light border rounded-pill position-relative px-3 py-2 d-inline-flex align-items-center gap-2"
            >
              <ShoppingBag size={17} />
              <span className="small fw-semibold">{t("nav.cart")}</span>
              {itemCount > 0 && (
                <span
                  className="badge rounded-pill"
                  style={{ backgroundColor: "var(--oa-terracotta)" }}
                >
                  {itemCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="dropdown">
                <button
                  className="btn btn-aurelia-outline btn-sm dropdown-toggle d-inline-flex align-items-center gap-2"
                  type="button"
                  data-bs-toggle="dropdown"
                >
                  <User size={15} />
                  <span>{user?.name?.split(" ")[0]}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 rounded-3 mt-2">
                  <li>
                    <Link
                      className="dropdown-item py-2 d-flex align-items-center gap-2"
                      to="/account"
                    >
                      <User size={15} /> {t("nav.account")}
                    </Link>
                  </li>
                  {isStaffOrAdmin && (
                    <li>
                      <Link
                        className="dropdown-item py-2 d-flex align-items-center gap-2"
                        to="/admin"
                      >
                        <LayoutDashboard size={15} /> {t("nav.admin")}
                      </Link>
                    </li>
                  )}
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <button
                      className="dropdown-item py-2 text-danger d-flex align-items-center gap-2"
                      onClick={handleLogout}
                    >
                      <LogOut size={15} /> {t("nav.logout")}
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link to="/login" className="btn btn-aurelia-outline btn-sm">
                  {t("nav.login")}
                </Link>
                <Link to="/register" className="btn btn-aurelia btn-sm">
                  {t("nav.register")}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
