// Datos de ejemplo (ficticios) para que el dashboard, el historial y los
// reportes tengan contenido que mostrar sin depender de una carga real de CVs.
// Re-ejecutable: si un descriptor con el mismo título ya existe, se reemplaza.
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000);

const DEMO_DESCRIPTORS = [
  {
    title: "Desarrollador/a Backend Senior (ejemplo)",
    department: "Tecnología",
    mustHave: "3+ años con Node.js\nInglés intermedio",
    niceToHave: "Experiencia con AWS\nTypeScript",
    maxCvs: 30,
    minScore: 65,
    createdHoursAgo: 72,
    interviewQuestions: [
      { text: "Describe cómo diseñarías un endpoint que debe manejar 500 requests/segundo sin degradar la base de datos.", category: "técnica" },
      { text: "¿Qué diferencias prácticas hay entre usar colas de mensajes vs. llamadas síncronas entre microservicios?", category: "técnica" },
      { text: "Cuéntame de una vez que tuviste que revertir un despliegue en producción. ¿Qué pasó y qué aprendiste?", category: "experiencia" },
      { text: "¿Cómo manejas el desacuerdo técnico con un compañero senior sobre una decisión de arquitectura?", category: "comportamental" },
      { text: "¿Qué harías si descubres, ya en producción, que tu propia implementación tiene un bug de seguridad?", category: "comportamental" },
    ],
    candidates: [
      { fullName: "Javiera Muñoz (ejemplo)", email: "javiera.munoz@ejemplo.cl", score: 91, verdict: "accepted", years: 6, reasoning: "Cumple todos los requisitos excluyentes, con sólida experiencia en Node.js y AWS.", matched: ["3+ años con Node.js", "Inglés intermedio"], missing: [] },
      { fullName: "Tomás Reyes (ejemplo)", email: "tomas.reyes@ejemplo.cl", score: 78, verdict: "accepted", years: 4, reasoning: "Buen nivel técnico general, experiencia relevante en Node.js y TypeScript.", matched: ["3+ años con Node.js", "Inglés intermedio"], missing: [] },
      { fullName: "Carla Espinoza (ejemplo)", email: "carla.espinoza@ejemplo.cl", score: 52, verdict: "pool", years: 2, reasoning: "Cumple lo excluyente pero con experiencia más junior de lo esperado para el rol.", matched: ["3+ años con Node.js", "Inglés intermedio"], missing: [] },
      { fullName: "Diego Fuentes (ejemplo)", email: "diego.fuentes@ejemplo.cl", score: 30, verdict: "discarded", years: 1, reasoning: "No acredita experiencia suficiente con Node.js en el CV.", matched: ["Inglés intermedio"], missing: ["3+ años con Node.js"] },
      { fileNameOnly: "bruno_silva_cv.pdf", status: "error", errorMessage: "No se pudo extraer texto legible del archivo." },
    ],
  },
  {
    title: "Analista de Marketing Digital (ejemplo)",
    department: "Marketing",
    mustHave: "2+ años en marketing digital\nManejo de Google Ads",
    niceToHave: "Experiencia con SEO\nDiseño en Canva",
    maxCvs: 25,
    minScore: 60,
    createdHoursAgo: 48,
    interviewQuestions: [
      { text: "¿Cómo estructurarías una campaña de Google Ads para un presupuesto acotado de $500.000 mensuales?", category: "técnica" },
      { text: "Cuéntame de una campaña que no funcionó como esperabas. ¿Qué hiciste al respecto?", category: "experiencia" },
      { text: "¿Cómo priorizas cuando marketing y ventas tienen visiones distintas sobre una campaña?", category: "comportamental" },
    ],
    candidates: [
      { fullName: "Valentina Rojas (ejemplo)", email: "valentina.rojas@ejemplo.cl", score: 85, verdict: "accepted", years: 4, reasoning: "Experiencia sólida en Google Ads y SEO, cumple todos los requisitos.", matched: ["2+ años en marketing digital", "Manejo de Google Ads"], missing: [] },
      { fullName: "Ignacio Vargas (ejemplo)", email: "ignacio.vargas@ejemplo.cl", score: 70, verdict: "accepted", years: 3, reasoning: "Buen manejo de campañas digitales, cumple lo excluyente.", matched: ["2+ años en marketing digital", "Manejo de Google Ads"], missing: [] },
      { fullName: "Matías Contreras (ejemplo)", email: "matias.contreras@ejemplo.cl", score: 44, verdict: "pool", years: 1, reasoning: "Cumple lo mínimo pero con poca profundidad en Google Ads.", matched: ["2+ años en marketing digital", "Manejo de Google Ads"], missing: [] },
      { fullName: "Fernanda Soto (ejemplo)", email: "fernanda.soto@ejemplo.cl", score: 25, verdict: "discarded", years: 0.5, reasoning: "No acredita manejo de Google Ads.", matched: [], missing: ["Manejo de Google Ads"] },
    ],
  },
  {
    title: "Jefe/a de Bodega (ejemplo)",
    department: "Operaciones",
    mustHave: "Experiencia liderando equipos de bodega\nManejo de Excel intermedio",
    niceToHave: "Certificación en logística\nConocimiento de SAP",
    maxCvs: 15,
    minScore: 55,
    createdHoursAgo: 24,
    interviewQuestions: [
      { text: "¿Cómo organizarías el inventario de una bodega con alta rotación y espacio limitado?", category: "técnica" },
      { text: "Cuéntame de una vez que tuviste que resolver un conflicto dentro de tu equipo de bodega.", category: "comportamental" },
      { text: "Describe tu experiencia liderando un equipo de bodega: tamaño, resultados, principales desafíos.", category: "experiencia" },
    ],
    candidates: [
      { fullName: "Patricio Núñez (ejemplo)", email: "patricio.nunez@ejemplo.cl", score: 60, verdict: "accepted", years: 5, reasoning: "Buena experiencia liderando equipos y manejo de Excel adecuado.", matched: ["Experiencia liderando equipos de bodega", "Manejo de Excel intermedio"], missing: [] },
      { fullName: "Claudia Vidal (ejemplo)", email: "claudia.vidal@ejemplo.cl", score: 38, verdict: "pool", years: 2, reasoning: "Cumple lo excluyente pero con menos años liderando equipos.", matched: ["Experiencia liderando equipos de bodega", "Manejo de Excel intermedio"], missing: [] },
      { fullName: "Rodrigo Paredes (ejemplo)", email: "rodrigo.paredes@ejemplo.cl", score: 15, verdict: "discarded", years: 0, reasoning: "No acredita experiencia liderando equipos.", matched: ["Manejo de Excel intermedio"], missing: ["Experiencia liderando equipos de bodega"] },
    ],
  },
];

async function main() {
  for (const d of DEMO_DESCRIPTORS) {
    const existing = await prisma.jobDescriptor.findFirst({ where: { title: d.title } });
    if (existing) {
      await prisma.jobDescriptor.delete({ where: { id: existing.id } });
    }

    const descriptor = await prisma.jobDescriptor.create({
      data: {
        title: d.title,
        department: d.department,
        mustHave: d.mustHave,
        niceToHave: d.niceToHave,
        maxCvs: d.maxCvs,
        minScore: d.minScore,
        interviewQuestions: JSON.stringify(d.interviewQuestions),
        createdAt: hoursAgo(d.createdHoursAgo),
      },
    });

    for (const c of d.candidates) {
      if (c.status === "error") {
        await prisma.candidate.create({
          data: {
            jobDescriptorId: descriptor.id,
            fileName: c.fileNameOnly,
            rawText: "",
            extracted: "{}",
            status: "error",
            verdict: "error",
            errorMessage: c.errorMessage,
            createdAt: hoursAgo(d.createdHoursAgo - 1),
          },
        });
        continue;
      }

      await prisma.candidate.create({
        data: {
          jobDescriptorId: descriptor.id,
          fileName: `${c.fullName.split(" ")[0].toLowerCase()}_cv.pdf`,
          rawText: "Texto de CV de ejemplo (dato ficticio para demo).",
          extracted: "{}",
          fullName: c.fullName,
          email: c.email,
          yearsExperience: c.years,
          score: c.score,
          verdict: c.verdict,
          reasoning: c.reasoning,
          matchedMustHave: JSON.stringify(c.matched),
          missingMustHave: JSON.stringify(c.missing),
          status: "done",
          createdAt: hoursAgo(d.createdHoursAgo - 1),
        },
      });
    }

    await prisma.activityLog.createMany({
      data: [
        {
          jobDescriptorId: descriptor.id,
          type: "descriptor_creado",
          message: `Descriptor "${d.title}" creado.`,
          createdAt: hoursAgo(d.createdHoursAgo),
        },
        {
          jobDescriptorId: descriptor.id,
          type: "preguntas_generadas",
          message: `Preguntas de entrevista generadas (${d.interviewQuestions.length}).`,
          createdAt: hoursAgo(d.createdHoursAgo - 0.1),
        },
        {
          jobDescriptorId: descriptor.id,
          type: "cvs_procesados",
          message: `Se procesaron ${d.candidates.length} CV(s): ${
            d.candidates.filter((c) => c.verdict === "accepted").length
          } preseleccionados, ${
            d.candidates.filter((c) => c.verdict === "pool").length
          } en talent pool, ${
            d.candidates.filter((c) => c.verdict === "discarded").length
          } descartados${
            d.candidates.some((c) => c.status === "error") ? ", 1 con error." : "."
          }`,
          createdAt: hoursAgo(d.createdHoursAgo - 1),
        },
      ],
    });

    console.log(`Sembrado: "${d.title}" (${descriptor.id})`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
