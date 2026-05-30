import { NextResponse } from "next/server";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { db } from "@/lib/firebase"; // Note: In production you should use firebase-admin for server-side
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const client = new MercadoPagoConfig({ 
  accessToken: process.env.MP_ACCESS_TOKEN || "",
});

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const type = url.searchParams.get("type") || url.searchParams.get("topic");
    const id = url.searchParams.get("data.id") || url.searchParams.get("id");

    if (type === "payment" && id) {
      const payment = new Payment(client);
      const paymentInfo = await payment.get({ id });

      if (paymentInfo.status === "approved") {
        // Record purchase in Firestore
        // Ideally use firebase-admin here, but for this demo using client SDK could work if security rules allow
        const { book_id, user_id, type } = paymentInfo.metadata;

        await addDoc(collection(db, "purchases"), {
          book_id,
          user_id,
          type,
          mp_payment_id: paymentInfo.id,
          status: "approved",
          created_at: serverTimestamp()
        });
      }
    }

    return new NextResponse("Webhook recibido", { status: 200 });
  } catch (error) {
    console.error("Webhook error:", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
