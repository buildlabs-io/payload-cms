import { Highlight, themes } from "prism-react-renderer";

import type { CodeBlock as CodeBlockProps } from "@/payload-types";

export default function CodeBlock({ code, language }: CodeBlockProps) {
  if (!code) return null;

  return (
    // Code is always shown on navy, with the dark theme's colors.
    <div dir="ltr" data-theme="dark" className="not-prose">
      <Highlight code={code} language={language} theme={themes.vsDark}>
        {({ getLineProps, getTokenProps, tokens }) => (
          <pre className="overflow-x-auto rounded-2xl border border-border bg-band p-5 text-sm leading-relaxed">
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                <span className="me-4 inline-block min-w-[2ch] text-end text-muted-foreground tabular-nums select-none">
                  {i + 1}
                </span>
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
