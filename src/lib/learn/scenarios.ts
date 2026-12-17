import type { ThemeId } from "@/lib/content/types";

/**
 * Conversation scenarios for the AI tutor. Every course unit (theme) has one,
 * so a lesson can always end with "practice this with your tutor"; career
 * scenarios add the professional track.
 */
export const SCENARIOS: { id: string; group: "Dia a dia" | "Viagem" | "Carreira"; label: string; scenario: string; theme?: ThemeId }[] = [
  { id: "free", group: "Dia a dia", label: "Conversa livre", scenario: "" },
  { id: "greetings", group: "Dia a dia", label: "Cumprimentos", scenario: "greeting a neighbour in the morning and asking how they are", theme: "greetings" },
  { id: "intro", group: "Dia a dia", label: "Apresentação", scenario: "meeting someone new at a party", theme: "intro" },
  { id: "numbers", group: "Dia a dia", label: "Números e horas", scenario: "arranging a time to meet and exchanging phone numbers", theme: "numbers" },
  { id: "food", group: "Dia a dia", label: "Restaurante", scenario: "ordering food and paying at a restaurant", theme: "food" },
  { id: "shopping", group: "Dia a dia", label: "Compras", scenario: "buying clothes and asking for another size", theme: "shopping" },
  { id: "routine", group: "Dia a dia", label: "Rotina", scenario: "talking about your daily routine and weekend plans", theme: "routine" },
  { id: "health", group: "Dia a dia", label: "Médico", scenario: "explaining symptoms to a doctor", theme: "health" },
  { id: "social", group: "Dia a dia", label: "Opiniões", scenario: "sharing opinions about a film or series with a friend", theme: "social" },
  { id: "travel", group: "Viagem", label: "Hotel e direções", scenario: "checking in at a hotel and asking for directions", theme: "travel" },
  { id: "airport", group: "Viagem", label: "Aeroporto", scenario: "at the airport: check-in, security and a delayed flight" },
  { id: "work", group: "Carreira", label: "Reunião diária", scenario: "daily stand-up meeting with an international team", theme: "work" },
  { id: "interview", group: "Carreira", label: "Entrevista de emprego", scenario: "job interview for a role in the learner's field" },
  { id: "meeting", group: "Carreira", label: "Negociação", scenario: "negotiating a deadline in a client meeting" },
  { id: "presentation", group: "Carreira", label: "Apresentação de resultados", scenario: "presenting quarterly results and answering questions" },
  { id: "smalltalk", group: "Carreira", label: "Small talk", scenario: "small talk with a colleague before a meeting" },
];

export const scenarioForTheme = (theme: ThemeId) => SCENARIOS.find((s) => s.theme === theme)!;
