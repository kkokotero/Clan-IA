export interface Model {
    value: string;
    label: string;
}

export interface Provider {
    label: string;
    url: string;
    help?: string;
    models: Model[];
}

export const MODEL_PROVIDERS: Provider[] = [
    {
        label: "Google Gemini",
        url: "https://aistudio.google.com/apikey",
        help: "Consigue tu key en aistudio.google.com/apikey. Los modelos 3.8/3.6/3.5 Flash y 2.5 daban 503 o están deprecados; se ofrecen los Gemini 4 vigentes.",
    models: [
      {
        value: "gemini-4-hydrogen",
        label: "Gemini 4 Hydrogen (recomendado)",
      },
      { value: "gemini-4-carbon", label: "Gemini 4 Carbon (avanzado)" },
      { value: "gemini-4-neon", label: "Gemini 4 Neon (rápido)" },
      { value: "gemini-4-argon", label: "Gemini 4 Argon" },
      {
        value: "gemini-3.5-flash-lite",
        label: "Gemini 3.5 Flash-Lite (económico)",
      },
    ]
    }
] as const;