export default function InfoCards() {
  return (
    <section className="container info">
      <div className="info__card" id="pagos">
        <h3>Medios de pago</h3>
        <p>Tarjetas, transferencias, billeteras digitales y pago contra entrega.</p>
      </div>
      <div className="info__card" id="terminos">
        <h3>Términos</h3>
        <p>Garantía oficial en todos los equipos y cambios dentro de 7 días.</p>
      </div>
      <div className="info__card" id="ubicanos">
        <h3>Ubícanos</h3>
        <p>Tienda principal en Lima. Envíos a todo el país.</p>
      </div>
      <div className="info__card" id="marcas">
        <h3>Marcas</h3>
        <p>Trabajamos con los principales fabricantes de hardware del mercado.</p>
      </div>
    </section>
  );
}
