
export type Tab = 'manifesto' | 'contract' | 'terminal';

export interface Slide {
  title: string;
  subtitle?: string;
  points: string[];
  footer?: string;
}

export interface TerminalLine {
  text: string;
  type: 'info' | 'error' | 'success' | 'command';
  timestamp: string;
}
