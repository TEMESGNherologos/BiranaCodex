import type { ECharts, EChartsOption } from "echarts";

export const CHART_FONT = "Outfit, sans-serif";

const TOKEN = Symbol("echarts-mount");

/** Draw an ECharts picture. A later mount on the same node wins, so a strict-mode remount does not erase it. */
export async function mountEcharts(el: HTMLElement, option: EChartsOption, bind?: (chart: ECharts) => void) {
  const echarts = await import("echarts");
  const token = Symbol();
  (el as HTMLElement & { [TOKEN]?: symbol })[TOKEN] = token;
  echarts.getInstanceByDom(el)?.dispose();
  const chart = echarts.init(el, undefined, { renderer: "canvas" });
  chart.setOption({
    backgroundColor: "transparent",
    textStyle: { fontFamily: CHART_FONT, color: "#1e1a16" },
    ...option,
  });
  bind?.(chart);
  const observer = new ResizeObserver(() => {
    if (!chart.isDisposed()) chart.resize();
  });
  observer.observe(el);
  return () => {
    observer.disconnect();
    const node = el as HTMLElement & { [TOKEN]?: symbol };
    if (node[TOKEN] !== token) return;
    if (!chart.isDisposed()) chart.dispose();
  };
}
