import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface Quote {
  text: string;
  author: string;
}

const QuoteGenerator = () => {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const fetchQuote = async () => {
    try {
      setIsLoading(true);
      setError('');

      const { data, error: functionError } = await supabase.functions.invoke('quote', {
        method: 'GET',
      });

      if (functionError) throw functionError;
      if (data.error) throw new Error(data.error);

      setQuote(data);
      toast.success('New quote loaded');
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch quote';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Quote fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuote();
  }, []);

  return (
    <Card className="w-full shadow-card hover:shadow-card-hover transition-smooth">
      <CardHeader className="gradient-primary text-primary-foreground">
        <CardTitle className="text-2xl flex items-center gap-2">
          <Sparkles className="h-6 w-6" />
          Motivational Quotes
        </CardTitle>
        <CardDescription className="text-primary-foreground/90">
          Get inspired with wisdom from great minds
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        {isLoading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {error && !isLoading && (
          <div className="bg-destructive/10 border border-destructive text-destructive rounded-lg p-4 text-center">
            {error}
          </div>
        )}

        {quote && !isLoading && !error && (
          <div className="space-y-6">
            <div className="relative">
              <div className="absolute -top-4 -left-2 text-6xl text-primary/20 font-serif">
                "
              </div>
              <blockquote className="text-xl md:text-2xl font-medium text-foreground leading-relaxed pt-4 px-4">
                {quote.text}
              </blockquote>
              <div className="absolute -bottom-4 -right-2 text-6xl text-primary/20 font-serif rotate-180">
                "
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div className="flex items-center gap-2">
                <div className="h-1 w-12 bg-gradient-primary rounded-full"></div>
                <cite className="not-italic text-lg font-semibold text-muted-foreground">
                  {quote.author}
                </cite>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-center">
          <Button
            onClick={fetchQuote}
            disabled={isLoading}
            size="lg"
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Get New Quote
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default QuoteGenerator;
