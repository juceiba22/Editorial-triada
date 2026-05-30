"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getBookById, Book } from "@/lib/booksService";
import { Document, Page, pdfjs } from "react-pdf";
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import styles from "./page.module.css";
import { ChevronLeft, ChevronRight, Maximize, ZoomIn, ZoomOut } from "lucide-react";
import Link from "next/link";

// Setup worker for react-pdf
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function LectorPDF() {
  const { id } = useParams();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [numPages, setNumPages] = useState<number>();
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState(1.0);

  useEffect(() => {
    if (id) {
      getBookById(id as string).then((data) => {
        setBook(data);
        setLoading(false);
      });
    }
  }, [id]);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }): void {
    setNumPages(numPages);
  }

  const changePage = (offset: number) => {
    setPageNumber(prevPageNumber => prevPageNumber + offset);
  }

  const previousPage = () => changePage(-1);
  const nextPage = () => changePage(1);

  if (loading) return <div className="container" style={{ padding: "4rem", textAlign: "center" }}>Cargando lector...</div>;
  if (!book || !book.pdf_url) return <div className="container" style={{ padding: "4rem", textAlign: "center" }}>El PDF no está disponible.</div>;

  return (
    <ProtectedRoute>
      <div className={styles.readerContainer}>
        <div className={styles.toolbar}>
          <div className={styles.leftTools}>
            <Link href={`/libro/${id}`} className="btn-secondary" style={{ padding: "0.5rem 1rem" }}>Volver</Link>
            <span className={styles.bookTitle}>{book.title}</span>
          </div>
          
          <div className={styles.centerTools}>
            <button onClick={previousPage} disabled={pageNumber <= 1} className={styles.toolBtn}>
              <ChevronLeft size={20} />
            </button>
            <span className={styles.pageInfo}>
              Página {pageNumber} de {numPages || '--'}
            </span>
            <button onClick={nextPage} disabled={pageNumber >= (numPages || 1)} className={styles.toolBtn}>
              <ChevronRight size={20} />
            </button>
          </div>

          <div className={styles.rightTools}>
            <button onClick={() => setScale(s => Math.max(s - 0.2, 0.5))} className={styles.toolBtn}><ZoomOut size={18} /></button>
            <span style={{ fontSize: "0.85rem" }}>{Math.round(scale * 100)}%</span>
            <button onClick={() => setScale(s => Math.min(s + 0.2, 2.5))} className={styles.toolBtn}><ZoomIn size={18} /></button>
          </div>
        </div>

        <div className={styles.documentViewer}>
          <Document 
            file={book.pdf_url} 
            onLoadSuccess={onDocumentLoadSuccess}
            loading={<div className={styles.loadingPdf}>Cargando documento protegido...</div>}
            className={styles.document}
          >
            <Page 
              pageNumber={pageNumber} 
              scale={scale} 
              renderTextLayer={false}
              renderAnnotationLayer={false}
              className={styles.page}
            />
          </Document>
        </div>
      </div>
    </ProtectedRoute>
  );
}
