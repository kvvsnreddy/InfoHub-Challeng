import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowRightLeft, DollarSign, Euro, IndianRupee } from 'lucide-react';
import { toast } from 'sonner';

interface CurrencyData {
  amount: number;
  from: string;
  conversions: {
    usd: number;
    eur: number;
  };
  rates: {
    usd: number;
    eur: number;
  };
  timestamp: string;
}

const CurrencyConverter = () => {
  const [amount, setAmount] = useState('100');
  const [result, setResult] = useState<CurrencyData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const convertCurrency = async () => {
    try {
      setIsLoading(true);
      setError('');

      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        throw new Error('Please enter a valid positive number');
      }

      const { data, error: functionError } = await supabase.functions.invoke('currency', {
        method: 'GET',
      });

      if (functionError) throw functionError;
      if (data.error) throw new Error(data.error);

      setResult(data);
      toast.success('Currency converted successfully');
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to convert currency';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Currency conversion error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    convertCurrency();
  };

  return (
    <Card className="w-full shadow-card hover:shadow-card-hover transition-smooth">
      <CardHeader className="gradient-primary text-primary-foreground">
        <CardTitle className="text-2xl flex items-center gap-2">
          <ArrowRightLeft className="h-6 w-6" />
          Currency Converter
        </CardTitle>
        <CardDescription className="text-primary-foreground/90">
          Convert Indian Rupees (INR) to USD and EUR
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="flex flex-col gap-2">
            <label htmlFor="amount" className="text-sm font-medium text-foreground">
              Amount in INR
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="amount"
                  type="number"
                  placeholder="100"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-10"
                  step="0.01"
                  min="0"
                />
              </div>
              <Button type="submit" disabled={isLoading} className="min-w-[100px]">
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Convert'
                )}
              </Button>
            </div>
          </div>
        </form>

        {error && (
          <div className="bg-destructive/10 border border-destructive text-destructive rounded-lg p-4 text-center mb-6">
            {error}
          </div>
        )}

        {result && !error && (
          <div className="space-y-4">
            <div className="text-center text-sm text-muted-foreground mb-4">
              Conversion rates as of {new Date(result.timestamp).toLocaleString()}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 rounded-lg p-6 border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-green-500/20 p-2 rounded-full">
                    <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <span className="font-semibold text-green-900 dark:text-green-100">
                    US Dollar (USD)
                  </span>
                </div>
                <div className="text-3xl font-bold text-green-700 dark:text-green-300">
                  ${result.conversions.usd.toFixed(2)}
                </div>
                <div className="text-sm text-green-600 dark:text-green-400 mt-1">
                  Rate: 1 INR = ${result.rates.usd}
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-blue-500/20 p-2 rounded-full">
                    <Euro className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="font-semibold text-blue-900 dark:text-blue-100">
                    Euro (EUR)
                  </span>
                </div>
                <div className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                  €{result.conversions.eur.toFixed(2)}
                </div>
                <div className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                  Rate: 1 INR = €{result.rates.eur}
                </div>
              </div>
            </div>

            <div className="bg-muted rounded-lg p-4 text-center">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">₹{result.amount.toFixed(2)}</span> Indian Rupees equals{' '}
                <span className="font-semibold text-foreground">${result.conversions.usd.toFixed(2)} USD</span> or{' '}
                <span className="font-semibold text-foreground">€{result.conversions.eur.toFixed(2)} EUR</span>
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CurrencyConverter;
