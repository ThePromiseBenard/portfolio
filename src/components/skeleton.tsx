type Width = `${number}%` | `${number}px` | `${number}em`;

export function Bar({ width }: { width: Width }) {
  return <span data-bar aria-hidden="true" style={{ width }} />;
}

// Lines after `wide` appear only on phones, where the same text wraps further.
export function Lines({ widths, wide = widths.length }: { widths: Width[]; wide?: number }) {
  return widths.map((width, index) => (
    <span key={index} data-line={index < wide ? "" : "phone"}>
      <Bar width={width} />
    </span>
  ));
}

export function LoadingStatus({ children }: { children: string }) {
  return (
    <span role="status" data-loading>
      {children}
    </span>
  );
}
