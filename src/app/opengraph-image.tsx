import { ImageResponse } from "next/og";

import { getMinOrder } from "@/shared/api/minOrder";
import { formatMinOrder } from "@/shared/config/pricing";
import { siteConfig } from "@/shared/config/site";

export const dynamic = "force-dynamic";
export const alt = `${siteConfig.name} – мастер на час в Минске`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const minOrder = formatMinOrder(await getMinOrder());
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#17222A",
        color: "#F8FAFC",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontSize: 28,
          fontWeight: 700,
          color: "#FEE600",
        }}
      >
        {siteConfig.name}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 18,
          maxWidth: 900,
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05 }}>
          Мастер на дом в Минске
        </div>
        <div
          style={{
            fontSize: 28,
            color: "rgba(248,250,252,0.78)",
            lineHeight: 1.35,
          }}
        >
          Бытовой ремонт · электрика · мебель · выезд на дом
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 22,
          color: "rgba(248,250,252,0.55)",
        }}
      >
        {`Минск от ${minOrder} руб.`}
        <br />
        {`· Минский р-н — индивидуально`}
      </div>
    </div>,
    { ...size },
  );
}
