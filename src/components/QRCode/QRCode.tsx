import { forwardRef, useMemo } from "react";
import type { HTMLAttributes } from "react";
import type { QRCodeCoreProps, QRCodeLevel } from "../../contracts/qr-code";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { encodeQR, qrPath } from "../../lib/qr";
import styles from "./QRCode.module.css";

export type { QRCodeLevel };

/** Props for the QRCode component. */
export interface QRCodeProps extends QRCodeCoreProps, Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Class of the outer figure. */
  className?: string;
}

/** Width of the icon plate as a share of the symbol (modules only). Level H recovers 30%; the plate covers about 5%. */
const ICON_SHARE = 0.22;

/**
 * QRCode: Pix, ticket or login on a phone. Dark modules on a light plate in every theme
 * (inverted codes fail in many readers), SVG with `role="img"` and a quiet zone of `margin` modules.
 */
export const QRCode = forwardRef<HTMLElement, QRCodeProps>(function QRCode(
  { value, label, size = 192, level = "M", margin = 4, icon, caption, className, style, ...rest },
  ref,
) {
  const m = useComponentMessages("qrCode", enMessages.qrCode);
  const effective: QRCodeLevel = icon ? "H" : level;
  const quiet = Math.max(0, Math.round(margin));
  const matrix = useMemo(() => {
    try {
      return encodeQR(value, effective);
    } catch {
      return null;
    }
  }, [value, effective]);

  if (!matrix) {
    return (
      <figure ref={ref} className={cn(styles.root, className)} style={style} {...rest}>
        <p role="alert" className={styles.error} style={{ width: size }}>{m.tooLong}</p>
      </figure>
    );
  }
  const box = matrix.size + quiet * 2;
  const plate = Math.ceil(matrix.size * ICON_SHARE);
  return (
    <figure ref={ref} className={cn(styles.root, className)} style={style} data-version={matrix.version} data-level={matrix.level} {...rest}>
      <div className={styles.frame} style={{ width: size }}>
        <svg
          role="img"
          aria-label={label}
          className={styles.code}
          width={size}
          height={size}
          viewBox={`0 0 ${box} ${box}`}
          shapeRendering="crispEdges"
        >
          <rect className={styles.light} width={box} height={box} />
          <path className={styles.dark} d={qrPath(matrix, quiet)} />
        </svg>
        {icon && (
          <span className={styles.icon} aria-hidden="true" style={{ width: `${(plate / box) * 100}%`, height: `${(plate / box) * 100}%` }}>
            {icon}
          </span>
        )}
      </div>
      {caption && <figcaption className={styles.caption} style={{ maxWidth: size }}>{caption}</figcaption>}
    </figure>
  );
});
