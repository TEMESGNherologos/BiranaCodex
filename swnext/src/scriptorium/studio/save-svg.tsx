import type { RefObject } from "react";

export function SaveSvgButton({ host, name }: { host: RefObject<HTMLElement | null>; name: string }) {
  return (
    <button
      type="button"
      className="min-h-11 text-sm text-oxblood"
      onClick={() => {
        const svg = host.current?.querySelector("svg");
        if (!svg) return;
        const clone = svg.cloneNode(true) as SVGSVGElement;
        if (!clone.getAttribute("xmlns")) clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        const blob = new Blob([clone.outerHTML], { type: "image/svg+xml" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = name;
        link.click();
        URL.revokeObjectURL(url);
      }}
    >
      Save SVG
    </button>
  );
}
