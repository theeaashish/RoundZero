"use client";

import type { UseFormReturn } from "react-hook-form";
import { useWatch } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { type CreateInterviewInput, INTERVIEW_FORMATS } from "./config";

interface FormatPickerProps {
  form: UseFormReturn<CreateInterviewInput>;
}

export function FormatPicker({ form }: FormatPickerProps) {
  const selectedType = useWatch({
    control: form.control,
    name: "type",
  });

  return (
    <section aria-labelledby="format-label" className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2
          id="format-label"
          className="text-[13px] font-medium text-foreground"
        >
          Format
        </h2>
      </div>

      <FormField
        control={form.control}
        name="type"
        render={({ field }) => (
          <FormItem className="space-y-0">
            <FormControl>
              {/* Concentric segmented well: outer 14px - 4px padding = inner 10px */}
              <fieldset className="m-0 grid min-w-0 grid-cols-1 gap-1 rounded-[14px] border-0 bg-[#f4f4f2] p-1 sm:grid-cols-3 dark:bg-[#141414]">
                <legend className="sr-only">Interview format</legend>
                {INTERVIEW_FORMATS.map((format) => {
                  const Icon = format.icon;
                  const checked = field.value === format.value;
                  const inputId = `format-${format.value}`;

                  return (
                    <label
                      key={format.value}
                      htmlFor={inputId}
                      className={cn(
                        "group relative flex cursor-pointer flex-col gap-3 rounded-[10px] border border-transparent p-3.5 text-start transition-colors duration-150 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
                        checked
                          ? "bg-white shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_1px_2px_-1px_oklch(0_0_0/0.06),0_2px_4px_0_oklch(0_0_0/0.03)] dark:bg-[#222222] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.11)]"
                          : "hover:bg-black/[0.03] dark:hover:bg-white/[0.04]",
                      )}
                    >
                      <input
                        id={inputId}
                        type="radio"
                        name={field.name}
                        value={format.value}
                        checked={checked}
                        onChange={() => field.onChange(format.value)}
                        className="sr-only"
                      />

                      <span className="flex items-center justify-between gap-2">
                        <Icon
                          className={cn(
                            "size-4 shrink-0 transition-colors",
                            checked
                              ? "text-[#155dfc] dark:text-[#60a5fa]"
                              : "text-muted-foreground group-hover:text-foreground",
                          )}
                          strokeWidth={1.75}
                        />
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 shrink-0 rounded-full transition-colors",
                            checked
                              ? "bg-[#155dfc] dark:bg-[#60a5fa]"
                              : "bg-transparent",
                          )}
                        />
                      </span>

                      <span className="space-y-0.5">
                        <span
                          className={cn(
                            "block text-[13.5px] font-medium tracking-[-0.01em] transition-colors",
                            checked
                              ? "text-foreground"
                              : "text-foreground/80 group-hover:text-foreground",
                          )}
                        >
                          {format.title}
                        </span>
                        <span className="block text-[12px] leading-[1.38] text-muted-foreground">
                          {format.summary}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {selectedType === "TECHNICAL" && (
        <FormField
          control={form.control}
          name="includeDSA"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between gap-4 rounded-[12px] bg-[#fafaf9] px-4 py-3 dark:bg-[#141414]">
              <label
                htmlFor="include-dsa-toggle"
                className="min-w-0 cursor-pointer"
              >
                <span className="block text-[13px] font-medium text-foreground">
                  Include coding &amp; DSA exercises
                </span>
                <span className="block text-[12px] text-muted-foreground">
                  Add algorithmic problems to the technical session.
                </span>
              </label>
              <FormControl>
                <Switch
                  id="include-dsa-toggle"
                  checked={Boolean(field.value)}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />
      )}
    </section>
  );
}
