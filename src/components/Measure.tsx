import LawnScan from "./scan/LawnScan";

/** The lawn scan on the home page, between what we do and how we do it. */
export default function Measure() {
  return (
    <section id="measure" className="tg-measure bg-[#c4e59a] py-20 text-night sm:py-28">
      <div className="container-x">
        <LawnScan>
          <h2 className="tg-title">Measure your lawn</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed sm:text-xl">
            Type your address and see your yard from above. We measure the grass and put the size in a message to Owen, so he can give you a free quote.
          </p>
        </LawnScan>
      </div>
    </section>
  );
}
