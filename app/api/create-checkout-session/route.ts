import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "../../../lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-04-22.dahlia",
});

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

type RequestedItem = { id: string; quantity: number };

// The browser only tells us which products and how many.
// Returns null if anything in the cart is malformed.
function parseCart(cart: unknown): RequestedItem[] | null {
  if (!Array.isArray(cart)) return null;

  const items: RequestedItem[] = [];

  for (const item of cart) {
    const id = item?.id;
    const quantity = item?.quantity;

    if (typeof id !== "string" || !Number.isSafeInteger(quantity) || quantity < 1) {
      return null;
    }

    items.push({ id, quantity });
  }

  return items;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const items = parseCart(body?.cart);

    if (!items) {
      return NextResponse.json({ error: "Invalid cart" }, { status: 400 });
    }

    if (items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // Names, images and prices come from the database, never from the browser.
    const products = await prisma.product.findMany({
      where: { id: { in: items.map((item) => item.id) }, isActive: true },
    });
    const productsById = new Map(products.map((product) => [product.id, product]));

    if (items.some((item) => !productsById.has(item.id))) {
      return NextResponse.json(
        { error: "An item in your cart is no longer available. Please remove it and try again." },
        { status: 400 }
      );
    }

    const line_items = items.map(({ id, quantity }) => {
      const product = productsById.get(id)!;

      return {
        price_data: {
          currency: "php",
          product_data: {
            name: product.name,
            images: product.image ? [new URL(product.image, BASE_URL).toString()] : undefined,
          },
          unit_amount: product.price, // already in centavos
        },
        quantity,
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: `${BASE_URL}/collection`,
      cancel_url: `${BASE_URL}/collection`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe Checkout Error:", error);
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 });
  }
}
