import { NextResponse } from "next/server";
import { MercadoPagoConfig, Preference } from "mercadopago";

// Initialize Mercado Pago with the access token from environment variables
const client = new MercadoPagoConfig({ 
  accessToken: process.env.MP_ACCESS_TOKEN || "",
  options: { timeout: 5000 }
});

export async function POST(req: Request) {
  try {
    const { bookId, type, title, price, userId } = await req.json();

    if (!bookId || !type || !price || !userId) {
      return NextResponse.json({ error: "Faltan parámetros requeridos" }, { status: 400 });
    }

    const preference = new Preference(client);
    
    // Create the preference
    const result = await preference.create({
      body: {
        items: [
          {
            id: bookId,
            title: `${title} - Formato ${type === 'digital' ? 'Digital (PDF)' : 'Físico'}`,
            quantity: 1,
            unit_price: Number(price),
            currency_id: "ARS", // Assuming Argentina, can be changed
          }
        ],
        metadata: {
          book_id: bookId,
          user_id: userId,
          type: type
        },
        back_urls: {
          success: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/tienda?status=success`,
          failure: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/tienda?status=failure`,
          pending: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/tienda?status=pending`
        },
        auto_return: "approved",
        // Note: For real world, you'd configure notification_url to listen to webhooks for secure validation
      }
    });

    return NextResponse.json({ id: result.id, init_point: result.init_point });
  } catch (error) {
    console.error("Error creating Mercado Pago preference:", error);
    return NextResponse.json({ error: "Error al crear la preferencia de pago" }, { status: 500 });
  }
}
