import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("show_mobile_menu", menuOpen);
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.classList.remove("show_mobile_menu");
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const goToSection = (sectionId: string) => {
    closeMenu();
    if (window.location.pathname === "/") {
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/");
      setTimeout(() => {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth" });
      }, 300);
    }
  };

  const handleLogout = async () => {
    closeMenu();
    await logout();
    navigate("/");
  };

  const links = (
    <>
      <li className="nav_items">
        <Link
          to="/"
          className="nav_link"
          onClick={() => {
            closeMenu();
            if (window.location.pathname === "/") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          Home
        </Link>
      </li>
      <li className="nav_items">
        <a
          href="/#recipes"
          className="nav_link"
          onClick={(e) => {
            e.preventDefault();
            goToSection("recipes");
          }}
        >
          Recipes
        </a>
      </li>
      <li className="nav_items">
        <a
          href="/#about"
          className="nav_link"
          onClick={(e) => {
            e.preventDefault();
            goToSection("about");
          }}
        >
          About
        </a>
      </li>
      {user ? (
        <>
          <li className="nav_items">
            <Link to="/profile" className="nav_link" onClick={closeMenu}>
              Profile
            </Link>
          </li>
          <li className="nav_items">
            <button
              type="button"
              className="nav_link nav_link--button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </li>
        </>
      ) : (
        <>
          <li className="nav_items">
            <Link to="/login" className="nav_link" onClick={closeMenu}>
              Login
            </Link>
          </li>
          <li className="nav_items">
            <Link to="/register" className="nav_link" onClick={closeMenu}>
              Register
            </Link>
          </li>
        </>
      )}
    </>
  );

  return (
    <>
      <header>
        <nav className="navbar section_content">
          <Link to="/" className="nav_logo" onClick={closeMenu}>
            <h2 className="logo_text">🍲 BiteBasket</h2>
          </Link>

          <ul className="nav_menu nav_menu--bar">{links}</ul>

          <button
            type="button"
            id="menu_open_button"
            className="fas fa-bars"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile_nav_menu"
          />
        </nav>
      </header>

      {createPortal(
        <>
          <button
            type="button"
            className={`nav_overlay${menuOpen ? " is-open" : ""}`}
            aria-label="Close menu"
            tabIndex={menuOpen ? 0 : -1}
            onClick={closeMenu}
          />
          <aside
            className={`nav_drawer${menuOpen ? " is-open" : ""}`}
            id="mobile_nav_menu"
            aria-hidden={!menuOpen}
          >
            <button
              type="button"
              id="menu_close_button"
              className="fas fa-times"
              onClick={closeMenu}
              aria-label="Close menu"
              tabIndex={menuOpen ? 0 : -1}
            />
            <ul className="nav_drawer_list">{links}</ul>
          </aside>
        </>,
        document.body,
      )}
    </>
  );
};