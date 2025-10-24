import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Calendar, DollarSign, Users, CreditCard, Download, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface Quote {
  quote_id: string;
  quote_date: string;
  total_net_rate_per_person: number;
  total_net_rate_per_group: number;
  currency: string;
  payment_details: {
    deposit_to_confirm: number;
    balance_due: {
      amount: number;
      due_date: string;
    };
  };
  line_items: Array<{
    date_or_range: string;
    service_type: string;
    description: string;
    net_price_per_unit: number;
    price_unit_description: string;
    notes: string;
  }>;
}

interface QuoteResultsProps {
  quotes: Quote[];
}

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  if (dateString === "UNKNOWN") return "TBD";
  
  // Check if it's a date range (contains " - ")
  if (dateString.includes(" - ")) {
    const [startDate, endDate] = dateString.split(" - ");
    const formattedStart = new Date(startDate.trim()).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    const formattedEnd = new Date(endDate.trim()).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    return `${formattedStart} - ${formattedEnd}`;
  }
  
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getServiceTypeBadge = (type: string) => {
  const variants: Record<string, string> = {
    transport: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    accommodation: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    excursion: "bg-green-500/10 text-green-500 border-green-500/20",
    meal: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    other: "bg-muted text-muted-foreground border-border",
  };

  return (
    <Badge className={variants[type] || variants.other} variant="outline">
      {type}
    </Badge>
  );
};

export const QuoteResults = ({ quotes }: QuoteResultsProps) => {
  const [activeTab, setActiveTab] = useState(quotes[0]?.quote_id || "");
  const { toast } = useToast();

  const handleDownloadJSON = () => {
    const dataStr = JSON.stringify({ quotes }, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `quotes-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download started",
      description: "Your JSON file is being downloaded.",
    });
  };

  const handleCopyJSON = async () => {
    try {
      const dataStr = JSON.stringify({ quotes }, null, 2);
      await navigator.clipboard.writeText(dataStr);
      
      toast({
        title: "Copied to clipboard",
        description: "JSON data has been copied to your clipboard.",
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div className="flex justify-end gap-2 mb-6">
        <Button onClick={handleCopyJSON} variant="outline" className="gap-2">
          <Copy className="h-4 w-4" />
          Copy JSON
        </Button>
        <Button onClick={handleDownloadJSON} className="gap-2">
          <Download className="h-4 w-4" />
          Download JSON
        </Button>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-md mx-auto mb-8" style={{ gridTemplateColumns: `repeat(${quotes.length}, 1fr)` }}>
          {quotes.map((quote) => (
            <TabsTrigger key={quote.quote_id} value={quote.quote_id}>
              {quote.quote_id}
            </TabsTrigger>
          ))}
        </TabsList>

        {quotes.map((quote) => (
          <TabsContent key={quote.quote_id} value={quote.quote_id} className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Quote Date</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatDate(quote.quote_date)}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Per Person</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(quote.total_net_rate_per_person, quote.currency)}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Group</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(quote.total_net_rate_per_group, quote.currency)}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Deposit Required</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(quote.payment_details.deposit_to_confirm, quote.currency)}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment Details */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Deposit to Confirm</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(quote.payment_details.deposit_to_confirm, quote.currency)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Balance Due</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(quote.payment_details.balance_due.amount, quote.currency)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Due by {formatDate(quote.payment_details.balance_due.due_date)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Line Items Table */}
            <Card>
              <CardHeader>
                <CardTitle>Line Items ({quote.line_items.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="max-w-md">Description</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead>Unit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {quote.line_items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="whitespace-nowrap">
                            {formatDate(item.date_or_range)}
                          </TableCell>
                          <TableCell>{getServiceTypeBadge(item.service_type)}</TableCell>
                          <TableCell className="max-w-md">
                            <div>
                              <p className="font-medium">{item.description}</p>
                              {item.notes && (
                                <p className="text-sm text-muted-foreground mt-1">{item.notes}</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(item.net_price_per_unit, quote.currency)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {item.price_unit_description}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};
