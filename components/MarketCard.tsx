
import React from 'react';
import { CityData, TempForecast } from '../types';

interface MarketCardProps {
  city: CityData;
}

const TempChip: React.FC<{ label: string; value: number; unit: string; source?: string; primary?: boolean }> = ({ 
  label, value, unit, source, primary 
}) => (
  <div className={`p-3 rounded-xl border ${primary ? 'bg-blue-600/10 border-blue-500/30' : 'bg-white/5 border-white/10'}`}>
    <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-1">{label}</div>
    <div className="flex items-baseline gap-1">
      <span className={`text-2xl font-bold ${primary ? 'text-blue-400' : 'text-white'}`}>{value.toFixed(1)}°</span>
      <span className="text-sm text-gray-500">{unit}</span>
    </div>
    {source && <div className="text-[9px] text-gray-500 mt-1 truncate italic">via {source}</div>}
  </div>
);

const ForecastRow: React.FC<{ day: string; forecasts: TempForecast[]; unit: string }> = ({ day, forecasts, unit }) => {
  const avg = forecasts.length > 0 ? forecasts.reduce((acc, f) => acc + f.high, 0) / forecasts.length : null;
  
  return (
    <div className="py-3 border-t border-white/5">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-300">{day}</span>
        {avg !== null && (
          <span className="text-xs text-blue-400 font-mono">Avg: {avg.toFixed(1)}°{unit}</span>
        )}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {forecasts.map((f, idx) => (
          <div key={idx} className="flex-shrink-0 bg-white/5 px-2 py-1 rounded text-[11px] border border-white/10">
            <span className="font-bold text-white">{f.high}°</span>
            <span className="text-gray-500 ml-1">({f.source})</span>
          </div>
        ))}
        {forecasts.length === 0 && <span className="text-xs text-gray-600">No data available</span>}
      </div>
    </div>
  );
};

export const MarketCard: React.FC<MarketCardProps> = ({ city }) => {
  return (
    <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl border border-white/10 p-5 shadow-2xl hover:border-blue-500/30 transition-all duration-300">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xl font-bold text-white">{city.name}</h3>
          <p className="text-xs text-blue-400 font-mono tracking-tight uppercase">{city.station}</p>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-xs text-gray-500 uppercase font-bold">Current</span>
          <span className="text-lg font-bold text-green-400">{city.currentTemp}°{city.unit}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <TempChip 
          label="Today's Max (Actual)" 
          value={city.todayMaxSoFar} 
          unit={city.unit} 
          primary
        />
        <TempChip 
          label="Market Estimated" 
          value={city.forecasts.today[0]?.high || 0} 
          unit={city.unit}
          source={city.forecasts.today[0]?.source}
        />
      </div>

      <div className="space-y-1">
        <ForecastRow day="Today (Forecasts)" forecasts={city.forecasts.today} unit={city.unit} />
        <ForecastRow day="Tomorrow" forecasts={city.forecasts.tomorrow} unit={city.unit} />
        <ForecastRow day="+2 Days" forecasts={city.forecasts.dayAfter} unit={city.unit} />
      </div>
    </div>
  );
};
