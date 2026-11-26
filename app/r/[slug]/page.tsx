import MenuView from "@/app/menu-view";
import { decodeQrSlug, encodeQrSlug } from "@/lib/qr-token";
import { getAuthUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ShieldAlert, QrCode } from "lucide-react";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // 1. If it's a secure encoded QR token (starts with q_)
  if (slug.startsWith("q_")) {
    const decoded = decodeQrSlug(slug);

    if (!decoded.valid) {
      return (
        <main
          className="customer access"
          style={{
            minHeight: "80vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <section
            className="review-sheet"
            style={{
              maxWidth: 540,
              textAlign: "center",
              padding: "48px 28px",
              background: "#fff",
              borderRadius: "20px",
              border: "1px solid var(--line)",
              boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                padding: 16,
                borderRadius: "50%",
                background: "#fee2e2",
                color: "#dc2626",
                marginBottom: 20,
              }}
            >
              <ShieldAlert size={44} />
            </div>
            <p
              className="eyebrow"
              style={{ color: "#dc2626", letterSpacing: "0.14em", marginBottom: 8 }}
            >
              SECURITY RESTRICTION
            </p>
            <h1 style={{ fontSize: "1.9rem", margin: "10px 0" }}>
              Invalid or Tampered QR Code
            </h1>
            <p style={{ color: "var(--muted)", margin: "14px 0 24px", lineHeight: 1.6 }}>
              This QR code address has been altered or is invalid. Manual URL
              modifications are restricted to protect dining and order security.
            </p>
            <div
              style={{
                background: "#f9f5f3",
                border: "1px dashed #d99b64",
                borderRadius: 12,
                padding: "16px 20px",
              }}
            >
              <p style={{ fontSize: "0.95rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
                Please scan the official QR code placed at your dining table.
              </p>
            </div>
          </section>
        </main>
      );
    }

    return (
      <MenuView
        restaurant={decoded.restaurantId!}
        qrSlug={slug}
        initialTable={decoded.table}
      />
    );
  }

  // 2. Direct slug access (e.g. /r/hotel-spice)
  // Allow authenticated staff/admin to preview their own menu, but restrict public customers
  const user = await getAuthUser();
  if (user && (user.role === "super_admin" || user.restaurantId === slug)) {
    redirect(`/r/${encodeQrSlug(slug)}`);
  }

  return (
    <main
      className="customer access"
      style={{
        minHeight: "80vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <section
        className="review-sheet"
        style={{
          maxWidth: 540,
          textAlign: "center",
          padding: "48px 28px",
          background: "#fff",
          borderRadius: "20px",
          border: "1px solid var(--line)",
          boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            padding: 16,
            borderRadius: "50%",
            background: "#fef3c7",
            color: "#d97706",
            marginBottom: 20,
          }}
        >
          <QrCode size={44} />
        </div>
        <p
          className="eyebrow"
          style={{ color: "#d97706", letterSpacing: "0.14em", marginBottom: 8 }}
        >
          TABLE QR REQUIRED
        </p>
        <h1 style={{ fontSize: "1.9rem", margin: "10px 0" }}>
          Scan Table QR to Order
        </h1>
        <p style={{ color: "var(--muted)", margin: "14px 0 24px", lineHeight: 1.6 }}>
          Direct manual address entry is restricted. Please scan the official
          Table Secret QR code placed on your dining table.
        </p>
        <div
          style={{
            background: "#f9f5f3",
            border: "1px dashed #d99b64",
            borderRadius: 12,
            padding: "16px 20px",
          }}
        >
          <p style={{ fontSize: "0.95rem", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
            Scan. Discover. Enjoy.
          </p>
        </div>
      </section>
    </main>
  );
}
