"use client";
import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import styles from "./page.module.css";
import { UploadCloud } from "lucide-react";

export default function AdminDashboard() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleAddBook = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");

    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;
    const synopsis = formData.get("synopsis") as string;
    const physical_price = Number(formData.get("physical_price"));
    const digital_price = Number(formData.get("digital_price"));
    const coverFile = formData.get("cover") as File;
    const pdfFile = formData.get("pdf") as File;

    try {
      let cover_url = "";
      let pdf_url = "";

      // Upload Cover
      if (coverFile && coverFile.size > 0) {
        const coverRef = ref(storage, `covers/${Date.now()}_${coverFile.name}`);
        await uploadBytes(coverRef, coverFile);
        cover_url = await getDownloadURL(coverRef);
      }

      // Upload PDF
      if (pdfFile && pdfFile.size > 0) {
        const pdfRef = ref(storage, `pdfs/${Date.now()}_${pdfFile.name}`);
        await uploadBytes(pdfRef, pdfFile);
        pdf_url = await getDownloadURL(pdfRef);
      }

      // Add to Firestore
      const newBook = {
        title,
        synopsis,
        physical_price,
        digital_price,
        cover_url,
        pdf_url,
        created_at: serverTimestamp(),
      };

      await addDoc(collection(db, "books"), newBook);
      setSuccess("¡Libro publicado correctamente!");
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      console.error("Error al publicar libro:", error);
      alert("Error al publicar el libro. Revisa la consola.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`container ${styles.container}`}>
      <h1 className={styles.title}>Panel de Administración</h1>
      
      <div className={styles.card}>
        <h2>Publicar Nuevo Libro</h2>
        <form onSubmit={handleAddBook} className={styles.form}>
          
          <div className={styles.formGroup}>
            <label>Título del Libro</label>
            <input type="text" name="title" required />
          </div>

          <div className={styles.formGroup}>
            <label>Sinopsis / Descripción</label>
            <textarea name="synopsis" rows={5} required></textarea>
          </div>

          <div className={styles.grid2}>
            <div className={styles.formGroup}>
              <label>Precio Físico ($)</label>
              <input type="number" name="physical_price" step="0.01" required />
            </div>
            <div className={styles.formGroup}>
              <label>Precio Digital ($)</label>
              <input type="number" name="digital_price" step="0.01" required />
            </div>
          </div>

          <div className={styles.grid2}>
            <div className={styles.formGroup}>
              <label>Imagen de Portada</label>
              <div className={styles.fileInput}>
                <UploadCloud size={20} />
                <input type="file" name="cover" accept="image/*" />
              </div>
            </div>
            <div className={styles.formGroup}>
              <label>Archivo PDF / E-Book</label>
              <div className={styles.fileInput}>
                <UploadCloud size={20} />
                <input type="file" name="pdf" accept="application/pdf" />
              </div>
            </div>
          </div>

          {success && <div className={styles.success}>{success}</div>}

          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: "1rem" }}>
            {loading ? "Publicando..." : "Publicar Libro"}
          </button>
        </form>
      </div>
    </div>
  );
}
