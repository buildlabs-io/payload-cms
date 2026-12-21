import Script from "next/script";
import { getTranslations } from "next-intl/server";

import ImageVideo from "@/components/ui/image-video";
import appConfig from "@/lib/core/config";
import type {
  GalleryBlock as GalleryBlockProps,
  GalleryMedia,
} from "@/payload-types";

// Runs once per visit, for every gallery on every page: document-level listeners need no setup per gallery.
// Clicking a dot or thumbnail checks its radio; on mobile it also scrolls the slide into view.
// Swiping on mobile checks the radio of the slide nearest the centre, so the dots follow.
const GALLERY_SCRIPT = `(() => {
  const showSlide = (gallery, index) => {
    const radio = gallery.querySelectorAll("[data-gallery-radio]")[index];
    const slide = gallery.querySelectorAll("[data-gallery-slide]")[index];
    const track = gallery.querySelector("[data-gallery-track]");
    if (!radio || !slide || !track) return;
    radio.checked = true;
    if (matchMedia("(max-width: 639px)").matches) {
      track.style.transform = "none";
      slide.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest", inline: "center" });
    } else {
      const offset = (getComputedStyle(gallery).direction === "rtl" ? index : -index) * 100;
      track.style.transform = "translate3d(" + offset + "%, 0, 0)";
    }
  };

  document.addEventListener("click", (event) => {
    const control = event.target.closest?.("[data-gallery-select]");
    if (!control) return;
    event.preventDefault();
    showSlide(control.closest("[data-gallery]"), Number(control.dataset.gallerySelect));
  });

  document.addEventListener("change", ({ target }) => {
    if (!target.matches?.("[data-gallery-radio]") || !target.checked) return;
    const gallery = target.closest("[data-gallery]");
    showSlide(gallery, [...gallery.querySelectorAll("[data-gallery-radio]")].indexOf(target));
  });

  let frame = 0;
  document.addEventListener("scroll", ({ target: viewport }) => {
    if (!viewport.matches?.("[data-gallery-viewport]")) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const gallery = viewport.closest("[data-gallery]");
      const box = viewport.getBoundingClientRect();
      const centre = box.left + box.width / 2;
      const slides = [...gallery.querySelectorAll("[data-gallery-slide]")];
      const distances = slides.map((slide) => {
        const rect = slide.getBoundingClientRect();
        return Math.abs(rect.left + rect.width / 2 - centre);
      });
      const nearest = distances.indexOf(Math.min(...distances));
      const radio = gallery.querySelectorAll("[data-gallery-radio]")[nearest];
      if (radio) radio.checked = true;
    });
  }, { capture: true, passive: true });
})();`;

export default async function GalleryBlock({
  title,
  images,
  id,
}: GalleryBlockProps) {
  const t = await getTranslations("blocks.gallery");
  const galleryImages = images
    .map(({ image }) => image)
    .filter(
      (image): image is GalleryMedia =>
        image !== null && typeof image === "object",
    );
  const canNavigate = galleryImages.length > 1;
  const galleryId = `gallery-${id}`;

  return (
    <section className="container my-section max-w-4xl">
      {title ? <h2 className="section-title text-center">{title}</h2> : null}

      {galleryImages.length ? (
        <div id={galleryId} data-gallery dir={appConfig.LOCAL.dir}>
          <style>{`
            .gallery-radio {
              position: absolute;
              width: 1px;
              height: 1px;
              padding: 0;
              margin: -1px;
              overflow: hidden;
              clip: rect(0, 0, 0, 0);
              white-space: nowrap;
              border: 0;
            }

            ${galleryImages
              .map(
                (_, index) => `
                  .gallery-radio-${index}:checked ~ .gallery-dots .gallery-dot-${index} > span {
                    width: 1.75rem;
                    background-color: var(--primary);
                  }

                  .gallery-radio-${index}:checked ~ .gallery-thumbs .gallery-thumb-${index} {
                    border-color: var(--primary);
                    box-shadow: 0 0 0 2px color-mix(in oklab, var(--primary) 25%, transparent);
                    opacity: 1;
                  }

                  .gallery-radio-${index}:focus-visible ~ .gallery-dots .gallery-dot-${index},
                  .gallery-radio-${index}:focus-visible ~ .gallery-thumbs .gallery-thumb-${index} {
                    outline: 2px solid var(--ring);
                    outline-offset: 2px;
                  }
                `,
              )
              .join("\n")}

            @media (min-width: 640px) {
              ${galleryImages
                .map(
                  (_, index) => `
                    #${galleryId}-radio-${index}:checked ~ .gallery-viewport .gallery-track {
                      transform: translate3d(${appConfig.LOCAL.isRtl ? index * 100 : index * -100}%, 0, 0);
                    }
                  `,
                )
                .join("\n")}
            }
          `}</style>

          {galleryImages.map((image, index) => (
            <input
              key={`${image.id}-radio-${index}`}
              id={`${galleryId}-radio-${index}`}
              name={galleryId}
              type="radio"
              defaultChecked={index === 0}
              aria-label={`${t("select_image")} ${index + 1} / ${galleryImages.length}`}
              className={`gallery-radio gallery-radio-${index}`}
              data-gallery-radio
            />
          ))}

          <div
            dir={appConfig.LOCAL.dir}
            className="gallery-viewport relative mx-auto aspect-[3/4] w-full snap-x snap-mandatory overflow-x-auto rounded-3xl motion-safe:scroll-smooth bg-card [scrollbar-width:none] max-w-md sm:overflow-hidden [&::-webkit-scrollbar]:hidden"
            tabIndex={0}
            data-gallery-viewport
          >
            <div
              dir={appConfig.LOCAL.dir}
              className="gallery-track flex h-full w-full transition-transform duration-250 ease-(--ease-out-strong) motion-reduce:transition-none"
              data-gallery-track
            >
              {galleryImages.map((image, index) => (
                <div
                  key={`${image.id}-slide-${index}`}
                  className="gallery-slide relative h-full min-w-full snap-center"
                  data-gallery-slide
                >
                  <ImageVideo
                    resource={image}
                    variant="gallery"
                    fill
                    className="relative h-full w-full"
                    imgClassName="object-contain"
                    videoClassName="h-full w-full object-cover"
                    size="(max-width: 30rem) 92vw, 28rem"
                  />
                </div>
              ))}
            </div>
          </div>

          {canNavigate ? (
            // The radios above are what keyboards and screen readers use; these are for pointer and touch.
            <div
              aria-hidden
              className="gallery-dots mt-2 flex justify-center gap-1 sm:hidden"
            >
              {galleryImages.map((image, index) => (
                // A 44px target around a small dot.
                <label
                  key={`${image.id}-dot-${index}`}
                  htmlFor={`${galleryId}-radio-${index}`}
                  className={`gallery-dot gallery-dot-${index} grid h-11 min-w-11 cursor-pointer place-items-center`}
                  data-gallery-select={index}
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-input transition-colors duration-150" />
                </label>
              ))}
            </div>
          ) : null}

          {canNavigate ? (
            <div
              aria-hidden
              className="gallery-thumbs mt-5 hidden justify-center gap-3 sm:flex"
            >
              {galleryImages.map((image, index) => (
                <label
                  key={`${image.id}-thumbnail-${index}`}
                  htmlFor={`${galleryId}-radio-${index}`}
                  className={`gallery-thumb gallery-thumb-${index} group relative aspect-[3/4] w-24 cursor-pointer overflow-hidden rounded-xl border-2 border-transparent bg-card opacity-70 transition-[opacity,border-color] hover:opacity-100`}
                  data-gallery-select={index}
                >
                  <ImageVideo
                    resource={image}
                    variant="gallery"
                    fill
                    className="pointer-events-none relative h-full w-full"
                    imgClassName="object-cover"
                    videoClassName="h-full w-full object-cover"
                    size="6rem"
                  />
                </label>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {canNavigate ? (
        <Script id="gallery" strategy="afterInteractive">
          {GALLERY_SCRIPT}
        </Script>
      ) : null}
    </section>
  );
}
