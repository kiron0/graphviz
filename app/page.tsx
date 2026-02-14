"use client";

import {
          Code2,
          Download,
          Settings,
          SlidersHorizontal,
} from "lucide-react";
import { useEffect, useState } from "react";

import { GraphActions } from "@/components/graph-actions";
import { GraphCanvas } from "@/components/graph-canvas";
import { GraphRightPanel } from "@/components/graph-right-panel";
import { GraphTextEditor } from "@/components/graph-text-editor";
import { GraphToolbar } from "@/components/graph-toolbar";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Button } from "@/components/ui/button";
import {
          Sheet,
          SheetContent,
          SheetDescription,
          SheetHeader,
          SheetTitle,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { graphStore, useGraphStore } from "@/lib/graph-store";
import { cn } from "@/lib/utils";

export default function GraphEditorPage() {
  const isMobile = useIsMobile();
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);

  useEffect(() => {
    const state = graphStore.getState();
    if (state.nodes.length === 0) {
      const nodes = [
        { id: "0", label: "0", x: 250, y: 180, vx: 0, vy: 0, fixed: false },
        { id: "1", label: "1", x: 320, y: 250, vx: 0, vy: 0, fixed: false },
        { id: "2", label: "2", x: 240, y: 340, vx: 0, vy: 0, fixed: false },
        { id: "3", label: "3", x: 420, y: 360, vx: 0, vy: 0, fixed: false },
        { id: "4", label: "4", x: 400, y: 200, vx: 0, vy: 0, fixed: false },
        { id: "5", label: "5", x: 330, y: 420, vx: 0, vy: 0, fixed: false },
      ];
      const edges = [
        { source: "0", target: "2" },
        { source: "0", target: "4" },
        { source: "0", target: "5" },
        { source: "1", target: "4" },
        { source: "1", target: "5" },
        { source: "2", target: "3" },
        { source: "2", target: "4" },
        { source: "4", target: "5" },
      ];
      graphStore.setState({ nodes, edges });
    }
  }, []);

  // Don't render until we know the device type — prevents layout flash
  if (isMobile === undefined) return null;

  if (isMobile) {
    return (
      <MobileLayout
        leftOpen={leftOpen}
        setLeftOpen={setLeftOpen}
        rightOpen={rightOpen}
        setRightOpen={setRightOpen}
        actionsOpen={actionsOpen}
        setActionsOpen={setActionsOpen}
      />
    );
  }

  // Desktop layout (md and up)
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <GraphToolbar />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Panel - Text Editor */}
        <div className="w-52 shrink-0 overflow-auto border-r border-border p-3 md:w-64 lg:w-[280px]">
          <GraphTextEditor />
        </div>

        {/* Center Panel - Canvas */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="m-2 min-h-0 flex-1 overflow-hidden rounded-lg border border-border">
            <GraphCanvas />
          </div>
        </div>

        {/* Right Panel - Info / Config */}
        <div className="flex w-52 shrink-0 flex-col overflow-hidden border-l border-border p-3 md:w-64 lg:w-[280px]">
          <div className="min-h-0 flex-1 overflow-auto">
            <GraphRightPanel />
          </div>
          <div className="shrink-0 pt-3">
            <GraphActions />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────── */
/*  Mobile Layout                                                         */
/* ─────────────────────────────────────────────────────────────────────── */

function MobileLayout({
  leftOpen,
  setLeftOpen,
  rightOpen,
  setRightOpen,
  actionsOpen,
  setActionsOpen,
}: {
  leftOpen: boolean;
  setLeftOpen: (v: boolean) => void;
  rightOpen: boolean;
  setRightOpen: (v: boolean) => void;
  actionsOpen: boolean;
  setActionsOpen: (v: boolean) => void;
}) {
  const { direction, indexMode, mode, actions } = useGraphStore();
  const [optionsOpen, setOptionsOpen] = useState(false);

  return (
    <div className="bg-background flex h-dvh flex-col">

      {/* ── Middle: Canvas ── */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div className="h-full w-full">
          <GraphCanvas />
        </div>

        {/* Floating bottom action bar */}
        <div className="border-border bg-background/90 absolute bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-xl border p-1.5 shadow-lg backdrop-blur-sm">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={() => setOptionsOpen(true)}
            aria-label="Graph options"
          >
            <Settings className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={() => setLeftOpen(true)}
            aria-label="Open text editor"
          >
            <Code2 className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={() => setRightOpen(true)}
            aria-label="Open config"
          >
            <SlidersHorizontal className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={() => setActionsOpen(true)}
            aria-label="Export actions"
          >
            <Download className="h-5 w-5" />
          </Button>
          <ThemeSwitcher />
        </div>
      </div>

      {/* ── Options Sheet (Direction & Index) ── */}
      <Sheet open={optionsOpen} onOpenChange={setOptionsOpen}>
        <SheetContent side="bottom" className="h-auto">
          <SheetHeader>
            <SheetTitle>Graph Options</SheetTitle>
            <SheetDescription>Direction and index settings</SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-4 pb-4">
            {/* Direction */}
            <div className="space-y-2">
              <div className="text-sm font-medium">Direction</div>
              <div className="border-border flex overflow-hidden rounded-lg border">
                <button
                  onClick={() => actions.setState({ direction: "undirected" })}
                  className={cn(
                    "flex-1 py-2.5 text-sm font-medium transition-colors",
                    direction === "undirected"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  Undirected
                </button>
                <button
                  onClick={() => actions.setState({ direction: "directed" })}
                  className={cn(
                    "border-border flex-1 border-l py-2.5 text-sm font-medium transition-colors",
                    direction === "directed"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  Directed
                </button>
              </div>
            </div>

            {/* Index Mode */}
            <div className="space-y-2">
              <div className="text-sm font-medium">Index Mode</div>
              <div className="border-border flex overflow-hidden rounded-lg border">
                {(
                  [
                    { value: "0-index" as const, label: "0-index" },
                    { value: "1-index" as const, label: "1-index" },
                    { value: "custom" as const, label: "Custom" },
                  ] as const
                ).map(({ value, label }, i) => (
                  <button
                    key={value}
                    onClick={() => {
                      actions.setState({ indexMode: value });
                      actions.updateLabelsForIndexMode();
                    }}
                    className={cn(
                      "flex-1 py-2.5 text-sm font-medium transition-colors",
                      i > 0 && "border-border border-l",
                      indexMode === value
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* ── Text Editor Sheet ── */}
      <Sheet open={leftOpen} onOpenChange={setLeftOpen}>
        <SheetContent side="bottom" className="h-[60dvh] overflow-auto">
          <SheetHeader>
            <SheetTitle>Text Editor</SheetTitle>
            <SheetDescription>Edit graph structure as text</SheetDescription>
          </SheetHeader>
          <div className="mt-4 h-full">
            <GraphTextEditor />
          </div>
        </SheetContent>
      </Sheet>

      {/* ── Config Sheet (with mode tabs) ── */}
      <Sheet open={rightOpen} onOpenChange={setRightOpen}>
        <SheetContent side="bottom" className="h-[70dvh] overflow-auto">
          <SheetHeader>
            <SheetTitle>Mode & Config</SheetTitle>
            <SheetDescription>
              Switch modes and adjust settings
            </SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-4">
            {/* Mode tabs */}
            <div className="space-y-2">
              <div className="text-sm font-medium">Mode</div>
              <div className="border-border flex overflow-hidden rounded-lg border">
                {(
                  [
                    { value: "force" as const, label: "Force" },
                    { value: "draw" as const, label: "Draw" },
                    { value: "edit" as const, label: "Edit" },
                    { value: "delete" as const, label: "Delete" },
                    { value: "config" as const, label: "Config" },
                  ] as const
                ).map(({ value, label }, i) => (
                  <button
                    key={value}
                    onClick={() => actions.setState({ mode: value })}
                    className={cn(
                      "flex-1 py-2.5 text-sm font-medium transition-colors",
                      i > 0 && "border-border border-l",
                      mode === value
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <GraphRightPanel />
          </div>
        </SheetContent>
      </Sheet>

      {/* ── Export Sheet ── */}
      <Sheet open={actionsOpen} onOpenChange={setActionsOpen}>
        <SheetContent side="bottom" className="h-auto">
          <SheetHeader>
            <SheetTitle>Export</SheetTitle>
            <SheetDescription>
              Download or generate graph output
            </SheetDescription>
          </SheetHeader>
          <div className="mt-4 pb-4">
            <GraphActions />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
