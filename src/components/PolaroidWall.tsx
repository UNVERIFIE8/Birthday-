import { POLAROID_PHOTOS } from '../data/birthdayData';

interface PolaroidWallProps {
  onSelectPhoto: (photo: { src: string; alt: string; caption: string }) => void;
}

export function PolaroidWall({ onSelectPhoto }: PolaroidWallProps) {
  return (
    <section id="memoriesSection" className="section-wrap">
      <div className="sec-head reveal">
        <span className="sec-badge sb-pink">📸 পোলারয়েড স্মৃতি ওয়াল</span>
        <h2 className="sec-title">হামজার সেরা মুহূর্তগুলো</h2>
        <p className="sec-desc">যেকোনো ছবিতে ট্যাপ করে বড় করে দেখো! ✨</p>
      </div>

      <div className="polaroid-grid reveal">
        {POLAROID_PHOTOS.map((p) => (
          <figure key={p.slot} className={`polaroid ${p.rotClass}`}>
            <span className={`washi ${p.washiClass}`} aria-hidden="true" />
            <button
              className="polaroid-frame"
              type="button"
              aria-label={p.ariaLabel}
              onClick={() => onSelectPhoto({ src: p.src, alt: p.alt, caption: p.caption })}
            >
              <img className={`polaroid-img ${p.posClass}`} src={p.src} alt={p.alt} />
            </button>
            <figcaption className="polaroid-cap" id={`caption${p.slot}`}>
              {p.slot === 3 ? (
                <>
                  লেভেল <span className="font-en">18</span> ভাইবস 🚀
                </>
              ) : (
                p.caption
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
