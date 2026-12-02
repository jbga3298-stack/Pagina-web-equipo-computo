import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../auth/AuthProvider.jsx";
import { crearPaymentIntent } from "../api/pagos.js";
import { crearOrden } from "../api/ordenes.js";
import { money } from "../utils.js";

const stripePromise = import.meta.env.VITE_STRIPE_PK ? loadStripe(import.meta.env.VITE_STRIPE_PK) : null;

const CARD_OPTIONS = {
  hidePostalCode: true,
  style: {
    base: {
      color: "#e8eefb",
      fontFamily: "Rajdhani, sans-serif",
      fontSize: "17px",
      iconColor: "#38bdf8",
      "::placeholder": { color: "#8795b5" },
    },
    invalid: { color: "#ff5c7a", iconColor: "#ff5c7a" },
  },
};

function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { items, total, clearCart, showToast } = useCart();
  const { isAuthenticated, getUser } = useAuth();

  const user = getUser();
  const userEmail = user?.username || user?.email || "";

  const [esRegalo, setEsRegalo] = useState(false);
  const [email, setEmail] = useState(userEmail || localStorage.getItem("nexora_email") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paidId, setPaidId] = useState(null);

  useEffect(() => {
    if (isAuthenticated && userEmail && !esRegalo) {
      setEmail(userEmail);
    }
  }, [isAuthenticated, userEmail, esRegalo]);

  const handleToggleRegalo = (checked) => {
    setEsRegalo(checked);
    if (checked) {
      setEmail("");
    } else if (isAuthenticated && userEmail) {
      setEmail(userEmail);
    }
  };

  const isLocked = isAuthenticated && Boolean(userEmail) && !esRegalo;
  const lineas = items.map((i) => ({ id: i.id, qty: i.qty }));

  const guardarOrden = async (paymentIntentId) => {
    await crearOrden({
      email: email.trim().toLowerCase(),
      paymentIntentId,
      items: lineas,
      isGift: esRegalo,
      senderEmail: esRegalo ? userEmail.trim().toLowerCase() : null,
    });
    if (!esRegalo) {
      localStorage.setItem("nexora_email", email.trim().toLowerCase());
    }
    clearCart();
    showToast("¡Compra realizada con éxito!");
    navigate("/ordenes");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setError("");
    let cobrado = paidId;

    try {
      if (!cobrado) {
        const { clientSecret } = await crearPaymentIntent(lineas);

        const result = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: { email },
          },
        });
        if (result.error) {
          setError(result.error.message);
          return;
        }
        if (result.paymentIntent.status !== "succeeded") {
          setError("El pago no se completó. Intenta de nuevo.");
          return;
        }
        cobrado = result.paymentIntent.id;
        setPaidId(cobrado);
      }

      await guardarOrden(cobrado);
    } catch (err) {
      setError(
        cobrado
          ? `Tu pago ya se cobró, pero no pudimos guardar la orden (${err.message}). Presiona "Reintentar" para guardarla. Código de pago: ${cobrado}`
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form" onSubmit={onSubmit}>
      <p className="muted">
        Modalidad: <strong>Recojo en tienda</strong>. Presenta el correo registrado al retirar tu pedido.
      </p>

      {isAuthenticated && userEmail && (
        <label style={{ flexDirection: "row", alignItems: "center", gap: "8px", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={esRegalo}
            onChange={(e) => handleToggleRegalo(e.target.checked)}
            style={{ width: "auto" }}
          />
          <span>Comprar para otra persona / regalo</span>
        </label>
      )}

      <label>
        {esRegalo ? "Correo de quien recoge en tienda" : "Correo"}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="correo@ejemplo.com"
          readOnly={isLocked}
          style={isLocked ? { opacity: 0.75, cursor: "not-allowed" } : undefined}
          required
        />
      </label>

      {!paidId && (
        <label>Tarjeta
          <div className="card-element"><CardElement options={CARD_OPTIONS} /></div>
        </label>
      )}
      <p className="muted">Pago de prueba: usa la tarjeta 4242 4242 4242 4242, cualquier fecha futura y cualquier CVC.</p>

      {error && <p className="form__error">{error}</p>}
      <button className="btn" disabled={loading || !stripe}>
        {loading ? "Procesando..." : paidId ? "Reintentar guardar orden" : `Pagar ${money(total)}`}
      </button>
    </form>
  );
}

export default function Checkout() {
  const { items, total } = useCart();

  if (items.length === 0) {
    return (
      <section className="container page">
        <h2 className="page__title">Checkout</h2>
        <p className="empty">No tienes productos en el carrito.</p>
        <Link to="/#catalogo" className="btn">Ver catálogo</Link>
      </section>
    );
  }

  if (!stripePromise) {
    return (
      <section className="container page">
        <h2 className="page__title">Checkout</h2>
        <p className="form__error">Falta configurar VITE_STRIPE_PK en el archivo .env del frontend (y reiniciar npm run dev).</p>
      </section>
    );
  }

  return (
    <section className="container page">
      <h2 className="page__title">Checkout</h2>
      <div className="cartpage">
        <Elements stripe={stripePromise}>
          <CheckoutForm />
        </Elements>

        <aside className="summary">
          <h3>Tu pedido</h3>
          {items.map((i) => (
            <div key={i.id} className="summary__row">
              <span>{i.qty} × {i.name}</span><span>{money(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="summary__row summary__total"><span>Total</span><span>{money(total)}</span></div>
        </aside>
      </div>
    </section>
  );
}