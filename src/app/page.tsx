import Link from "next/link";
import styles from "./page.module.css";
import { BookOpen } from "lucide-react";

export default function Home() {
  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className="fade-in">Bienvenido a La Tríada</h1>
          <p className="fade-in" style={{ animationDelay: "0.1s" }}>
            Un espacio donde la literatura cobra vida. Descubre nuevas historias, 
            lee desde cualquier dispositivo y comparte tus opiniones en nuestra comunidad.
          </p>
          <div className={styles.actions + " fade-in"} style={{ animationDelay: "0.2s" }}>
            <Link href="/tienda" className="btn-primary">
              <BookOpen size={18} /> Explorar Catálogo
            </Link>
          </div>
        </div>
      </section>

      <section className={`container ${styles.features}`}>
        <div className={styles.featureCard}>
          <h3>Compra Física y Digital</h3>
          <p>Adquiere nuestros libros en su formato tradicional o accede al instante a nuestras ediciones digitales protegidas.</p>
        </div>
        <div className={styles.featureCard}>
          <h3>Lectura Online</h3>
          <p>Disfruta de tus obras favoritas directamente en el navegador a través de nuestro visor especializado y seguro.</p>
        </div>
        <div className={styles.featureCard}>
          <h3>Comunidad Activa</h3>
          <p>Participa en debates, comparte tus opiniones e interactúa con otros lectores que han leído los mismos libros que tú.</p>
        </div>
      </section>
    </div>
  );
}
