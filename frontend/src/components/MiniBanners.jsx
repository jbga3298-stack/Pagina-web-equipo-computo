import { Link } from "react-router-dom";

const novedades = [
  {
    title: "SILLAS GAMER",
    image: "/images/novedad-sillas.png",
    className: "mini--sillas",
    alt: "Silla gamer ergonómica",
  },
  {
    title: "LAPTOPS GAMER",
    image: "/images/novedad-laptop.jpg",
    className: "mini--laptops",
    alt: "Laptop gamer",
  },
  {
    title: "PERIFÉRICOS GAMER",
    image: "/images/novedad-perifericos.png",
    className: "mini--perifericos",
    alt: "Mouse inalámbrico",
  },
];

export default function MiniBanners() {
  return (
    <section className="container novedades" aria-labelledby="novedades-title">
      <h2 className="novedades__heading" id="novedades-title">NOVEDADES</h2>
      <div className="minibanners">
        {novedades.map((item) => (
          <Link to="/#catalogo" className={`mini ${item.className}`} key={item.title} aria-label={`Ver productos: ${item.title}`}>
            <img className="mini__image" src={item.image} alt={item.alt} loading="lazy" />
            <span className="mini__shade" aria-hidden="true" />
            <span className="mini__content">
              <strong>{item.title}</strong>
              <i aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
