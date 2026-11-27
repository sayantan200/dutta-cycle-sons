export function ShareBill({ text, phone }: { text: string; phone?: string }) {
  const digits = (phone || "").replace(/\D/g, "");
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="btn-ghost no-print">
      {digits ? "Send bill on WhatsApp" : "Share bill on WhatsApp"}
    </a>
  );
}
