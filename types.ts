
export interface TempForecast {
  date: string;
  high: number;
  source: string;
}

export interface CityData {
  id: string;
  name: string;
  station: string;
  currentTemp: number;
  todayMaxSoFar: number;
  forecasts: {
    today: TempForecast[];
    tomorrow: TempForecast[];
    dayAfter: TempForecast[];
  };
  sources: { title: string; uri: string }[];
  unit: 'C' | 'F';
}

export interface AggregatedState {
  london: CityData | null;
  dallas: CityData | null;
  miami: CityData | null;
  lastUpdated: string | null;
  loading: boolean;
  error: string | null;
}
