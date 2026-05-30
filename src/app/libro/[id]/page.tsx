"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Book, getBookById } from "@/lib/booksService";
import { useAuth } from "@/lib/authContext";
import styles from "./page.module.css";
import { ArrowLeft, BookOpen, ShoppingBag, Users } from "lucide-react";
import Link from "next/link";
import LoginModal from "@/components/LoginModal";

export default function LibroDetalle() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<"physical" | "digital" | "community" | null>(null);

  useEffect(() => {
    if (id) {
      getBookById(id as string).then((data) => {
        setBook(data);
        setLoading(false);
      });
    }
  }, [id]);

  const handleAction = (action: "physical" | "digital" | "community") => {
    if (action === "physical") {
      // Physical purchase doesn't strictly need login in all e-commerces, but for tracking it's better.
      // Assuming we just proceed to a checkout for physical (could be a cart, but we keep it simple)
      alert("Flujo de compra física en desarrollo.");
      return;
    }

    if (!user) {
      setPendingAction(action);
      setIsLoginModalOpen(true);
      return;
    }

    executeAction(action);
  };

  const executeAction = async (action: "physical" | "digital" | "community") => {
    if (action === "community") {
      router.push(`/comunidad/${id}`);
      return;
    }

    if (action === "digital" && book && user) {
      try {
        const response = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookId: book.id,
            title: book.title,
            type: "digital",
            price: book.digital_price,
            userId: user.uid
          })
        });
        const data = await response.json();
        if (data.init_point) {
          window.location.href = data.init_point; // Redirect to Mercado Pago
        } else {
          alert("Error al iniciar el pago.");
        }
      } catch (error) {
        console.error("Payment error", error);
        alert("Error de conexión.");
      }
    }
  };

  useEffect(() => {
    // If user logged in and there was a pending action, execute it
    if (user && pendingAction) {
      setIsLoginModalOpen(false);
      executeAction(pendingAction);
      setPendingAction(null);
    }
  }, [user, pendingAction]);

  if (loading) return <div className="container" style={{ padding: "4rem 2rem", textAlign: "center" }}>Cargando detalles...</div>;
  
  if (!book) return <div className="container" style={{ padding: "4rem 2rem", textAlign: "center" }}>Libro no encontrado.</div>;

  return (
    <div className={`container ${styles.container}`}>
      <Link href="/tienda" className={styles.backLink}>
        <ArrowLeft size={16} /> Volver al catálogo
      </Link>
      
      <div className={styles.grid}>
        <div className={styles.imageColumn}>
          {book.cover_url ? (
             <img src={book.cover_url} alt={book.title} className={styles.cover} />
          ) : (
            <div className={styles.coverPlaceholder}><BookOpen size={64} /></div>
          )}
        </div>
        
        <div className={styles.infoColumn}>
          <h1 className={styles.title}>{book.title}</h1>
          
          <div className={styles.synopsis}>
            <h3>Sinopsis</h3>
            <p>{book.synopsis}</p>
          </div>

          <div className={styles.actions}>
            <div className={styles.actionCard}>
              <h3>Formato Físico</h3>
              <p className={styles.price}>${book.physical_price}</p>
              <button className="btn-primary" onClick={() => handleAction("physical")} style={{ width: "100%" }}>
                <ShoppingBag size={18} /> Comprar Físico
              </button>
            </div>
            
            <div className={styles.actionCard}>
              <h3>Formato Digital (PDF)</h3>
              <p className={styles.price}>${book.digital_price}</p>
              <button className="btn-secondary" onClick={() => handleAction("digital")} style={{ width: "100%" }}>
                <BookOpen size={18} /> Comprar Digital
              </button>
              <p className={styles.note}>Incluye acceso de por vida a nuestro visor protegido.</p>
            </div>
          </div>

          <div className={styles.communitySection}>
            <button className={styles.communityBtn} onClick={() => handleAction("community")}>
              <Users size={20} />
              Entrar a la Comunidad de este libro
            </button>
          </div>
        </div>
      </div>

      <LoginModal isOpen={isLoginModalOpen} onClose={() => {
        setIsLoginModalOpen(false);
        setPendingAction(null);
      }} />
    </div>
  );
}
