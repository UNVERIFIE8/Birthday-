import { LETTER_PARAGRAPHS } from '../data/birthdayData';

export function BrotherLetter() {
  return (
    <section id="letterSection" className="section-wrap">
      <div className="sec-head reveal">
        <span className="sec-badge sb-sun">💌 ভাইয়ের স্পেশাল চিঠি</span>
        <h2 className="sec-title">একটু মজা, অনেক ভালোবাসা!</h2>
        <p className="sec-desc">তোমার জন্য মন থেকে লেখা কয়েকটি কথা 💛</p>
      </div>

      <article className="scrap-letter reveal">
        <span className="tape-strip tape-l" aria-hidden="true" />
        <span className="tape-strip tape-r" aria-hidden="true" />
        <span className="letter-sticker font-en" aria-hidden="true">
          BEST BRO!
        </span>

        <div className="letter-top-row">
          <span className="letter-hi">💌 হেই বার্থডে বয়!</span>
          <span className="letter-date-pill">
            <span className="font-en">28</span> ডিসেম্বর <span className="font-en">2026</span>
          </span>
        </div>

        <h3 className="letter-salutation">প্রিয় ছোট ভাই হামজা,</h3>
        <div className="letter-body" id="letterBody">
          {LETTER_PARAGRAPHS.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        <div className="letter-bottom">
          <div>
            <span className="letter-closing">অনেক মজা, ভালোবাসা ও দোয়াসহ,</span>
            <p className="letter-sender">তোমার ভালোবাসার ভাই</p>
          </div>
          <span className="letter-badge-18 font-en">18!</span>
        </div>
      </article>
    </section>
  );
}
