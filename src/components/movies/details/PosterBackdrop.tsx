/**
 * OMDb has no wide stills, so the film's own poster, heavily blurred, lights
 * the page in its colors. Purely decorative.
 */
export function PosterBackdrop({ url }: { url: string | null }) {
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 top-0 -z-10 h-[42rem] overflow-hidden mask-b-from-20%"
    >
      {url ? (
        <img
          src={url}
          alt=""
          width={380}
          height={570}
          className="size-full scale-125 object-cover opacity-45 blur-3xl saturate-150"
        />
      ) : (
        <div className="size-full projector-light" />
      )}
      {/* Keeps small text at AA contrast even over a pure white poster. */}
      <div className="absolute inset-0 bg-canvas/55" />
    </div>
  )
}
