import { Fragment } from "react";
import { editorialStyle, textRuns, type TextRange } from "@/lib/editorial-format";

export function FormattedText({ text, ranges }: { text: string; ranges?: TextRange[] }) {
  if (!ranges?.length) return text;
  return textRuns(text, ranges).map(({ start, text, style }) =>
    style ? <span key={start} data-element="editorial" style={editorialStyle(style)}>{text}</span>
      : <Fragment key={start}>{text}</Fragment>,
  );
}
