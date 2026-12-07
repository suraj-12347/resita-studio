
const sampleVideo =
  "https://www.w3schools.com/html/mov_bbb.mp4";

const reels = [
  {
    video: sampleVideo,
    title: "Customized Art",
    price: "₹2,799",
    oldPrice: "₹3,299",
  },
  {
    video: sampleVideo,
    title: "Window Paint Mirror",
    price: "₹1,399",
    oldPrice: "₹1,499",
  },
  {
    video: sampleVideo,
    title: "Pocket Photo Album",
    price: "₹899",
    oldPrice: "",
  },
  {
    video: sampleVideo,
    title: "Acrylic Mirror",
    price: "₹1,999",
    oldPrice: "₹2,299",
  },
];

export default function InstagramReels() {
  return (
    <section className="w-full overflow-hidden bg-[var(--ss-bg-color)] px-3 pb-[30px] pt-2 sm:px-6 pt-20">
      {/* Heading */}
    
<h2 className="mb-[15px] text-center text-4xl font-normal leading-[1.2] text-[var(--ss-font-color)]">
  Watch Our Creativity <span className="text-[var(--ss-primary-color)]">Come to Life</span>
</h2>

<p className="mx-auto max-w-[650px] text-center text-sm leading-7 text-[#76636A]">
  From mesmerizing resin pours to beautiful handcrafted masterpieces,
  discover the passion, creativity, and little details behind every
  Resinora creation.
</p>


      {/* Video Cards */}
      <div className="mx-auto flex max-w-[1400px] gap-[16px] overflow-x-auto scrollbar-hide justify-center mt-15">
        {reels.map((reel) => (
          <a
            key={reel.title}
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
            className="group relative h-[470px] w-[calc((100vw-52px)/2)] flex-none overflow-hidden rounded-[2px] bg-[#dfc7b5] sm:w-[calc((100vw-75px)/4.2)] md:w-[calc((100vw-100px)/4.2)] lg:w-[calc((min(100vw-80px,1400px)-21px)/4.2)]"
          >
           <video
  src={reel.video}
  autoPlay
  muted
  loop
  playsInline
  preload="metadata"
  className="h-full w-full object-cover"
/>

            {/* Bottom gradient */}
            <div className="absolute inset-x-0 bottom-0 h-[54px] bg-gradient-to-t from-black/90 to-transparent" />

            {/* Product details */}
            <div className="absolute inset-x-0 bottom-0 p-[6px] text-white">
              <p className="truncate text-[20px] font-medium leading-3 pb-1">
                {reel.title}
              </p>

              <div className="mt-[3px] flex items-center gap-1">
                <span className="text-[14px] font-bold">
                  {reel.price}
                </span>

                {reel.oldPrice && (
                  <span className="text-[12px] text-white/70 line-through ">
                    {reel.oldPrice}
                  </span>
                )}
              </div>
            </div>
          </a>
        ))}
      </div>

      {/* Button */}
      <div className="mt-15 flex justify-center">
        <a
          href="https://www.instagram.com/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-12 w-40 items-center justify-center rounded-[2px] bg-[var(--ss-primary-color)] px-[15px] font-['Outfit',sans-serif] text-[14px] font-medium text-white transition-colors hover:bg-[#c90b60]"
        >
          Check More Reels
        </a>
      </div>
    </section>
  );
}
