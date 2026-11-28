import { readMenu } from "@/db/store";
import ReviewForm from "@/app/review-form";
import { decodeQrSlug } from "@/lib/qr-token";
import { getAuthUser } from "@/lib/auth";
import { ShieldAlert, QrCode } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let targetId = slug;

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
            <p className="eyebrow" style={{ color: "#dc2626", letterSpacing: "0.14em" }}>
              SECURITY RESTRICTION
            </p>
            <h1 style={{ fontSize: "1.9rem", margin: "10px 0" }}>
              Invalid or Tampered Link
            </h1>
            <p style={{ color: "var(--muted)", margin: "14px 0 24px", lineHeight: 1.6 }}>
              Manual URL changes are restricted. Please scan the official QR code at your dining table to leave a review.
            </p>
          </section>
        </main>
      );
    }
    targetId = decoded.restaurantId!;
  } else {
    const user = await getAuthUser();
    if (!user || (user.role !== "super_admin" && user.restaurantId !== slug)) {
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
            <p className="eyebrow" style={{ color: "#d97706", letterSpacing: "0.14em" }}>
              TABLE QR REQUIRED
            </p>
            <h1 style={{ fontSize: "1.9rem", margin: "10px 0" }}>
              Scan Table QR to Review
            </h1>
            <p style={{ color: "var(--muted)", margin: "14px 0 24px", lineHeight: 1.6 }}>
              Please scan the official QR code at your table to leave a review.
            </p>
          </section>
        </main>
      );
    }
  }

  try {
    const result = await readMenu(targetId);
    if (result?.menu.active) {
      return <ReviewForm restaurant={targetId} name={result.menu.name} />;
    }
  } catch { }

  return (
    <main className="access">
      <h1>Reviews are unavailable right now.</h1>
      <p>Please ask the restaurant team for help.</p>
      <a className="secondary" href={"/r/" + encodeURIComponent(slug)}>
        Back to this restaurant
      </a>
    </main>
  );
}
