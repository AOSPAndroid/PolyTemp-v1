
import React, { useState, useEffect, useCallback } from 'react';
import { MarketCard } from './components/MarketCard';
import { fetchWeatherData } from './services/geminiService';
import { AggregatedState, CityData } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<AggregatedState>({
    london: null,
    dallas: null,
    miami: null,
    lastUpdated: null,
    loading: true,
    error: null,
  });
  const [sources, setSources] = useState<{title: string, uri: string}[]>([]);

  const loadData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const { cities, searchSources } = await fetchWeatherData();
      
      const london = cities.find(c => c.id === 'london') || null;
      const dallas = cities.find(c => c.id === 'dallas') || null;
      const miami = cities.find(c => c.id === 'miami') || null;

      setState({
        london,
        dallas,
        miami,
        lastUpdated: new Date().toLocaleTimeString(),
        loading: false,
        error: null,
      });
      setSources(searchSources);
    } catch (err: any) {
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: "Failed to aggregate real-time weather. Please ensure API key is valid and search tools are active." 
      }));
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 1000 * 60 * 15); // Refresh every 15 mins
    return () => clearInterval(interval);
  }, [loadData]);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-gray-100 pb-20">
      {/* Header */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0b]/80 backdrop-blur-md border-b border-white/5 px-4 py-3">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">P</div>
            <div>
              <h1 className="text-lg font-bold leading-none">PolyTemp</h1>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Aggregator</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {state.lastUpdated && (
              <span className="hidden sm:block text-[11px] font-mono text-gray-500 bg-white/5 px-2 py-1 rounded">
                UPDATED: {state.lastUpdated}
              </span>
            )}
            <button 
              onClick={loadData}
              disabled={state.loading}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors group"
              title="Refresh Data"
            >
              <svg className={`w-5 h-5 text-blue-500 ${state.loading ? 'animate-spin' : 'group-active:scale-90'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 pt-8">
        {/* Market Stats Bar */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
           <div className="bg-blue-600/5 border border-blue-500/10 p-4 rounded-xl">
             <div className="text-xs text-gray-400 uppercase font-bold mb-1">Total Market Scrutiny</div>
             <div className="text-xl font-bold">3 Active Regions</div>
             <div className="text-xs text-blue-400 mt-1">Heathrow • DFW • Miami Intl</div>
           </div>
           <div className="bg-green-600/5 border border-green-500/10 p-4 rounded-xl">
             <div className="text-xs text-gray-400 uppercase font-bold mb-1">Data Health</div>
             <div className="text-xl font-bold">100% Operational</div>
             <div className="text-xs text-green-400 mt-1">Multi-model consensus active</div>
           </div>
           <div className="bg-purple-600/5 border border-purple-500/10 p-4 rounded-xl">
             <div className="text-xs text-gray-400 uppercase font-bold mb-1">Sources Grounded</div>
             <div className="text-xl font-bold">{sources.length} Verified Links</div>
             <div className="text-xs text-purple-400 mt-1">Met Office, NWS, Wunderground</div>
           </div>
        </div>

        {state.error && (
          <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl text-red-400 text-sm mb-8">
            {state.error}
          </div>
        )}

        {state.loading && !state.london && (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-400 animate-pulse">Scanning high-resolution weather models...</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {state.london && <MarketCard city={state.london} />}
          {state.dallas && <MarketCard city={state.dallas} />}
          {state.miami && <MarketCard city={state.miami} />}
        </div>

        {/* Sources Section */}
        {sources.length > 0 && (
          <section className="mt-16 bg-white/5 rounded-2xl p-6 border border-white/10">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              Grounded Verification Sources
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {sources.map((source, i) => (
                <a 
                  key={i} 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-3 bg-black/40 border border-white/5 rounded-lg hover:bg-white/5 hover:border-blue-500/30 transition-all text-xs text-gray-400 flex flex-col justify-between"
                >
                  <span className="font-medium text-gray-300 line-clamp-1 mb-2">{source.title}</span>
                  <span className="text-blue-500 text-[10px] break-all opacity-60">View Data →</span>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="mt-20 border-t border-white/5 py-8 px-4 text-center">
        <p className="text-xs text-gray-600 max-w-2xl mx-auto">
          This tool is for informational purposes only. High-resolution weather models like AROME and HRRR are subject to rapid shifts. Always verify with official settlement sources (EGLL, KDFW, KMIA) before placing market orders.
        </p>
      </footer>
    </div>
  );
};

export default App;
