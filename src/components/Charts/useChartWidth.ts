"use client";
import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';
/** Keep SVG text at its actual CSS size instead of shrinking all labels on mobile. */
export function useChartWidth(ref: RefObject<SVGSVGElement | null>) {
 const [width,setWidth] = useState(520);
 // A largura real é lida antes da primeira pintura. Esperar o ResizeObserver deixava um quadro com
 // os 520 px de partida: o mapa enquadrado nessa largura e os marcadores do DeliveryTracker fora do lugar.
 useLayoutEffect(() => { const element = ref.current; if (!element) return; const first = element.getBoundingClientRect().width; if (first > 0) setWidth(Math.max(220,Math.round(first))); const observer = new ResizeObserver(entries => { const value = entries[0]?.contentRect.width; if (value > 0) setWidth(Math.max(220,Math.round(value))); }); observer.observe(element); return () => observer.disconnect(); },[ref]);
 return width;
}
