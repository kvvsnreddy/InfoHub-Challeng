import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Currency converter API called');
    
    // Get amount from query params or default to 100
    const url = new URL(req.url);
    const amountStr = url.searchParams.get('amount') || '100';
    const amount = parseFloat(amountStr);
    
    if (isNaN(amount) || amount <= 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid amount. Please provide a positive number.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    console.log(`Converting ${amount} INR to USD and EUR`);

    // Fetch exchange rates from a free API
    const apiUrl = 'https://api.exchangerate-api.com/v4/latest/INR';
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`Exchange rate API returned status ${response.status}`);
    }

    const data = await response.json();
    
    // Calculate conversions
    const usdRate = data.rates.USD;
    const eurRate = data.rates.EUR;
    
    const result = {
      amount,
      from: 'INR',
      conversions: {
        usd: parseFloat((amount * usdRate).toFixed(2)),
        eur: parseFloat((amount * eurRate).toFixed(2)),
      },
      rates: {
        usd: parseFloat(usdRate.toFixed(4)),
        eur: parseFloat(eurRate.toFixed(4)),
      },
      timestamp: new Date().toISOString(),
    };

    console.log('Currency conversion successful:', result);

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in currency function:', error);
    return new Response(
      JSON.stringify({ error: 'Could not fetch exchange rates. Please try again later.' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
