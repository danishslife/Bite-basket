"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type NavKey =
  | "home"
  | "recipes"
  | "about"
  | "grocery"
  | "plan"
  | "profile"
  | "settings"
  | "login"
  | "register";

function pathnameToNavKey(pathname: string): NavKey | null {
  if (pathname === "/login") return "login";
  if (pathname === "/register") return "register";
  if (pathname === "/profile") return "profile";
  if (pathname === "/settings") return "settings";
  if (pathname === "/grocery") return "grocery";
  if (pathname === "/plan") return "plan";
  if (pathname === "/") return "home";
  return null;
}

const MenuIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M4 6h16M4 12h16M4 18h16"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

const CloseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M6 6l12 12M18 6L6 18"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

export const Navbar = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [activeItem, setActiveItem] = useState<NavKey>(() =>
    pathnameToNavKey(pathname) ?? "home",
  );

  useEffect(() => setReady(true), []);

  useEffect(() => {
    const fromPath = pathnameToNavKey(pathname);
    if (!fromPath) return;
    if (
      fromPath === "login" ||
      fromPath === "register" ||
      fromPath === "profile" ||
      fromPath === "settings" ||
      fromPath === "grocery" ||
      fromPath === "plan"
    ) {
      setActiveItem(fromPath);
      return;
    }
    if (fromPath === "home") {
      setActiveItem((prev) =>
        prev === "recipes" || prev === "about" ? prev : "home",
      );
    }
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const selectNav = useCallback((key: NavKey) => setActiveItem(key), []);

  const goToSection = (sectionId: "recipes" | "about") => {
    selectNav(sectionId);
    closeMenu();
    if (pathname === "/") {
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    router.push(`/#${sectionId}`);
  };

  const handleLogout = async () => {
    closeMenu();
    await logout();
    selectNav("home");
    router.push("/");
  };

  const showAuthed = ready && !!user;

  const items = (
    <>
      <li>
        <Link
          href="/"
          className="nav-link"
          data-active={activeItem === "home" ? "true" : "false"}
          onClick={() => {
            selectNav("home");
            closeMenu();
            if (pathname === "/") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          Home
        </Link>
      </li>
      <li>
        <button
          type="button"
          className="nav-link"
          data-active={activeItem === "recipes" ? "true" : "false"}
          onClick={() => goToSection("recipes")}
        >
          Recipes
        </button>
      </li>
      <li>
        <button
          type="button"
          className="nav-link"
          data-active={activeItem === "about" ? "true" : "false"}
          onClick={() => goToSection("about")}
        >
          About
        </button>
      </li>
      <li>
        <Link
          href="/plan"
          className="nav-link"
          data-active={activeItem === "plan" ? "true" : "false"}
          onClick={() => {
            selectNav("plan");
            closeMenu();
          }}
        >
          Week
        </Link>
      </li>
      <li>
        <Link
          href="/grocery"
          className="nav-link"
          data-active={activeItem === "grocery" ? "true" : "false"}
          onClick={() => {
            selectNav("grocery");
            closeMenu();
          }}
        >
          Grocery
        </Link>
      </li>
      {showAuthed ? (
        <>
          <li>
            <Link
              href="/profile"
              className="nav-link"
              data-active={activeItem === "profile" ? "true" : "false"}
              onClick={() => {
                selectNav("profile");
                closeMenu();
              }}
            >
              Profile
            </Link>
          </li>
          <li>
            <Link
              href="/settings"
              className="nav-link"
              data-active={activeItem === "settings" ? "true" : "false"}
              onClick={() => {
                selectNav("settings");
                closeMenu();
              }}
            >
              Settings
            </Link>
          </li>
          <li>
            <button type="button" className="nav-link" onClick={handleLogout}>
              Logout
            </button>
          </li>
        </>
      ) : (
        <>
          <li>
            <Link
              href="/login"
              className="nav-link"
              data-active={activeItem === "login" ? "true" : "false"}
              onClick={() => {
                selectNav("login");
                closeMenu();
              }}
            >
              Login
            </Link>
          </li>
          <li>
            <Link
              href="/register"
              className="nav-link"
              data-active={activeItem === "register" ? "true" : "false"}
              onClick={() => {
                selectNav("register");
                closeMenu();
              }}
            >
              Register
            </Link>
          </li>
        </>
      )}
    </>
  );

  return (
    <header className="site-header print:hidden">
      <nav className="site-nav">
        <Link
          href="/"
          className="nav-logo"
          onClick={() => {
            selectNav("home");
            closeMenu();
          }}
        >
          BiteBasket
        </Link>

        <ul className="nav-links-desktop">{items}</ul>

        <button
          type="button"
          className="nav-menu-btn"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="mobile_nav_menu"
        >
          <MenuIcon />
        </button>
      </nav>

      {menuOpen && (
        <div className="nav-mobile">
          <button
            type="button"
            className="nav-mobile-overlay"
            aria-label="Close menu"
            onClick={closeMenu}
          />
          <aside className="nav-drawer" id="mobile_nav_menu">
            <button
              type="button"
              className="nav-menu-btn nav-drawer-close"
              onClick={closeMenu}
              aria-label="Close menu"
            >
              <CloseIcon />
            </button>
            <ul className="nav-links-mobile">{items}</ul>
          </aside>
        </div>
      )}
    </header>
  );
};