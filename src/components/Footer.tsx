import Link from "next/link";
import { BookOpen, Instagram, Twitter, Facebook } from "lucide-react";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <Link href="/" className={styles.logo}>
            <BookOpen className={styles.logoIcon} />
            <span>La Tríada</span>
          </Link>
          <p className={styles.description}>
            Transformando la experiencia de lectura. Descubre libros físicos, digitales y sumérgete en nuestra comunidad.
          </p>
          <div className={styles.social}>
            <a href="#"><Instagram size={20} /></a>
            <a href="#"><Twitter size={20} /></a>
            <a href="#"><Facebook size={20} /></a>
          </div>
        </div>
        
        <div className={styles.links}>
          <h3>Navegación</h3>
          <Link href="/tienda">Catálogo</Link>
          <Link href="/nosotros">Nosotros</Link>
          <Link href="/faq">Preguntas Frecuentes</Link>
          <Link href="/contacto">Contacto</Link>
        </div>

        <div className={styles.links}>
          <h3>Legal</h3>
          <Link href="/terminos">Términos y Condiciones</Link>
          <Link href="/privacidad">Políticas de Privacidad</Link>
          <Link href="/envios">Políticas de Envío</Link>
        </div>
      </div>
      
      <div className={styles.bottom}>
        <div className="container">
          <p>&copy; {new Date().getFullYear()} Editorial La Tríada. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
