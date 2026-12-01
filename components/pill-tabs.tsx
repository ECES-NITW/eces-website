"use client";

import type { CSSProperties } from "react";
import PillNav, { type PillNavProps } from "@/components/PillNav";

// Same look as the Explore filter (app/explore/tag-nav.tsx), reusable for other tab bars.
type Props = Pick<PillNavProps, "items" | "activeHref" | "defaultActiveIndex" | "onItemClick" | "ariaLabel">;

export function PillTabs({ items, activeHref, defaultActiveIndex, onItemClick, ariaLabel }: Props) {
  return (
    <PillNav
      logo="/ece-logo.png"
      logoAlt="ECES"
      logoHref="/"
      items={items}
      activeHref={activeHref}
      defaultActiveIndex={defaultActiveIndex}
      onItemClick={onItemClick}
      ariaLabel={ariaLabel}
      itemStyle="pill"
      hoverEffect="fill"
      indicator="dot"
      layout="split"
      surface="none"
      size="md"
      bounce={0.3}
      stretch={0.5}
      collapse="auto"
      intro
      theme="dark"
      highlightColor="#4ba4ff"
      highlightTextColor="#030812"
      barColor="transparent"
      textColor="#eef8ff"
      style={
        {
          "--pn-tile": "transparent",
          "--pn-tile-rim": "inset 0 0 0 1px rgba(132, 194, 248, 0.38)",
          "--pn-edge": "rgba(132, 194, 248, 0.3)",
          "--pn-rim": "rgba(144, 226, 255, 0.14)",
          "--pn-panel-surface": "rgba(7, 20, 41, 0.96)",
        } as CSSProperties
      }
    />
  );
}