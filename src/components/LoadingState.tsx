import { Loader2 } from "lucide-react";

export const LoadingState = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-4">
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
        <Loader2 className="h-12 w-12 text-primary animate-spin relative" />
      </div>
      <div className="text-center space-y-2">
        <p className="text-lg font-medium">Analyzing document...</p>
        <p className="text-sm text-muted-foreground">
          Extracting quotes and pricing information
        </p>
      </div>
    </div>
  );
};
