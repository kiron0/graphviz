"use client";

import { Code2, Download } from "lucide-react";
import { useCallback } from "react";

import { Button } from "@/components/ui/button";
import { useGraphStore } from "@/lib/graph-store";

function computeBounds(
  nodes: { x: number; y: number }[],
  padding: number,
) {
  if (nodes.length === 0) return { minX: 0, minY: 0, w: 600, h: 500 };
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const n of nodes) {
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.x > maxX) maxX = n.x;
    if (n.y > maxY) maxY = n.y;
  }
  minX -= padding;
  minY -= padding;
  maxX += padding;
  maxY += padding;
  return { minX, minY, w: maxX - minX, h: maxY - minY };
}

export function GraphActions() {
  const { nodes, edges, direction, config } = useGraphStore();

  const handleDownloadPNG = useCallback(() => {
    if (nodes.length === 0) return;

    const pad = config.nodeRadius + 20;
    const { minX, minY, w, h } = computeBounds(nodes, pad);

    const dpr = window.devicePixelRatio || 1;
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = w * dpr;
    tempCanvas.height = h * dpr;
    const ctx = tempCanvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    // Translate so that minX,minY maps to 0,0
    ctx.translate(-minX, -minY);

    // Draw edges
    edges.forEach((edge) => {
      const src = nodes.find((n) => n.id === edge.source);
      const tgt = nodes.find((n) => n.id === edge.target);
      if (!src || !tgt) return;

      ctx.beginPath();
      ctx.strokeStyle = config.edgeColor;
      ctx.lineWidth = 1.5;
      ctx.moveTo(src.x, src.y);
      ctx.lineTo(tgt.x, tgt.y);
      ctx.stroke();

      if (direction === "directed") {
        const angle = Math.atan2(tgt.y - src.y, tgt.x - src.x);
        const dx = tgt.x - src.x;
        const dy = tgt.y - src.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const r = config.nodeRadius;
        const ratio = (dist - r) / dist;
        const ax = src.x + dx * ratio;
        const ay = src.y + dy * ratio;
        const arrowLen = 12;

        ctx.beginPath();
        ctx.fillStyle = config.edgeColor;
        ctx.moveTo(ax, ay);
        ctx.lineTo(
          ax - arrowLen * Math.cos(angle - Math.PI / 7),
          ay - arrowLen * Math.sin(angle - Math.PI / 7),
        );
        ctx.lineTo(
          ax - arrowLen * Math.cos(angle + Math.PI / 7),
          ay - arrowLen * Math.sin(angle + Math.PI / 7),
        );
        ctx.closePath();
        ctx.fill();
      }
    });

    // Draw nodes
    nodes.forEach((node) => {
      ctx.beginPath();
      ctx.arc(node.x, node.y, config.nodeRadius, 0, Math.PI * 2);
      ctx.fillStyle = config.nodeBackground;
      ctx.fill();
      ctx.strokeStyle = config.nodeColor;
      ctx.lineWidth = node.fixed ? 3 : 2;
      ctx.stroke();

      ctx.fillStyle = config.nodeColor;
      ctx.font = `${Math.max(12, config.nodeRadius * 0.6)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node.label, node.x, node.y);
    });

    const link = document.createElement("a");
    link.download = "graph.png";
    link.href = tempCanvas.toDataURL("image/png");
    link.click();
  }, [nodes, edges, direction, config]);

  const handleGenerateMarkup = useCallback(() => {
    if (nodes.length === 0) return;

    const pad = config.nodeRadius + 20;
    const { minX, minY, w, h } = computeBounds(nodes, pad);

    const svgParts: string[] = [];
    svgParts.push(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${minX} ${minY} ${w} ${h}">`,
    );
    svgParts.push(
      `<rect x="${minX}" y="${minY}" width="${w}" height="${h}" fill="#ffffff"/>`,
    );

    edges.forEach((edge) => {
      const src = nodes.find((n) => n.id === edge.source);
      const tgt = nodes.find((n) => n.id === edge.target);
      if (!src || !tgt) return;

      if (direction === "directed") {
        const angle = Math.atan2(tgt.y - src.y, tgt.x - src.x);
        const dx = tgt.x - src.x;
        const dy = tgt.y - src.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const r = config.nodeRadius;
        const ratio = (dist - r) / dist;
        const ax = src.x + dx * ratio;
        const ay = src.y + dy * ratio;
        const arrowLen = 12;

        svgParts.push(
          `<line x1="${src.x}" y1="${src.y}" x2="${tgt.x}" y2="${tgt.y}" stroke="${config.edgeColor}" stroke-width="1.5"/>`,
        );
        svgParts.push(
          `<polygon points="${ax},${ay} ${ax - arrowLen * Math.cos(angle - Math.PI / 7)},${ay - arrowLen * Math.sin(angle - Math.PI / 7)} ${ax - arrowLen * Math.cos(angle + Math.PI / 7)},${ay - arrowLen * Math.sin(angle + Math.PI / 7)}" fill="${config.edgeColor}"/>`,
        );
      } else {
        svgParts.push(
          `<line x1="${src.x}" y1="${src.y}" x2="${tgt.x}" y2="${tgt.y}" stroke="${config.edgeColor}" stroke-width="1.5"/>`,
        );
      }
    });

    nodes.forEach((node) => {
      svgParts.push(
        `<circle cx="${node.x}" cy="${node.y}" r="${config.nodeRadius}" fill="${config.nodeBackground}" stroke="${config.nodeColor}" stroke-width="2"/>`,
      );
      svgParts.push(
        `<text x="${node.x}" y="${node.y}" text-anchor="middle" dominant-baseline="central" fill="${config.nodeColor}" font-size="${Math.max(12, config.nodeRadius * 0.6)}" font-family="sans-serif">${node.label}</text>`,
      );
    });

    svgParts.push("</svg>");
    const svgContent = svgParts.join("\n");

    const blob = new Blob([svgContent], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = "graph.svg";
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [nodes, edges, direction, config]);

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button
        variant="outline"
        size="sm"
        className="min-h-[44px] flex-1 gap-2 md:min-h-0"
        onClick={handleDownloadPNG}
      >
        <Download className="h-4 w-4" />
        PNG
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="min-h-[44px] flex-1 gap-2 md:min-h-0"
        onClick={handleGenerateMarkup}
      >
        <Code2 className="h-4 w-4" />
        SVG
      </Button>
    </div>
  );
}
