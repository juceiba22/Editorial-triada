import { collection, getDocs, getDoc, doc, query, orderBy } from "firebase/firestore";
import { db } from "./firebase";

export interface Book {
  id: string;
  title: string;
  synopsis: string;
  physical_price: number;
  digital_price: number;
  cover_url: string;
  pdf_url?: string;
  created_at: any;
}

export const getBooks = async (): Promise<Book[]> => {
  try {
    const booksRef = collection(db, "books");
    const q = query(booksRef, orderBy("created_at", "desc"));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Book));
  } catch (error) {
    console.error("Error fetching books:", error);
    return [];
  }
};

export const getBookById = async (id: string): Promise<Book | null> => {
  try {
    const bookRef = doc(db, "books", id);
    const snapshot = await getDoc(bookRef);
    
    if (snapshot.exists()) {
      return { id: snapshot.id, ...snapshot.data() } as Book;
    }
    return null;
  } catch (error) {
    console.error("Error fetching book by id:", error);
    return null;
  }
};
