import { useCart } from "../context/CartContext.jsx";

export default function Toast() {
  const { toast } = useCart();
  return (
    <div className={`toast ${toast.show ? "show" : ""}`} role="status">
      {toast.text}
    </div>
  );
}
