"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Book, getBooks } from "@/lib/booksService";
import styles from "./page.module.css";
import { BookOpen } from "lucide-react";

export default function Tienda() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooks = async () => {
      const data = await getBooks();
      setBooks(data);
      setLoading(false);
    };
    fetchBooks();
  }, []);

  return (
    <div className={`container ${styles.container}`}>
      <h1 className={styles.title}>Catálogo de Libros</h1>
      <p className={styles.subtitle}>Explora nuestra colección de obras selectas.</p>

      {loading ? (
        <div className={styles.loading}>Cargando catálogo...</div>
      ) : books.length === 0 ? (
        <div className={styles.empty}>
          <BookOpen size={48} className={styles.emptyIcon} />
          <p>Aún no hay libros disponibles en el catálogo.</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {books.map((book) => (
            <Link href={`/libro/${book.id}`} key={book.id} className={styles.card}>
              <div className={styles.imageWrapper}>
                {book.cover_url ? (
                  <img src={book.cover_url} alt={book.title} className={styles.image} />
                ) : (
                  <div className={styles.placeholder}><BookOpen size={40} /></div>
                )}
              </div>
              <div className={styles.content}>
                <h3 className={styles.bookTitle}>{book.title}</h3>
                <div className={styles.prices}>
                  <span>Físico: ${book.physical_price}</span>
                  <span>Digital: ${book.digital_price}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
