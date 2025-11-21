export enum FanSpeed {
  OFF = 0,
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3
}

export enum FanMode {
  COOL = 'COOL',
  WARM = 'WARM'
}

export interface FanState {
  speed: FanSpeed;
  mode: FanMode;
  isOscillating: boolean;
  temperature: number; // Simulated ambient temp
}

export interface AIResponse {
  speed: FanSpeed;
  mode: FanMode;
  isOscillating: boolean;
  reasoning: string;
}
