"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Book, getBookById } from "@/lib/booksService";
import { db, storage } from "@/lib/firebase";
import { collection, query, where, orderBy, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useAuth } from "@/lib/authContext";
import styles from "./page.module.css";
import { Image as ImageIcon, Send, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface Post {
  id: string;
  user_id: string;
  user_name: string;
  user_photo: string;
  text: string;
  image_url?: string;
  created_at: any;
}

export default function Comunidad() {
  const { id } = useParams();
  const { user, userData } = useAuth();
  
  const [book, setBook] = useState<Book | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [newPostText, setNewPostText] = useState("");
  const [newPostImage, setNewPostImage] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      // Load Book
      getBookById(id as string).then((data) => setBook(data));
      // Load Posts
      fetchPosts();
    }
  }, [id]);

  const fetchPosts = async () => {
    try {
      const q = query(
        collection(db, "posts"),
        where("book_id", "==", id),
        orderBy("created_at", "desc")
      );
      const snapshot = await getDocs(q);
      const loadedPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
      setPosts(loadedPosts);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim() && !newPostImage) return;

    setIsSubmitting(true);
    try {
      let image_url = "";
      
      if (newPostImage) {
        const imageRef = ref(storage, `community/${id}/${Date.now()}_${newPostImage.name}`);
        await uploadBytes(imageRef, newPostImage);
        image_url = await getDownloadURL(imageRef);
      }

      await addDoc(collection(db, "posts"), {
        book_id: id,
        user_id: user?.uid,
        user_name: userData?.displayName || user?.email?.split('@')[0] || "Usuario",
        user_photo: userData?.photoURL || "",
        text: newPostText,
        image_url,
        created_at: serverTimestamp()
      });

      setNewPostText("");
      setNewPostImage(null);
      fetchPosts(); // Reload posts
    } catch (error) {
      console.error("Error submitting post:", error);
      alert("No se pudo publicar el mensaje.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="container" style={{ padding: "4rem", textAlign: "center" }}>Cargando comunidad...</div>;
  if (!book) return <div className="container" style={{ padding: "4rem", textAlign: "center" }}>Libro no encontrado.</div>;

  return (
    <ProtectedRoute>
      <div className={`container ${styles.container}`}>
        <Link href={`/libro/${id}`} className={styles.backLink}>
          <ArrowLeft size={16} /> Volver al libro
        </Link>

        <div className={styles.header}>
          <div className={styles.headerText}>
            <h1>Comunidad: {book.title}</h1>
            <p>Comparte tus opiniones, teorías y debate con otros lectores.</p>
          </div>
          {book.cover_url && <img src={book.cover_url} alt={book.title} className={styles.headerCover} />}
        </div>

        <div className={styles.wall}>
          {/* Create Post Section */}
          <div className={styles.createPost}>
            <div className={styles.authorInfo}>
              <img src={userData?.photoURL || "https://ui-avatars.com/api/?name=" + (userData?.displayName || 'U')} alt="Avatar" className={styles.avatar} />
              <span>{userData?.displayName || user?.email}</span>
            </div>
            <form onSubmit={handlePostSubmit}>
              <textarea 
                placeholder="¿Qué te pareció este libro?" 
                value={newPostText}
                onChange={e => setNewPostText(e.target.value)}
                rows={3}
              />
              {newPostImage && (
                <div className={styles.imagePreview}>
                  <span>{newPostImage.name}</span>
                  <button type="button" onClick={() => setNewPostImage(null)}>Quitar</button>
                </div>
              )}
              <div className={styles.actions}>
                <label className={styles.imageBtn}>
                  <ImageIcon size={20} />
                  <span>Añadir Imagen</span>
                  <input type="file" accept="image/*" hidden onChange={e => {
                    if (e.target.files && e.target.files[0]) {
                      setNewPostImage(e.target.files[0]);
                    }
                  }} />
                </label>
                <button type="submit" className="btn-primary" disabled={isSubmitting || (!newPostText.trim() && !newPostImage)}>
                  {isSubmitting ? "Publicando..." : <><Send size={18} /> Publicar</>}
                </button>
              </div>
            </form>
          </div>

          {/* Posts List */}
          <div className={styles.feed}>
            {posts.length === 0 ? (
              <p className={styles.noPosts}>Aún no hay publicaciones. ¡Sé el primero en comentar!</p>
            ) : (
              posts.map(post => (
                <div key={post.id} className={styles.post}>
                  <div className={styles.postHeader}>
                    <img src={post.user_photo || "https://ui-avatars.com/api/?name=" + post.user_name} alt={post.user_name} className={styles.avatar} />
                    <div>
                      <strong>{post.user_name}</strong>
                      <span className={styles.date}>
                        {post.created_at?.toDate ? post.created_at.toDate().toLocaleDateString() : 'Justo ahora'}
                      </span>
                    </div>
                  </div>
                  <div className={styles.postContent}>
                    {post.text && <p>{post.text}</p>}
                    {post.image_url && <img src={post.image_url} alt="Adjunto" className={styles.postImage} />}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
