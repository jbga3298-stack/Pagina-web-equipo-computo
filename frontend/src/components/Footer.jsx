const FooterLink = ({ href, children }) => (
  <a className="footer__link" href={href}>
    {children}
  </a>
);

export default function Footer() {
  return (
    <footer className="footer" aria-label="Pie de página">
      <div className="footer__main">
        <div className="footer__grid">
          <section className="footer__column">
            <h2>Atención al cliente</h2>
            <FooterLink href="#pagos">Medios de pago</FooterLink>
            <FooterLink href="#terminos">Garantía y términos</FooterLink>
            <FooterLink href="#ubicanos">Envíos a todo el país</FooterLink>
            <FooterLink href="/ordenes">Consultar mis pedidos</FooterLink>
          </section>

          <section className="footer__column">
            <h2>Sobre NEXORA</h2>
            <FooterLink href="#inicio">Inicio</FooterLink>
            <FooterLink href="#catalogo">Catálogo de productos</FooterLink>
            <FooterLink href="#marcas">Nuestras marcas</FooterLink>
            <FooterLink href="#ubicanos">Ubicación</FooterLink>
          </section>

          <section className="footer__column footer__column--details">
            <h2>Información de compra</h2>
            <div className="footer__detail">
              <span className="footer__detail-icon" aria-hidden="true">⌖</span>
              <p><strong>Ubicación</strong><span>La Molina,Lima</span></p>
            </div>
            <div className="footer__detail">
              <span className="footer__detail-icon" aria-hidden="true">▣</span>
              <p><strong>Envíos</strong><span>Realizamos envíos nacionales</span></p>
            </div>
            <div className="footer__detail">
              <span className="footer__detail-icon" aria-hidden="true">✓</span>
              <p><strong>Garantía</strong><span>Consulta las condiciones en Términos</span></p>
            </div>
          </section>

          <section className="footer__column footer__column--featured">
            <h2>Destacados</h2>
            <h3>Medios de pago</h3>
            <div className="footer__payments" aria-label="Medios de pago disponibles">
              <span>Tarjetas</span>
              <span>Transferencias</span>
              <span>Billeteras</span>
              <span>Contra entrega</span>
            </div>
            <h3 className="footer__subheading">Explora la tienda</h3>
            <div className="footer__tags">
              <FooterLink href="#catalogo">Laptops</FooterLink>
              <FooterLink href="#catalogo">Gaming</FooterLink>
              <FooterLink href="#catalogo">Accesorios</FooterLink>
            </div>
          </section>
        </div>
      </div>

      <div className="footer__bottom">
        <p>© 2026 <strong>NEXORA</strong>. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
