import Anthropic from "@anthropic-ai/sdk";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";

function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey.includes("REEMPLAZAR")) {
    throw new Error(
      "Falta ANTHROPIC_API_KEY en .env.local. Agrega tu API key de Anthropic y reinicia el servidor."
    );
  }
  return new Anthropic({ apiKey });
}

export type CandidateEvaluation = {
  fullName: string;
  email: string;
  phone: string;
  yearsExperience: number;
  summary: string;
  matchedMustHave: string[];
  missingMustHave: string[];
  matchedNiceToHave: string[];
  score: number;
  reasoning: string;
};

const EVALUATION_TOOL: Anthropic.Tool = {
  name: "submit_evaluation",
  description:
    "Registra la evaluación estructurada de un candidato frente al descriptor de cargo.",
  input_schema: {
    type: "object",
    properties: {
      fullName: { type: "string", description: "Nombre completo del candidato, o \"\" si no se encuentra en el CV." },
      email: { type: "string", description: "Correo del candidato, o \"\" si no aparece." },
      phone: { type: "string", description: "Teléfono del candidato, o \"\" si no aparece." },
      yearsExperience: { type: "number", description: "Años de experiencia laboral relevante estimados, 0 si no se puede estimar." },
      summary: { type: "string", description: "Resumen profesional del candidato en 1-2 frases." },
      matchedMustHave: {
        type: "array",
        items: { type: "string" },
        description: "Requisitos excluyentes del descriptor que el candidato SÍ cumple, citados tal como aparecen en el descriptor.",
      },
      missingMustHave: {
        type: "array",
        items: { type: "string" },
        description: "Requisitos excluyentes del descriptor que el candidato NO cumple o no se puede verificar en el CV.",
      },
      matchedNiceToHave: {
        type: "array",
        items: { type: "string" },
        description: "Requisitos deseables que el candidato cumple.",
      },
      score: {
        type: "integer",
        description: "Puntaje de afinidad semántica de 0 a 100 entre el CV completo y el descriptor de cargo, independiente de si cumple o no los excluyentes.",
      },
      reasoning: {
        type: "string",
        description: "Explicación breve (2-3 frases, en español) de por qué obtuvo ese puntaje y esos matches, dirigida a un reclutador.",
      },
    },
    required: [
      "fullName",
      "email",
      "phone",
      "yearsExperience",
      "summary",
      "matchedMustHave",
      "missingMustHave",
      "matchedNiceToHave",
      "score",
      "reasoning",
    ],
  },
};

export async function evaluateCandidate(params: {
  jobTitle: string;
  mustHave: string;
  niceToHave: string;
  cvText: string;
}): Promise<CandidateEvaluation> {
  const client = getClient();

  const cvText = params.cvText.slice(0, 15000);

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 1200,
    system:
      "Eres un analista de reclutamiento senior. Evalúas currículums frente a un descriptor de cargo con criterio estricto pero justo. " +
      "No inventes datos que no estén en el CV: si algo no aparece, indícalo como vacío o 0. " +
      "Un requisito excluyente solo cuenta como cumplido si el CV entrega evidencia razonable de ello.",
    tools: [EVALUATION_TOOL],
    tool_choice: { type: "tool", name: "submit_evaluation" },
    messages: [
      {
        role: "user",
        content:
          `## Cargo\n${params.jobTitle}\n\n` +
          `## Requisitos excluyentes (must-have)\n${params.mustHave || "(ninguno especificado)"}\n\n` +
          `## Requisitos deseables (nice-to-have)\n${params.niceToHave || "(ninguno especificado)"}\n\n` +
          `## CV del candidato\n${cvText}`,
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );

  if (!toolUse) {
    throw new Error("El modelo no devolvió una evaluación estructurada.");
  }

  return toolUse.input as CandidateEvaluation;
}

// --- Extracción de descriptor de cargo desde un documento subido ---

export type DescriptorDraft = {
  title: string;
  department: string;
  mustHave: string[];
  niceToHave: string[];
};

const DESCRIPTOR_DRAFT_TOOL: Anthropic.Tool = {
  name: "submit_descriptor_draft",
  description:
    "Registra los datos extraídos de un documento de descripción de cargo.",
  input_schema: {
    type: "object",
    properties: {
      title: { type: "string", description: "Título del cargo tal como aparece en el documento." },
      department: { type: "string", description: "Área o departamento, \"\" si no se menciona." },
      mustHave: {
        type: "array",
        items: { type: "string" },
        description: "Requisitos excluyentes / obligatorios mencionados en el documento, uno por elemento, redactados de forma breve y verificable.",
      },
      niceToHave: {
        type: "array",
        items: { type: "string" },
        description: "Requisitos deseables / valorables mencionados en el documento, uno por elemento.",
      },
    },
    required: ["title", "department", "mustHave", "niceToHave"],
  },
};

export async function extractDescriptorDraft(rawText: string): Promise<DescriptorDraft> {
  const client = getClient();
  const text = rawText.slice(0, 15000);

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 1200,
    system:
      "Extraes de forma precisa la información de un documento de descripción de cargo (perfil de puesto, aviso de empleo, etc.). " +
      "No inventes requisitos que no estén respaldados por el texto. Si el documento no distingue entre excluyentes y deseables, " +
      "usa tu criterio de reclutador para clasificarlos.",
    tools: [DESCRIPTOR_DRAFT_TOOL],
    tool_choice: { type: "tool", name: "submit_descriptor_draft" },
    messages: [
      {
        role: "user",
        content: `Documento de descripción de cargo:\n\n${text}`,
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );

  if (!toolUse) {
    throw new Error("El modelo no devolvió los datos del descriptor.");
  }

  return toolUse.input as DescriptorDraft;
}

// --- Generación de preguntas de entrevista según el cargo ---

export type InterviewQuestion = {
  text: string;
  category: "técnica" | "comportamental" | "experiencia";
};

const INTERVIEW_QUESTIONS_TOOL: Anthropic.Tool = {
  name: "submit_interview_questions",
  description: "Registra preguntas de entrevista sugeridas para un cargo.",
  input_schema: {
    type: "object",
    properties: {
      questions: {
        type: "array",
        items: {
          type: "object",
          properties: {
            text: { type: "string", description: "La pregunta a realizar al entrevistado, redactada completa y lista para usar." },
            category: {
              type: "string",
              enum: ["técnica", "comportamental", "experiencia"],
              description: "técnica: valida conocimiento/habilidad concreta. comportamental: evalúa actitudes/soft skills. experiencia: profundiza en trayectoria relevante.",
            },
          },
          required: ["text", "category"],
        },
      },
    },
    required: ["questions"],
  },
};

export async function generateInterviewQuestions(params: {
  jobTitle: string;
  mustHave: string;
  niceToHave: string;
}): Promise<InterviewQuestion[]> {
  const client = getClient();

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 1400,
    system:
      "Eres un entrevistador técnico senior. Generas preguntas de entrevista específicas y accionables para evaluar candidatos a un cargo, " +
      "en base a sus requisitos reales. Evita preguntas genéricas de manual de RRHH ('cuéntame de ti', 'tus fortalezas y debilidades'); " +
      "prefiere preguntas que obliguen a demostrar conocimiento concreto o dar ejemplos reales.",
    tools: [INTERVIEW_QUESTIONS_TOOL],
    tool_choice: { type: "tool", name: "submit_interview_questions" },
    messages: [
      {
        role: "user",
        content:
          `## Cargo\n${params.jobTitle}\n\n` +
          `## Requisitos excluyentes\n${params.mustHave || "(ninguno especificado)"}\n\n` +
          `## Requisitos deseables\n${params.niceToHave || "(ninguno especificado)"}\n\n` +
          `Genera entre 6 y 9 preguntas de entrevista para este cargo, cubriendo las tres categorías (técnica, comportamental, experiencia).`,
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );

  if (!toolUse) {
    throw new Error("El modelo no devolvió las preguntas de entrevista.");
  }

  return (toolUse.input as { questions: InterviewQuestion[] }).questions;
}
