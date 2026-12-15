"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { editorialStyle, normalizeTextRanges, textRuns, textStyle, type TextRange } from "@/lib/editorial-format";
import { cn } from "@/lib/utils";

type SelectionPosition = { start: number; end: number; x: number; y: number };
type EditorialTextEditorProps = {
  name: string;
  label: string;
  defaultValue?: string | null;
  ranges?: TextRange[];
  className?: string;
  rows?: number;
  required?: boolean;
  maxLength?: number;
};

function paint(editor: HTMLElement, value: string, ranges: TextRange[]) {
  editor.replaceChildren(...textRuns(value, ranges).map(({ text, style }) => {
    if (!style) return document.createTextNode(text);
    const span = document.createElement("span");
    span.dataset.format = String(style);
    Object.assign(span.style, editorialStyle(style));
    span.textContent = text;
    return span;
  }));
}

function snapshot(editor: HTMLElement | DocumentFragment) {
  let text = "";
  const ranges: TextRange[] = [];
  function walk(node: Node, style = 0) {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.textContent ?? "";
      if (style && value.length) ranges.push([text.length, text.length + value.length, style]);
      text += value;
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    if (node.tagName === "BR") {
      if (node !== editor.lastChild) text += "\n";
      return;
    }
    if (node !== editor && node.tagName === "DIV" && text && !text.endsWith("\n")) text += "\n";
    node.childNodes.forEach((child) => walk(child, Number(node.dataset.format) || style));
  }
  editor.childNodes.forEach((child) => walk(child));
  return { text, ranges: normalizeTextRanges(ranges, text.length) };
}

export function EditorialTextEditor({ name, label, defaultValue, ranges, className, rows, required, maxLength }: EditorialTextEditorProps) {
  const id = useId();
  const editor = useRef<HTMLDivElement>(null);
  const textInput = useRef<HTMLInputElement>(null);
  const formatInput = useRef<HTMLInputElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const saved = useRef<SelectionPosition | null>(null);
  const [selection, setSelection] = useState<SelectionPosition | null>(null);

  useEffect(() => {
    const element = editor.current;
    const input = textInput.current;
    const format = formatInput.current;
    if (!element || !input || !format) return;
    const value = defaultValue ?? "";
    const initial = ranges ?? [];
    const reset = () => {
      paint(element, value, initial);
      input.value = value;
      format.value = JSON.stringify(initial);
      saved.current = null;
      setSelection(null);
    };
    reset();
    const form = element.closest("form");
    const afterReset = () => queueMicrotask(reset);
    form?.addEventListener("reset", afterReset);
    return () => form?.removeEventListener("reset", afterReset);
  }, [defaultValue, ranges]);

  useEffect(() => {
    if (!selection) return;
    function dismiss(event?: Event) {
      if (event?.target instanceof Node &&
          (toolbar.current?.contains(event.target) || editor.current?.contains(event.target))) return;
      saved.current = null;
      setSelection(null);
    }
    function dismissOnScroll() { dismiss(); }
    document.addEventListener("pointerdown", dismiss);
    window.addEventListener("resize", dismissOnScroll);
    window.addEventListener("scroll", dismissOnScroll, true);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("resize", dismissOnScroll);
      window.removeEventListener("scroll", dismissOnScroll, true);
    };
  }, [selection]);

  function sync() {
    if (!editor.current || !textInput.current || !formatInput.current) return;
    const { text, ranges } = snapshot(editor.current);
    textInput.current.value = text;
    formatInput.current.value = JSON.stringify(ranges);
  }

  function captureSelection() {
    const element = editor.current;
    const current = window.getSelection();
    if (!element || !current || current.isCollapsed || !current.rangeCount ||
      !element.contains(current.anchorNode) || !element.contains(current.focusNode)) {
      saved.current = null;
      setSelection(null);
      return;
    }
    const range = current.getRangeAt(0);
    const prefix = document.createRange();
    prefix.selectNodeContents(element);
    prefix.setEnd(range.startContainer, range.startOffset);
    const start = snapshot(prefix.cloneContents()).text.length;
    const length = range.toString().length;
    if (!length) return;
    const bounds = range.getBoundingClientRect();
    const x = Math.max(8, Math.min(bounds.right - 300, window.innerWidth - 320));
    const y = bounds.top > 58 ? bounds.top - 48 : bounds.bottom + 8;
    const next = { start, end: start + length, x, y };
    saved.current = next;
    setSelection(next);
  }

  function changeStyle(transform: (mask: number) => number, showColor = false) {
    const element = editor.current;
    const selected = saved.current;
    if (!element || !selected || element.closest("fieldset:disabled")) return;
    const { text, ranges } = snapshot(element);
    const { start, end } = selected;
    const updated: TextRange[] = [];
    for (const run of textRuns(text, ranges)) {
      const from = Math.max(run.start, start);
      const to = Math.min(run.end, end);
      if (from >= to) {
        if (run.style) updated.push([run.start, run.end, run.style]);
        continue;
      }
      if (run.style && run.start < from) updated.push([run.start, from, run.style]);
      const mask = transform(run.style);
      if (mask) updated.push([from, to, mask]);
      if (run.style && to < run.end) updated.push([to, run.end, run.style]);
    }
    paint(element, text, normalizeTextRanges(updated, text.length));
    sync();
    element.focus({ preventScroll: true });
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let offset = 0;
    for (let node = walker.nextNode(), foundStart = false; node; node = walker.nextNode()) {
      const next = offset + (node.textContent?.length ?? 0);
      if (!foundStart && start <= next) {
        range.setStart(node, start - offset);
        foundStart = true;
      }
      if (end <= next) {
        range.setEnd(node, end - offset);
        // Native selection colors can hide the new ink. The toolbar retains the range.
        if (showColor) range.collapse(false);
        const current = window.getSelection();
        current?.removeAllRanges();
        current?.addRange(range);
        break;
      }
      offset = next;
    }
  }

  function toggle(bit: number) {
    const selected = saved.current;
    if (!selected || !editor.current) return;
    const { text, ranges } = snapshot(editor.current);
    const active = textRuns(text, ranges).filter((run) => run.start < selected.end && run.end > selected.start);
    const remove = active.length > 0 && active.every(({ style }) => (style & bit) !== 0);
    changeStyle((mask) => remove ? mask & ~bit : mask | bit);
  }

  function insertText(value: string) {
    const current = window.getSelection();
    if (!editor.current || !current || !current.rangeCount || !editor.current.contains(current.anchorNode)) return;
    const selected = current.toString().length;
    const remaining = maxLength === undefined ? value.length : Math.max(0, maxLength - snapshot(editor.current).text.length + selected);
    const text = (rows ? value : value.replace(/\r?\n/g, " ")).slice(0, remaining);
    if (!text) return;
    const range = current.getRangeAt(0);
    range.deleteContents();
    const node = document.createTextNode(text);
    range.insertNode(node);
    range.setStartAfter(node);
    range.collapse(true);
    current.removeAllRanges();
    current.addRange(range);
    sync();
    setSelection(null);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (rows) insertText("\n");
    }
    if (event.key === "Escape") setSelection(null);
  }

  return (
    <div className="space-y-2">
      <div id={id}>{label}</div>
      <div ref={editor} role="textbox" aria-labelledby={id} aria-multiline={Boolean(rows)} aria-required={required}
        contentEditable="plaintext-only" suppressContentEditableWarning
        className={cn("min-h-10 whitespace-pre-wrap break-words", className)}
        style={rows ? { minHeight: `${rows * 1.45 + 1}em` } : undefined}
        onInput={() => { sync(); setSelection(null); }}
        onMouseUp={captureSelection}
        onKeyUp={captureSelection}
        onKeyDown={onKeyDown}
        onPaste={(event) => { event.preventDefault(); insertText(event.clipboardData.getData("text/plain")); }}
        onDrop={(event) => event.preventDefault()}
      />
      <input ref={textInput} type="hidden" name={name} defaultValue={defaultValue ?? ""} />
      <input ref={formatInput} type="hidden" name={`format:${name}`} defaultValue={JSON.stringify(ranges ?? [])} />
      {selection && createPortal(
        <div ref={toolbar} role="toolbar" aria-label="文字格式"
          className="fixed z-[100] flex max-w-[calc(100vw-16px)] flex-wrap items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] p-1.5 text-sm text-[var(--text)] shadow-lg"
          style={{ top: selection.y, left: selection.x }}>
          {([["正文色", textStyle.defaultColor], ["金色", textStyle.gold]] as const).map(([label, color]) => (
            <button key={color} type="button" className="rounded px-2 py-1 hover:bg-[var(--bg-soft)]" style={editorialStyle(color)}
              onMouseDown={(event) => event.preventDefault()} onClick={() => changeStyle((mask) => (mask & ~textStyle.colorMask) | color, true)}>{label}</button>
          ))}
          {([["加粗", "B", textStyle.bold], ["斜体", "I", textStyle.italic], ["下划线", "U", textStyle.underline]] as const).map(([label, icon, bit]) => (
            <button key={bit} type="button" title={label} aria-label={label} style={editorialStyle(bit)}
              className="rounded px-2 py-1 hover:bg-[var(--bg-soft)]" onMouseDown={(event) => event.preventDefault()}
              onClick={() => toggle(bit)}>{icon}</button>
          ))}
          <select aria-label="字号" value="" className="rounded border border-[var(--border)] bg-[var(--card)] px-1 py-1"
            onChange={(event) => changeStyle((mask) => (mask & ~textStyle.sizeMask) | (Number(event.target.value) << 5))}>
            <option value="" disabled>字号</option>
            <option value="0">默认</option>
            <option value="1">小</option>
            <option value="2">标准</option>
            <option value="3">大</option>
            <option value="4">特大</option>
          </select>
        </div>,
        document.body,
      )}
    </div>
  );
}
