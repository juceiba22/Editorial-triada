"use client";
import Link from "next/link";
import { BookOpen, User, LogOut } from "lucide-react";
import styles from "./Navbar.module.css";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/authContext";
import LoginModal from "./LoginModal";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const { user, logout } = useAuth();
  
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header className={`${styles.header} ${isScrolled ? styles.scrolled : ""}`}>
        <div className={`container ${styles.navContainer}`}>
          <Link href="/" className={styles.logo}>
            <BookOpen className={styles.logoIcon} />
            <span>La Tríada</span>
          </Link>
          <nav className={styles.navLinks}>
            <Link href="/">Inicio</Link>
            <Link href="/tienda">Catálogo</Link>
            {user ? (
              <button className={styles.loginBtn} onClick={logout} title="Cerrar sesión">
                <LogOut size={18} />
                <span>Salir</span>
              </button>
            ) : (
              <button className={styles.loginBtn} onClick={() => setIsLoginModalOpen(true)}>
                <User size={18} />
                <span>Ingresar</span>
              </button>
            )}
          </nav>
        </div>
      </header>
      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </>
  );
}
