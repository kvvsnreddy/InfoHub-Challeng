import { useState } from 'react';
import { Cloud, DollarSign, Sparkles } from 'lucide-react';
import WeatherModule from '@/components/WeatherModule';
import CurrencyConverter from '@/components/CurrencyConverter';
import QuoteGenerator from '@/components/QuoteGenerator';

type TabType = 'weather' | 'currency' | 'quote';

const Index = () => {
  const [activeTab, setActiveTab] = useState<TabType>('weather');

  const tabs = [
    { id: 'weather' as TabType, label: 'Weather', icon: Cloud },
    { id: 'currency' as TabType, label: 'Currency', icon: DollarSign },
    { id: 'quote' as TabType, label: 'Quotes', icon: Sparkles },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-primary text-primary-foreground py-8 shadow-lg">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-2">
            InfoHub
          </h1>
          <p className="text-center text-primary-foreground/90 text-lg">
            Your all-in-one dashboard for weather, currency, and inspiration
          </p>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="container mx-auto px-4 mt-8">
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-6 py-3 rounded-lg font-semibold
                  transition-smooth
                  ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-md scale-105'
                      : 'bg-card text-card-foreground hover:bg-secondary shadow-sm'
                  }
                `}
              >
                <Icon className="h-5 w-5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="max-w-4xl mx-auto pb-12">
          <div className="animate-in fade-in duration-500">
            {activeTab === 'weather' && <WeatherModule />}
            {activeTab === 'currency' && <CurrencyConverter />}
            {activeTab === 'quote' && <QuoteGenerator />}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-auto py-6">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>Built with React, TypeScript, and Lovable Cloud</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
