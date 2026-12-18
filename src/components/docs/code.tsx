import { CodeBlock } from "@liteds/react/code-block";
import { isValidElement, type ReactNode } from "react";
import { en as copy } from "@/content/en";
import { highlight, isCodeLanguage } from "@/lib/highlight";

const LANGUAGES = copy.docs.code.languages;

/** Fence names that only change the header: ```react-native is colored as tsx, ```angular as ts. */
const ALIAS: Record<string, string> = { "react-native": "tsx", angular: "ts" };

/**
 * Fenced code in MDX (```tsx …```) as the Lite Code Block; the language names its header ("Terminal", "React") and,
 * for the languages in `CODE_LANGUAGES`, colors the code at build time.
 */
export async function DocCode({ children }: { children?: ReactNode }) {
  const code = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children.props : null;
  const text = typeof code?.children === "string" ? code.children.replace(/\n$/, "") : "";
  const language = code?.className?.replace("language-", "");
  return <Code code={text} language={language} className="mt-5" />;
}

/** The same Code Block outside MDX (Packages, icon pages, Home). */
export async function Code({ code, language, title, className }: { code: string; language?: string; title?: string; className?: string }) {
  const name = title ?? (language && language in LANGUAGES ? LANGUAGES[language as keyof typeof LANGUAGES] : undefined);
  const colorAs = language && language in ALIAS ? ALIAS[language] : language;
  const colored = isCodeLanguage(colorAs) ? await highlight(code, colorAs) : undefined;
  return (
    <CodeBlock code={code} title={name} copyLabel={copy.docs.code.copy} copiedLabel={copy.docs.code.copied} className={className}>
      {colored}
    </CodeBlock>
  );
}
