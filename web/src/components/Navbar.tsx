"use client";

import { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type NavKey = "home" | "recipes" | "about" | "profile" | "login" | "register";

const DESKTOP_MIN = 901;

function navItemClass(isActive: boolean) {
  const base =
    "inline-flex w-full min-[901px]:w-auto items-center justify-center rounded-[30px] border-0 bg-transparent px-[18px] py-2.5 text-base font-medium no-underline transition-all duration-200 ease-out";
  const active =
    "bg-secondary text-primary shadow-md scale-[1.02]";
  const idle =
    "text-white visited:text-white hover:bg-secondary hover:text-primary focus-visible:bg-secondary focus-visible:text-primary active:scale-[0.98]";
  return `${base} ${isActive ? active : idle}`;
}

function pathnameToNavKey(pathname: string): NavKey | null {
  if (pathname === "/login") return "login";
  if (pathname === "/register") return "register";
  if (pathname === "/profile") return "profile";
  if (pathname === "/") return "home";
  return null;
}

export const Navbar = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeItem, setActiveItem] = useState<NavKey>("home");

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const fromPath = pathnameToNavKey(pathname);
    if (!fromPath) return;
    if (fromPath === "login" || fromPath === "register" || fromPath === "profile") {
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
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= DESKTOP_MIN) setMenuOpen(false);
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

  const selectNav = useCallback((key: NavKey) => {
    setActiveItem(key);
  }, []);

  const goToSection = (sectionId: "recipes" | "about") => {
    selectNav(sectionId);
    closeMenu();
    if (pathname === "/") {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    } else {
      router.push("/");
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }, 300);
    }
  };

  const handleLogout = async () => {
    closeMenu();
    await logout();
    selectNav("home");
    router.push("/");
  };

  const links = (
    <>
      <li>
        <Link
          href="/"
          className={navItemClass(activeItem === "home")}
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
          className={navItemClass(activeItem === "recipes")}
          onClick={() => goToSection("recipes")}
        >
          Recipes
        </button>
      </li>
      <li>
        <button
          type="button"
          className={navItemClass(activeItem === "about")}
          onClick={() => goToSection("about")}
        >
          About
        </button>
      </li>
      {user ? (
        <>
          <li>
            <Link
              href="/profile"
              className={navItemClass(activeItem === "profile")}
              onClick={() => {
                selectNav("profile");
                closeMenu();
              }}
            >
              Profile
            </Link>
          </li>
          <li>
            <button
              type="button"
              className={navItemClass(false)}
              onClick={handleLogout}
            >
              Logout
            </button>
          </li>
        </>
      ) : (
        <>
          <li>
            <Link
              href="/login"
              className={navItemClass(activeItem === "login")}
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
              className={navItemClass(activeItem === "register")}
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

  const mobilePortal =
    mounted &&
    createPortal(
      <>
        <button
          type="button"
          className={`fixed inset-0 z-[300] bg-black/40 transition-opacity max-[900px]:block min-[901px]:hidden ${
            menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          aria-label="Close menu"
          tabIndex={menuOpen ? 0 : -1}
          onClick={closeMenu}
        />
        <aside
          className={`fixed right-0 top-0 z-[301] flex h-full w-[min(320px,85vw)] flex-col bg-primary pt-20 shadow-2xl transition-transform duration-300 max-[900px]:flex min-[901px]:hidden ${
            menuOpen ? "translate-x-0" : "pointer-events-none translate-x-full"
          }`}
          id="mobile_nav_menu"
          aria-hidden={!menuOpen}
        >
          <button
            type="button"
            className="fas fa-times absolute right-5 top-5 border-0 bg-transparent text-2xl text-white"
            onClick={closeMenu}
            aria-label="Close menu"
            tabIndex={menuOpen ? 0 : -1}
          />
          <ul className="flex flex-col gap-2 px-6">{links}</ul>
        </aside>
      </>,
      document.body,
    );

  return (
    <>
      <header className="fixed top-0 left-0 z-[200] flex min-h-[72px] w-full items-center bg-primary shadow-md">
        <nav className="mx-auto flex min-h-[72px] w-full max-w-[1300px] items-center justify-between px-5">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center text-white visited:text-white no-underline"
            onClick={() => {
              selectNav("home");
              closeMenu();
            }}
          >
            <h2 className="m-0 text-2xl font-semibold leading-tight text-white">
              🍲 BiteBasket
            </h2>
          </Link>

          <ul className="hidden items-center gap-2.5 min-[901px]:flex">{links}</ul>

          <button
            type="button"
            className="fas fa-bars border-0 bg-transparent text-2xl text-white max-[900px]:inline-flex min-[901px]:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile_nav_menu"
          />
        </nav>
      </header>
      {mobilePortal}
    </>
  );
};