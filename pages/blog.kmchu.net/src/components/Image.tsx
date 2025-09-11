import { css } from "ssg/css";
import {
  buildFileName,
  buildSrcSet,
  PREFERRED_FORMATS,
  splitExt,
  WIDTHS,
} from "../tools/image_builder.js";

const SIZES = "(max-width: 768px) 100vw, 50vw";
const figureClass = css`
margin: 0;
`;

const anchorClass = css`
display: block;
text-decoration: none;
line-height: 0; /* remove inline-gap around img */
`;

const pictureClass = css`
display: block;
`;

const imgClass = css`
display: block;
width: 100%;
height: auto; /* maintain intrinsic aspect ratio */
object-fit: cover; /* fill the box while preserving aspect ratio */
`;
export const Image = (props: { src: string; alt: string }) => {
  const { base, ext } = splitExt(props.src);
  const fallbackExt = ext || "jpg";
  const sources = PREFERRED_FORMATS.map((fmt) => ({
    type: `image/${fmt}`,
    srcSet: buildSrcSet(base, fmt),
  }));
  const fallbackSrcSet = buildSrcSet(base, fallbackExt);

  return (
    <figure className={figureClass}>
      <a
        className={anchorClass}
        href={props.src}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${props.alt} — open original`}
      >
        <picture className={pictureClass}>
          {sources.map((s) => (
            <source
              key={s.type}
              type={s.type}
              srcSet={s.srcSet}
              sizes={SIZES}
            />
          ))}
          <img
            className={imgClass}
            src={buildFileName(base, WIDTHS[WIDTHS.length - 1], fallbackExt)}
            srcSet={fallbackSrcSet}
            sizes={SIZES}
            alt={props.alt}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </a>
    </figure>
  );
};
