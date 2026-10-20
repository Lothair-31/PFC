
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/app/components/CartContext";

type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string | null;
  images?: string[] | string;
  description?: string | null;
};

type Props = {
  product: Product;
  recommended: Product[];
};

const safeSrc = (src?: string | null) => src || "/tshirt.png";

export default function ProductPage({ product, recommended }: Props) {
  const [isMobile, setIsMobile] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [quantity, setQuantity] = useState<number | string>(1);

  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const { addToCart } = useCart();

  // Detect mobile viewport.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");

    const updateMobile = () => {
      setIsMobile(mediaQuery.matches);
    };

    updateMobile();
    mediaQuery.addEventListener("change", updateMobile);

    return () => {
      mediaQuery.removeEventListener("change", updateMobile);
    };
  }, []);

  // Parse product images.
  const imagesArray: string[] = Array.isArray(product.images)
    ? product.images
    : typeof product.images === "string"
      ? (() => {
          try {
            const parsed: unknown = JSON.parse(product.images as string);
            return Array.isArray(parsed)
              ? parsed.filter(
                  (item): item is string => typeof item === "string"
                )
              : [];
          } catch {
            return [];
          }
        })()
      : [];

  const mainImage = imagesArray[0] || product.image || "/tshirt.png";

  const images =
    imagesArray.length > 0
      ? imagesArray
      : product.image
        ? [product.image]
        : ["/tshirt.png"];

  const imagesKey = images.join("|");

  // IMPORTANT: Observe slides only when the mobile carousel is rendered.
  useEffect(() => {
    if (!isMobile) return;

    const observers: IntersectionObserver[] = [];

    slideRefs.current.forEach((el, i) => {
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSlide((current) => (current === i ? current : i));
          }
        },
        { threshold: 0.6 }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, [isMobile, product.id, imagesKey]);

  const formatPrice = (price: number) =>
    `₱${(price / 100).toLocaleString()}`;

  const handleAddToCart = () => {
    if (!product) return;

    const amount = Number(quantity);
    if (!Number.isFinite(amount) || amount <= 0) return;

    addToCart(product, amount);

    const btn = document.activeElement as HTMLButtonElement | null;

    if (btn && btn.tagName === "BUTTON") {
      const originalText = btn.textContent;
      btn.textContent = "Added ✓";

      setTimeout(() => {
        btn.textContent = originalText;
      }, 1500);
    }
  };

  const quantityInvalid =
    quantity === "" || !Number.isFinite(Number(quantity)) ||
    Number(quantity) <= 0;

  /* ==================== MOBILE VERSION ==================== */
  if (isMobile) {
    return (
      <div style={{ background: "#fff", minHeight: "100vh" }}>
        {/* Image Carousel */}
        <div style={{ position: "relative", paddingTop: "60px" }}>
          <div
            style={{
              display: "flex",
              overflowX: "auto",
              scrollSnapType: "x mandatory",
              scrollbarWidth: "none",
            }}
          >
            {images.map((img, i) => (
              <div
                key={`${product.id}-${i}`}
                ref={(el) => {
                  slideRefs.current[i] = el;
                }}
                style={{
                  flex: "0 0 100%",
                  scrollSnapAlign: "start",
                  aspectRatio: "3/4",
                  background: "#eee",
                  overflow: "hidden",
                }}
              >
                <img
                  src={safeSrc(img)}
                  alt={`${product.name} ${i + 1}`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.src !== window.location.origin + "/tshirt.png") {
                      target.src = "/tshirt.png";
                    }
                  }}
                />
              </div>
            ))}
          </div>

          {images.length > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 6,
                position: "absolute",
                bottom: 12,
                left: 0,
                right: 0,
              }}
            >
              {images.map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background:
                      activeSlide === i ? "#111" : "rgba(0,0,0,0.25)",
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div
          style={{
            padding: "28px 24px 40px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
          }}
        >
          <h1 style={{ fontSize: "22px", fontWeight: 500, color: "#111" }}>
            {product.name}
          </h1>

          <p style={{ fontSize: "16px", color: "#333" }}>
            {formatPrice(product.price)}
          </p>

          <p
            style={{
              fontSize: "13px",
              color: "#666",
              margin: "16px 0",
              lineHeight: 1.7,
            }}
          >
            {product.description}
          </p>

          <hr
            style={{
              border: "none",
              borderTop: "1px solid #ddd",
              width: "100%",
              margin: "4px 0",
            }}
          />

          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "13px",
                color: "#444",
              }}
            >
              <span>Dimensions</span>
              <span>15 in x 12 in x 16 in</span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "13px",
                color: "#444",
              }}
            >
              <span>Weight</span>
              <span>19 kg</span>
            </div>
          </div>

          <hr
            style={{
              border: "none",
              borderTop: "1px solid #ddd",
              width: "100%",
              margin: "4px 0",
            }}
          />

          <div style={{ width: "100%", alignSelf: "stretch" }}>
            <p
              style={{
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                marginBottom: 12,
                color: "#111",
              }}
            >
              Quantity
            </p>

            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value.replace(/[^0-9]/g, ""));
              }}
              onBlur={() => {
                if (quantity === "" || Number(quantity) <= 0) {
                  setQuantity("1");
                }
              }}
              style={{
                width: "100%",
                height: 54,
                border: "1px solid #111",
                background: "#fff",
                textAlign: "center",
                fontSize: "18px",
                color: "#111",
                outline: "none",
                marginBottom: 10,
                boxSizing: "border-box",
                display: "block",
                padding: 0,
              }}
            />

            <button
              onClick={handleAddToCart}
              disabled={quantityInvalid}
              style={{
                width: "100%",
                background: quantityInvalid ? "#999" : "#111",
                color: "#fff",
                border: "none",
                padding: "16px",
                fontWeight: 700,
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                cursor: quantityInvalid ? "not-allowed" : "pointer",
                opacity: quantityInvalid ? 0.6 : 1,
              }}
            >
              Add to Cart
            </button>
          </div>
        </div>

        {/* Recommended Products */}
        <div
          style={{
            padding: "0 12px 60px",
            borderTop: "1px solid #eee",
          }}
        >
          <p
            style={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#111",
              margin: "24px 0 16px",
              textAlign: "center",
            }}
          >
            You May Also Like
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "0 8px",
            }}
          >
            {recommended.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.id}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div style={{ marginBottom: 28 }}>
                  <div
                    style={{
                      aspectRatio: "3/4",
                      background: "#f0f0f0",
                      marginBottom: 8,
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={safeSrc(p.image)}
                      alt={p.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </div>

                  <p
                    style={{
                      fontSize: "12px",
                      color: "#111",
                      marginBottom: 3,
                    }}
                  >
                    {p.name}
                  </p>

                  <p style={{ fontSize: "12px", color: "#555" }}>
                    {formatPrice(p.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ==================== DESKTOP VERSION ==================== */
  return (
    <div
      style={{
        background: "#f6f6f6",
        minHeight: "100vh",
        padding: "130px 40px 100px",
      }}
    >
      <div
        style={{
          maxWidth: 1220,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "60% 40%",
          gap: 20,
          alignItems: "start",
        }}
      >
        {/* Product Images */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr",
            gap: 4,
            height: 640,
          }}
        >
          <div style={{ background: "#ececec", overflow: "hidden" }}>
            <img
              src={safeSrc(mainImage)}
              alt={product.name}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
              onError={(e) => {
                e.currentTarget.src = "/tshirt.png";
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {images.slice(1, 3).map((img, i) => (
              <div
                key={`${product.id}-desktop-${i}`}
                style={{
                  flex: 1,
                  background: "#ececec",
                  overflow: "hidden",
                }}
              >
                <img
                  src={safeSrc(img)}
                  alt={`${product.name} ${i + 2}`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                  onError={(e) => {
                    e.currentTarget.src = "/tshirt.png";
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Product Information */}
        <div style={{ paddingTop: 8, maxWidth: 460 }}>
          <h1
            style={{
              fontSize: "28px",
              fontWeight: 400,
              color: "#111",
              lineHeight: 1.2,
              marginBottom: 14,
              letterSpacing: "-0.02em",
            }}
          >
            {product.name}
          </h1>

          <p style={{ fontSize: "16px", color: "#444", marginBottom: 28 }}>
            {formatPrice(product.price)}
          </p>

          <p
            style={{
              fontSize: "14px",
              lineHeight: 1.7,
              color: "#777",
              marginBottom: 28,
            }}
          >
            {product.description}
          </p>

          <div
            style={{
              borderTop: "1px solid #cfcfcf",
              marginBottom: 28,
            }}
          />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 24,
              marginBottom: 34,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "14px",
                color: "#555",
              }}
            >
              <span>Dimensions</span>
              <span>15 in x 12 in x 16 in</span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "14px",
                color: "#555",
              }}
            >
              <span>Weight</span>
              <span>19 kg</span>
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid #e1e1e1",
              marginBottom: 30,
            }}
          />

          <p
            style={{
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              marginBottom: 18,
              color: "#111",
            }}
          >
            Quantity
          </p>

          <div style={{ display: "flex", gap: 12 }}>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              style={{
                width: 90,
                height: 56,
                border: "1px solid #cfcfcf",
                background: "#fff",
                fontSize: "16px",
                padding: "0 14px",
                outline: "none",
              }}
            />

            <button
              onClick={handleAddToCart}
              disabled={quantityInvalid}
              style={{
                flex: 1,
                height: 56,
                background: quantityInvalid ? "#999" : "#111",
                color: "#fff",
                border: "none",
                fontWeight: 700,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                cursor: quantityInvalid ? "not-allowed" : "pointer",
                opacity: quantityInvalid ? 0.6 : 1,
              }}
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>

      {/* Recommended Products */}
      <div
        style={{
          maxWidth: 1920,
          margin: "150px 0 0",
          borderTop: "1px solid #e2e2e2",
          paddingTop: 40,
        }}
      >
        <p
          style={{
            fontSize: "18px",
            fontWeight: 400,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#111",
            marginBottom: 30,
          }}
        >
          You May Also Like
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 24,
          }}
        >
          {recommended.map((p) => (
            <Link
              key={p.id}
              href={`/product/${p.id}`}
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div>
                <div
                  style={{
                    aspectRatio: "3/4",
                    overflow: "hidden",
                    background: "#ececec",
                    marginBottom: 12,
                  }}
                >
                  <img
                    src={safeSrc(p.image)}
                    alt={p.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                    onError={(e) => {
                      e.currentTarget.src = "/tshirt.png";
                    }}
                  />
                </div>

                <p
                  style={{
                    fontSize: "14px",
                    color: "#111",
                    marginBottom: 4,
                  }}
                >
                  {p.name}
                </p>

                <p style={{ fontSize: "14px", color: "#555" }}>
                  {formatPrice(p.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
