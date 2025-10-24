import { useState } from "react";
import { FileUpload } from "@/components/FileUpload";
import { LoadingState } from "@/components/LoadingState";
import { QuoteResults } from "@/components/QuoteResults";
import { Button } from "@/components/ui/button";
import { FileText, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

interface ApiResponse {
  message: string;
  data: {
    quotes: Array<any>;
  };
}

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<ApiResponse | null>(null);

  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    setResults(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("https://quote-extractor.onrender.com/api/extract-web-quotes", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
      }

      const data: ApiResponse = await response.json();
      setResults(data);
      toast.success("Quotes extracted successfully");
    } catch (error) {
      console.error("Error extracting quotes:", error);
      toast.error("Failed to extract quotes. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResults(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Vamoos Quote Extractor</h1>
              <p className="text-sm text-muted-foreground">
                AI-powered document analysis and pricing extraction
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        {!results && !isLoading && (
          <div className="space-y-8">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold">Upload Your Document</h2>
              <p className="text-muted-foreground">
                Upload a PDF, Excel, or Word document to automatically extract quotes,
                pricing, and payment information
              </p>
            </div>
            <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
          </div>
        )}

        {isLoading && <LoadingState />}

        {results && !isLoading && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-2 w-2 bg-success rounded-full animate-pulse" />
                  <p className="text-sm text-muted-foreground">Analysis Complete</p>
                </div>
                <h2 className="text-2xl font-bold">
                  {results.data.quotes.length} Quote{results.data.quotes.length > 1 ? "s" : ""}{" "}
                  Found
                </h2>
              </div>
              <Button onClick={handleReset} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Upload New Document
              </Button>
            </div>
            <QuoteResults quotes={results.data.quotes} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="container mx-auto px-4 py-6">
          <p className="text-sm text-muted-foreground text-center">
            Powered by Vamoos AI document analysis
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
