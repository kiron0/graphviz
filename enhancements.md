# Graph Editor Enhancements

## Must Have

1. Keyboard shortcuts
   - `Ctrl/Cmd+Z` undo, `Shift+Ctrl/Cmd+Z` redo, `Delete` remove selection, mode hotkeys.
2. Pan, zoom, and fit-to-screen
   - Wheel/pinch zoom, drag-to-pan, and one-click "Fit Graph" for large graphs.
3. Selection and multi-select
   - Box selection + group move/fix/delete.
4. Autosave and session restore
   - Persist graph + config in local storage and restore on reopen.
5. Better destructive-action safety
   - Confirm before clear/reset and before deleting selected groups.
6. Input validation feedback
   - Show parse errors in text editor (invalid node IDs, malformed lines) with line hints.

## Should Have

1. Search and focus
   - Search by node label and jump/highlight results.
2. Snap + align tools
   - Snap-to-grid, align left/center/right, distribute spacing.
3. Edge metadata
   - Edge weight and edge label support in UI + export.
4. Additional layout presets
   - Circular, layered/hierarchical, and grid layouts.
5. JSON import/export
   - Structured format for integration with other tools.
6. Accessibility upgrades
   - Full keyboard navigation, ARIA labels, visible focus states.

## Nice to Have

1. Minimap
   - Small overview panel with viewport indicator.
2. Performance mode for large graphs
   - Spatial indexing + render optimizations for 500+ nodes.
3. Shareable links
   - Encode graph state in URL or share token.
4. Action timeline
   - Human-readable history list (e.g., "Moved 3 nodes", "Changed color").

## Recommended Build Order

1. Keyboard shortcuts
2. Pan/zoom + fit-to-screen
3. Multi-select + group actions
4. Autosave + restore
5. Validation feedback in text editor
6. Search + focus
