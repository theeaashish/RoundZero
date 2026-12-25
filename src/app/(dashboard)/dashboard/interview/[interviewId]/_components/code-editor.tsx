"use client";

import Editor, { type OnMount } from "@monaco-editor/react";
import {
  Check,
  Copy,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  Terminal,
} from "lucide-react";
import { useTheme } from "next-themes";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
];

const DEFAULT_CODE: Record<string, string> = {
  javascript: `// Write your solution here
function solution(input) {
  // Your code here
  
  return result;
}

// Example usage:
// console.log(solution([1, 2, 3]));
`,
  typescript: `// Write your solution here
function solution(input: number[]): number {
  // Your code here
  
  return 0;
}

// Example usage:
// console.log(solution([1, 2, 3]));
`,
  python: `# Write your solution here
def solution(input):
    # Your code here
    
    return result

# Example usage:
# print(solution([1, 2, 3]))
`,
  java: `// Write your solution here
class Solution {
    public int solution(int[] input) {
        // Your code here
        
        return 0;
    }
}
`,
  cpp: `// Write your solution here
#include <vector>
using namespace std;

class Solution {
public:
    int solution(vector<int>& input) {
        // Your code here
        
        return 0;
    }
};
`,
  go: `// Write your solution here
package main

func solution(input []int) int {
    // Your code here
    
    return 0
}
`,
  rust: `// Write your solution here
fn solution(input: Vec<i32>) -> i32 {
    // Your code here
    
    0
}
`,
};

const MAX_CODE_CHARS = 50_000;

interface CodeEditorProps {
  className?: string;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onSubmit?: (code: string, language: string) => Promise<void>;
  disabled?: boolean;
}

export const CodeEditor = memo(function CodeEditor({
  className,
  isExpanded = false,
  onToggleExpand,
  onSubmit,
  disabled = false,
}: CodeEditorProps) {
  const { resolvedTheme } = useTheme();
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(DEFAULT_CODE.javascript);
  const [copied, setCopied] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitShortcutLabel, setSubmitShortcutLabel] = useState("Ctrl+↵");
  const draftsByLanguageRef = useRef<Record<string, string>>({
    javascript: DEFAULT_CODE.javascript,
  });
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleRunRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    if (
      typeof navigator !== "undefined" &&
      /Mac|iPod|iPhone|iPad/i.test(navigator.platform || navigator.userAgent)
    ) {
      setSubmitShortcutLabel("⌘↵");
    }
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const monacoTheme = resolvedTheme === "light" ? "light" : "vs-dark";

  const handleLanguageChange = (newLang: string) => {
    draftsByLanguageRef.current[language] = code;
    setLanguage(newLang);
    setCode(
      draftsByLanguageRef.current[newLang] ?? DEFAULT_CODE[newLang] ?? "",
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy code.");
    }
  };

  const handleReset = () => {
    const template = DEFAULT_CODE[language] || "";
    draftsByLanguageRef.current[language] = template;
    setCode(template);
    setOutput(null);
  };

  const handleRun = useCallback(async () => {
    if (disabled || isSubmitting) return;

    if (code.length > MAX_CODE_CHARS) {
      setOutput(
        `Submission is too long (${code.length.toLocaleString()} / ${MAX_CODE_CHARS.toLocaleString()} chars). Trim your code and try again.`,
      );
      return;
    }

    if (onSubmit) {
      setIsSubmitting(true);
      try {
        setOutput("Submitting code for review...");
        await onSubmit(code, language);
        setOutput("Submitted. The interviewer is reviewing your solution.");
      } catch (error) {
        setOutput(
          error instanceof Error
            ? error.message
            : "Submission failed. Please try again.",
        );
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setOutput("Running code...");
    }
  }, [code, language, onSubmit, disabled, isSubmitting]);

  handleRunRef.current = handleRun;

  const handleEditorMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      void handleRunRef.current();
    });
  };

  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden bg-background text-foreground",
        className,
      )}
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/70 bg-muted/30 px-3">
        <Select value={language} onValueChange={handleLanguageChange}>
          <SelectTrigger className="h-7.5 w-32 rounded-[7px] border-border/80 bg-background text-[12.5px] font-medium text-foreground">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-[10px]">
            {LANGUAGES.map((lang) => (
              <SelectItem
                key={lang.value}
                value={lang.value}
                className="text-[12.5px]"
              >
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                onClick={handleReset}
                aria-label="Reset code"
              >
                <RotateCcw className="size-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="text-xs">Reset code</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                onClick={handleCopy}
                aria-label="Copy code"
              >
                {copied ? (
                  <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent className="text-xs">
              {copied ? "Copied" : "Copy code"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="hidden size-7 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:inline-flex"
                onClick={onToggleExpand}
                aria-label={isExpanded ? "Collapse editor" : "Expand editor"}
              >
                {isExpanded ? (
                  <Minimize2 className="size-3.5" />
                ) : (
                  <Maximize2 className="size-3.5" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent className="text-xs">
              {isExpanded ? "Collapse editor" : "Expand editor"}
            </TooltipContent>
          </Tooltip>

          <button
            type="button"
            className="btn-tactile-primary button-press-motion ms-1.5 inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium disabled:cursor-not-allowed"
            onClick={handleRun}
            disabled={isSubmitting || disabled}
          >
            <Send className="size-3" />
            <span>{isSubmitting ? "Sending..." : "Submit"}</span>
            <kbd className="hidden rounded bg-white/15 px-1 font-mono text-[10px] sm:inline-block">
              {submitShortcutLabel}
            </kbd>
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={(value) => {
            const next = value || "";
            draftsByLanguageRef.current[language] = next;
            setCode(next);
          }}
          onMount={handleEditorMount}
          theme={monacoTheme}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: "on",
            padding: { top: 14, bottom: 14 },
            fontFamily: "JetBrains Mono, Fira Code, monospace",
            fontLigatures: true,
            cursorBlinking: "smooth",
            smoothScrolling: true,
            renderLineHighlight: "line",
            bracketPairColorization: { enabled: true },
          }}
        />
      </div>

      {output ? (
        <div className="shrink-0 border-t border-border/70 bg-muted/35">
          <div className="flex items-center gap-1.5 border-b border-border/60 px-3 py-1.5 text-[12px] font-medium text-muted-foreground">
            <Terminal className="size-3.5" />
            <span>Console</span>
          </div>
          <pre className="cmdk-scroll max-h-20 overflow-auto px-3 py-2 font-mono text-[12px] text-foreground/90">
            {output}
          </pre>
        </div>
      ) : null}
    </div>
  );
});
