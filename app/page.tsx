"use client";

import { Code2, Download, Settings } from "lucide-react";
import { useEffect, useState } from "react";

import { GraphActions } from "@/components/graph-actions";
import { GraphCanvas } from "@/components/graph-canvas";
import { GraphRightPanel } from "@/components/graph-right-panel";
import { GraphTextEditor } from "@/components/graph-text-editor";
import { GraphToolbar } from "@/components/graph-toolbar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { graphStore } from "@/lib/graph-store";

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

  if (isMobile) {
    return (
      <div className="bg-background flex h-dvh flex-col">
        <GraphToolbar />

        {/* Canvas takes full remaining space */}
        <div className="relative flex-1 overflow-hidden">
          <div className="h-full w-full">
            <GraphCanvas />
          </div>

          {/* Floating bottom action bar */}
          <div className="border-border bg-background/90 absolute bottom-3 left-1/2 z-40 flex -translate-x-1/2 gap-2 rounded-xl border p-2 shadow-lg backdrop-blur-sm">
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              onClick={() => setLeftOpen(true)}
              aria-label="Open text editor"
            >
              <Code2 className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              onClick={() => setRightOpen(true)}
              aria-label="Open panel"
            >
              <Settings className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              onClick={() => setActionsOpen(true)}
              aria-label="Export actions"
            >
              <Download className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Left Sheet - Text Editor */}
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

        {/* Right Sheet - Info / Config */}
        <Sheet open={rightOpen} onOpenChange={setRightOpen}>
          <SheetContent side="bottom" className="h-[60dvh] overflow-auto">
            <SheetHeader>
              <SheetTitle>Mode Info & Config</SheetTitle>
              <SheetDescription>
                View mode details and adjust settings
              </SheetDescription>
            </SheetHeader>
            <div className="mt-4">
              <GraphRightPanel />
            </div>
          </SheetContent>
        </Sheet>

        {/* Actions Sheet */}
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
        <div className="flex w-52 shrink-0 flex-col gap-3 overflow-hidden border-l border-border p-3 md:w-64 lg:w-[280px]">
          <div className="min-h-0 flex-1 overflow-auto">
            <GraphRightPanel />
          </div>
          <GraphActions />
        </div>
      </div>
    </div>
  );
}
