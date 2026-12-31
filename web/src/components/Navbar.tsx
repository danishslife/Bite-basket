"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const linkClass =
  "inline-flex items-center justify-center rounded-[30px] px-[18px] py-2.5 text-base text-white transition hover:bg-secondary hover:text-primary focus-visible:bg-secondary focus-visible:text-primary";

export const Navbar = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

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
    router.push("/");
  };

  const links = (
  <>
    <li>
      <Link
        href="/"
        className={linkClass}
        onClick={() => {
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
      <button type="button" className={linkClass} onClick={() => goToSection("recipes")}>
        Recipes
      </button>
    </li>
    <li>
      <button type="button" className={linkClass} onClick={() => goToSection("about")}>
        About
      </button>
    </li>
    {user ? (
      <>
        <li>
          <Link href="/profile" className={linkClass} onClick={closeMenu}>
            Profile
          </Link>
        </li>
        <li>
          <button type="button" className={linkClass} onClick={handleLogout}>
            Logout
          </button>
        </li>
      </>
    ) : (
      <>
        <li>
          <Link href="/login" className={linkClass} onClick={closeMenu}>
            Login
          </Link>
        </li>
        <li>
          <Link href="/register" className={linkClass} onClick={closeMenu}>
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
          className={`fixed inset-0 z-[300] bg-black/40 transition-opacity lg:hidden ${
            menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          aria-label="Close menu"
          tabIndex={menuOpen ? 0 : -1}
          onClick={closeMenu}
        />
        <aside
          className={`fixed right-0 top-0 z-[301] flex h-full w-[min(320px,85vw)] flex-col bg-primary pt-20 shadow-2xl transition-transform duration-300 lg:hidden ${
            menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
          id="mobile_nav_menu"
          aria-hidden={!menuOpen}
        >
          <button
            type="button"
            className="fas fa-times absolute right-5 top-5 text-2xl text-white"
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
          <Link href="/" className="inline-flex shrink-0 items-center" onClick={closeMenu}>
            <h2 className="m-0 text-2xl font-semibold leading-tight text-white">
              🍲 BiteBasket
            </h2>
          </Link>

          <ul className="hidden items-center gap-2.5 lg:flex">{links}</ul>

          <button
            type="button"
            className="fas fa-bars text-2xl text-white lg:hidden"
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