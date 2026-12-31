import { Button } from "@/components/ui/button";
import { PhotoStack } from "@/components/PhotoStack";
import { RecentLink } from "@/components/history/RecentLink";
import { MAX_FILES } from "@/lib/constants/limits";
import { cn } from "@/lib/utils";
import { TrustRow } from "./TrustRow";

interface EmptyCanvasProps {
  isDragActive: boolean;
  onBrowse: () => void;
}

export function EmptyCanvas({ isDragActive, onBrowse }: EmptyCanvasProps) {
  return (
    <div className="flex flex-1 p-3">
      <div
        onClick={onBrowse}
        className={cn(
          "group/drop relative flex min-h-[400px] flex-1 cursor-pointer flex-col items-center rounded-xl bg-tint px-3 text-center max-lg:min-h-[calc(100svh-13.25rem)]",
        )}
      >
        {isDragActive && (
          <svg
            className="pointer-events-none absolute inset-3 size-[calc(100%-24px)] overflow-visible"
            aria-hidden="true"
          >
            <rect
              width="100%"
              height="100%"
              rx="8"
              fill="none"
              strokeWidth="1.5"
              strokeDasharray="8 6"
              className="marching stroke-data"
            />
          </svg>
        )}
        <div className="flex flex-1 flex-col items-center justify-center py-6 short:py-3">
          <PhotoStack gathered={isDragActive} />
          <p className="mt-8 text-2xl font-medium tracking-tight sm:text-[28px]">
            {isDragActive ? (
              "Let go to add them"
            ) : (
              <>
                <span className="sm:hidden">Add your images</span>
                <span className="hidden sm:inline">Drop your images here</span>
              </>
            )}
          </p>
          <p id="file-limits" className="mt-2 text-muted">
            JPG, PNG, WebP or AVIF. Up to {MAX_FILES} images, 20 MB each.
          </p>
          <Button
            size="lg"
            className="mt-6"
            aria-describedby="file-limits"
            onClick={(event) => {
              event.stopPropagation();
              onBrowse();
            }}
          >
            Choose images
          </Button>
          <p className="mt-4 hidden text-muted sm:block">or paste one from your clipboard</p>
          <RecentLink />
        </div>
        <TrustRow />
      </div>
    </div>
  );
}
