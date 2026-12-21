import { S } from "./landing-v3";

export default function ScreensMarquee() {
  const shots = [...S, ...S];
  return (
    <section className="shots wv" aria-label="شاشات حقيقية من GeoInTime">
      <h3 className="rv">شاشات حقيقية… مش تصميمات.</h3>
      <p className="rv d1">لقطات من النظام نفسه. مرّر عليها لتوقف الحركة.</p>
      <div className="marquee" id="marquee">
        {shots.map(([title, img], i) => (
          <figure className="shot" style={{ margin: 0 }} key={`${title}-${i}`}>
            <img
              src={img.src}
              width={img.width}
              height={img.height}
              alt={`${title} — GeoInTime`}
              loading="lazy"
            />
            <span>{title}</span>
          </figure>
        ))}
      </div>
    </section>
  );
}
