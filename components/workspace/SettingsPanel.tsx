"use client";

import { Link2, Unlink2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { Hint } from "@/components/ui/hint";
import { Segmented } from "@/components/ui/segmented";
import { Slider } from "@/components/ui/slider";
import { MAX_DIMENSION } from "@/lib/constants/limits";
import { applyPreset, findPreset, PRESETS } from "@/lib/constants/presets";
import { cn } from "@/lib/utils";
import type { CompressionMode, CompressionOptions, ImageFormat, SizeUnit } from "@/types/image";

const FORMATS: { value: ImageFormat; label: string; hint: string }[] = [
  { value: "webp", label: "WebP", hint: "Small files. Opens in every current browser." },
  { value: "jpeg", label: "JPEG", hint: "Opens anywhere. Transparent areas turn white." },
  { value: "png", label: "PNG", hint: "For logos and screenshots. Photos get heavy." },
  { value: "avif", label: "AVIF", hint: "Often the smallest. Some older apps can't open it." },
];

const MODES: { value: CompressionMode; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "quality", label: "Quality" },
  { value: "target", label: "Max file size" },
];

const UNITS: { value: SizeUnit; label: string }[] = [
  { value: "KB", label: "KB" },
  { value: "MB", label: "MB" },
];

const MIN_QUALITY = 10;

function qualityWord(format: ImageFormat, quality: number) {
  if (format === "png" && quality >= 90) return "Lossless";
  if (quality >= 90) return "Near original";
  if (quality >= 75) return "High";
  if (quality >= 50) return "Medium";
  return "Low";
}

function modeHint({ mode, format }: CompressionOptions) {
  if (mode === "auto") {
    return "Tingy tests each image and picks its quality. It takes a little longer, and WebP files can come out larger than at quality 82.";
  }
  if (mode === "target") return "Tingy finds the best quality that fits under your limit.";
  return format === "png"
    ? "Lower quality makes smaller files. For PNG, 90 or more keeps every colour."
    : "Lower quality makes smaller files. 80 looks right for most photos.";
}

interface SettingsPanelProps {
  options: CompressionOptions;
  /** What Auto picked for the image on screen. The slider starts there. */
  autoQuality?: number;
  onChange: (options: CompressionOptions) => void;
}

export function SettingsPanel({ options, autoQuality, onChange }: SettingsPanelProps) {
  const preset = findPreset(options);
  const set = (change: Partial<CompressionOptions>) => onChange({ ...options, ...change });
  const setMode = (mode: CompressionMode) =>
    set(options.mode === "auto" && mode === "quality" && autoQuality ? { mode, quality: Math.max(MIN_QUALITY, autoQuality) } : { mode });

  return (
    <div className="flex flex-col gap-5 p-4 lg:min-h-0 lg:overflow-y-auto short:gap-3 short:p-3">
      <Group title="Made for" hint={preset ? `${preset.name}: ${preset.hint}.` : "You are using your own settings."}>
        <div className="flex gap-1">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p === preset}
              onClick={() => onChange(applyPreset(options, p))}
              className={cn(
                "h-8 flex-auto rounded-control px-2 text-sm font-medium transition duration-150 active:scale-95",
                p === preset ? "bg-ink text-surface" : "bg-well text-ink hover:bg-line",
              )}
            >
              {p.name}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Format" hint={FORMATS.find((f) => f.value === options.format)!.hint}>
        <Segmented label="Format" value={options.format} options={FORMATS} onChange={(format) => set({ format })} />
      </Group>

      <Group title="Compress by" hint={modeHint(options)}>
        <Segmented label="Compress by" value={options.mode} options={MODES} onChange={setMode} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={options.mode}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="flex h-13 flex-col justify-center pt-1.5"
          >
            {options.mode === "auto" ? (
              <p className="text-sm text-muted">Keeps the smallest file that still looks the same.</p>
            ) : options.mode === "quality" ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">{qualityWord(options.format, options.quality)}</span>
                  <span className="font-medium tabular-nums">{options.quality}</span>
                </div>
                <Slider label="Quality" value={options.quality} min={MIN_QUALITY} max={100} onChange={(quality) => set({ quality })} />
              </>
            ) : (
              <div className="flex items-center gap-2">
                <NumberField
                  label="Maximum file size"
                  hideLabel
                  placeholder="500"
                  value={options.targetSize}
                  min={options.targetSizeUnit === "KB" ? 1 : 0.01}
                  max={options.targetSizeUnit === "KB" ? 20480 : 20}
                  decimals
                  onChange={(targetSize) => set({ targetSize })}
                />
                <Segmented
                  label="Unit"
                  value={options.targetSizeUnit}
                  options={UNITS}
                  onChange={(targetSizeUnit) =>
                    set({
                      targetSizeUnit,
                      targetSize:
                        options.targetSize &&
                        (targetSizeUnit === "MB"
                          ? Math.max(0.01, Math.round((options.targetSize / 1024) * 100) / 100)
                          : Math.min(20480, Math.round(options.targetSize * 1024))),
                    })
                  }
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </Group>

      <Group
        title="Resize"
        hint={
          options.maintainAspectRatio
            ? "Leave empty to keep the size. Images fit inside these limits and are never enlarged."
            : "Stretches the image to these exact pixels. Never enlarged."
        }
      >
        <div className="flex items-end gap-2">
          <NumberField
            label="Width"
            placeholder="Auto"
            suffix="px"
            value={options.width}
            min={1}
            max={MAX_DIMENSION}
            onChange={(width) => set({ width })}
          />
          <button
            type="button"
            aria-pressed={options.maintainAspectRatio}
            aria-label="Keep proportions"
            title="Keep proportions"
            onClick={() => set({ maintainAspectRatio: !options.maintainAspectRatio })}
            className={cn(
              "grid h-10 w-9 shrink-0 place-items-center rounded-control transition duration-150 active:scale-90",
              options.maintainAspectRatio ? "text-ink hover:bg-well" : "bg-well text-muted",
            )}
          >
            {options.maintainAspectRatio ? <Link2 className="size-4" /> : <Unlink2 className="size-4" />}
          </button>
          <NumberField
            label="Height"
            placeholder="Auto"
            suffix="px"
            value={options.height}
            min={1}
            max={MAX_DIMENSION}
            onChange={(height) => set({ height })}
          />
        </div>
      </Group>
    </div>
  );
}

function Group({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5 short:mb-1">
        <h3 className="text-sm font-medium">{title}</h3>
        <Hint about={title.toLowerCase()}>{hint}</Hint>
      </div>
      {children}
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  hideLabel?: boolean;
  placeholder: string;
  suffix?: string;
  value: number | undefined;
  min: number;
  max: number;
  decimals?: boolean;
  onChange: (value: number | undefined) => void;
}

function NumberField({ label, hideLabel, placeholder, suffix, value, min, max, decimals, onChange }: NumberFieldProps) {
  const id = useId();
  // What is being typed, so a half-finished number like "0." is left alone.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="min-w-0 flex-1">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-1 block text-xs text-muted"}>
        {label}
      </label>
      <div className="flex h-10 items-center rounded-control bg-well px-3 outline-data focus-within:outline-2">
        <input
          id={id}
          type="text"
          inputMode={decimals ? "decimal" : "numeric"}
          autoComplete="off"
          placeholder={placeholder}
          value={draft ?? value ?? ""}
          onBlur={() => setDraft(null)}
          onChange={(event) => {
            const text = event.target.value.replace(",", ".").replace(decimals ? /[^\d.]/g : /\D/g, "");
            setDraft(text);
            const next = parseFloat(text);
            if (Number.isNaN(next) || next <= 0) return onChange(undefined);
            onChange(Math.min(max, decimals ? next : Math.max(min, Math.round(next))));
          }}
          className="w-full min-w-0 bg-transparent text-base tabular-nums outline-none placeholder:text-muted sm:text-sm"
        />
        {suffix && <span className="text-sm text-muted">{suffix}</span>}
      </div>
    </div>
  );
}
