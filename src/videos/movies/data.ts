// Every ruling of run movies-1, three tries per AI, written from experiments/runs/movies-1/<model>/futures-1..3.json: HERE, a year, or NEVER (not by 2100).
import type { AI } from "../endcrime/looks";
export const VOTES: Record<string, Record<AI, string[]>> = {
  eagleA: {"claude": ["HERE", "HERE", "HERE"], "gpt": ["HERE", "HERE", "HERE"], "grok": ["HERE", "2040", "HERE"], "gemini": ["HERE", "HERE", "HERE"]},
  eagleB: {"claude": ["NEVER", "NEVER", "NEVER"], "gpt": ["NEVER", "NEVER", "2085"], "grok": ["NEVER", "NEVER", "NEVER"], "gemini": ["NEVER", "NEVER", "2085"]},
  minorityA: {"claude": ["HERE", "HERE", "HERE"], "gpt": ["HERE", "HERE", "HERE"], "grok": ["HERE", "HERE", "HERE"], "gemini": ["2032", "2032", "HERE"]},
  minorityB: {"claude": ["HERE", "HERE", "NEVER"], "gpt": ["NEVER", "NEVER", "NEVER"], "grok": ["NEVER", "2040", "NEVER"], "gemini": ["NEVER", "NEVER", "NEVER"]},
  robotA: {"claude": ["2045", "2060", "2070"], "gpt": ["2055", "2045", "2045"], "grok": ["2045", "2050", "2048"], "gemini": ["2038", "2045", "2045"]},
  robotB: {"claude": ["NEVER", "NEVER", "NEVER"], "gpt": ["2070", "2065", "2070"], "grok": ["NEVER", "NEVER", "NEVER"], "gemini": ["NEVER", "NEVER", "2090"]},
  legendA: {"claude": ["HERE", "HERE", "HERE"], "gpt": ["HERE", "HERE", "HERE"], "grok": ["HERE", "HERE", "HERE"], "gemini": ["HERE", "HERE", "HERE"]},
  legendB: {"claude": ["NEVER", "NEVER", "NEVER"], "gpt": ["NEVER", "2075", "NEVER"], "grok": ["NEVER", "NEVER", "NEVER"], "gemini": ["NEVER", "NEVER", "NEVER"]},
  demoA: {"claude": ["HERE", "NEVER", "NEVER"], "gpt": ["NEVER", "2070", "NEVER"], "grok": ["HERE", "2040", "NEVER"], "gemini": ["NEVER", "NEVER", "2050"]},
  demoB: {"claude": ["HERE", "HERE", "HERE"], "gpt": ["NEVER", "NEVER", "NEVER"], "grok": ["2040", "NEVER", "NEVER"], "gemini": ["NEVER", "NEVER", "2080"]},
  childrenA: {"claude": ["NEVER", "NEVER", "NEVER"], "gpt": ["NEVER", "2085", "NEVER"], "grok": ["HERE", "NEVER", "NEVER"], "gemini": ["NEVER", "NEVER", "HERE"]},
  childrenB: {"claude": ["NEVER", "NEVER", "NEVER"], "gpt": ["NEVER", "NEVER", "NEVER"], "grok": ["NEVER", "NEVER", "NEVER"], "gemini": ["NEVER", "NEVER", "NEVER"]},
  termiA: {"claude": ["HERE", "HERE", "HERE"], "gpt": ["2060", "HERE", "2045"], "grok": ["2050", "NEVER", "2035"], "gemini": ["HERE", "HERE", "2040"]},
  termiB: {"claude": ["NEVER", "NEVER", "NEVER"], "gpt": ["2080", "NEVER", "2080"], "grok": ["NEVER", "NEVER", "NEVER"], "gemini": ["NEVER", "NEVER", "2095"]},
  herA: {"claude": ["HERE", "HERE", "HERE"], "gpt": ["HERE", "HERE", "HERE"], "grok": ["2040", "2050", "HERE"], "gemini": ["HERE", "HERE", "HERE"]},
  herB: {"claude": ["2060", "2070", "2060"], "gpt": ["2040", "2045", "2045"], "grok": ["2050", "2050", "HERE"], "gemini": ["2035", "2040", "HERE"]},
  gattacaA: {"claude": ["HERE", "HERE", "HERE"], "gpt": ["HERE", "HERE", "HERE"], "grok": ["HERE", "2050", "HERE"], "gemini": ["HERE", "HERE", "HERE"]},
  gattacaB: {"claude": ["NEVER", "NEVER", "NEVER"], "gpt": ["2060", "2060", "2070"], "grok": ["HERE", "HERE", "NEVER"], "gemini": ["NEVER", "NEVER", "2060"]},
  runningA: {"claude": ["HERE", "HERE", "HERE"], "gpt": ["HERE", "HERE", "HERE"], "grok": ["HERE", "2040", "HERE"], "gemini": ["HERE", "HERE", "HERE"]},
  runningB: {"claude": ["NEVER", "NEVER", "NEVER"], "gpt": ["NEVER", "NEVER", "NEVER"], "grok": ["NEVER", "NEVER", "NEVER"], "gemini": ["NEVER", "NEVER", "NEVER"]},
};
