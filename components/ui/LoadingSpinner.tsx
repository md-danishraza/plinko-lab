// components/ui/LoadingSpinner.tsx
export function LoadingSpinner() {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <div className="absolute inset-0 w-12 h-12 rounded-full border-4 border-transparent border-r-primary/40 animate-pulse" />
        </div>
      </div>
    );
  }