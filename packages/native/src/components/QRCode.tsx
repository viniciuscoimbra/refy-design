import { useMemo } from "react";
import { Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import type { QRCodeCoreProps, QRCodeLevel } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText } from "../primitives";
import { encodeQR, qrPath } from "../pure/qr";

export type { QRCodeLevel };
export { encodeQR, qrPath } from "../pure/qr";
export interface QRCodeProps extends QRCodeCoreProps, Omit<ViewProps, "children"> {}

const ICON_SHARE = 0.22;

/**
 * QR Code com o mesmo codificador da web (cópia em src/pure/qr.ts). Módulos escuros sobre placa
 * clara em qualquer tema; o leitor de tela ouve `label` como imagem.
 */
export function QRCode({ value, label, size = 192, level = "M", margin = 4, icon, caption, style, ...rest }: QRCodeProps) {
  const t = useRefy();
  const effective: QRCodeLevel = icon ? "H" : level;
  const quiet = Math.max(0, Math.round(margin));
  const matrix = useMemo(() => {
    try {
      return encodeQR(value, effective);
    } catch {
      return null;
    }
  }, [value, effective]);
  const dark = t.pick<string>("--qr-foreground", "--legacy-black");
  const light = t.pick<string>("--qr-background", "--legacy-white");
  if (!matrix) {
    return (
      <View {...rest} style={[{ width: size, padding: 12, borderWidth: 1, borderStyle: "dashed", borderColor: t.pick<string>("--line"), borderRadius: t.pick<number>("--radius-default") }, style]}>
        <Text accessibilityRole="alert" style={baseText(t, { size: t.pick<number>("--text-sm"), color: "--critical" })}>Este conteúdo é longo demais para um QR Code.</Text>
      </View>
    );
  }
  const box = matrix.size + quiet * 2;
  const plate = (Math.ceil(matrix.size * ICON_SHARE) / box) * size;
  return (
    <View {...rest} style={[{ alignItems: "center", gap: 8, alignSelf: "flex-start" }, style]}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        style={{ width: size, height: size, borderRadius: t.pick<number>("--qr-radius", "--radius-sm"), overflow: "hidden", backgroundColor: light, alignItems: "center", justifyContent: "center" }}
      >
        <Svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} style={{ position: "absolute", top: 0, left: 0 }}>
          <Rect width={box} height={box} fill={light} />
          <Path d={qrPath(matrix, quiet)} fill={dark} />
        </Svg>
        {icon ? (
          <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: plate, height: plate, padding: plate * 0.06, borderRadius: t.pick<number>("--radius-sm"), backgroundColor: light, alignItems: "center", justifyContent: "center" }}>
            {icon}
          </View>
        ) : null}
      </View>
      {caption ? (
        typeof caption === "string" ? <Text style={{ ...baseText(t, { size: t.pick<number>("--text-sm"), color: "--ink-2", leading: "--leading-snug" }), textAlign: "center", maxWidth: size }}>{caption}</Text> : caption
      ) : null}
    </View>
  );
}
