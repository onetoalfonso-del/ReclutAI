import { Document, Page, View, Text, StyleSheet, renderToBuffer } from "@react-pdf/renderer";
import type { Candidate, JobDescriptor } from "@prisma/client";

const VERDICT_RANK: Record<string, number> = {
  accepted: 0,
  pool: 1,
  processing: 2,
  discarded: 3,
  error: 4,
};

const VERDICT_LABEL: Record<string, string> = {
  accepted: "Preseleccionado",
  pool: "Talent pool",
  discarded: "Descartado",
  processing: "Procesando",
  error: "Error",
};

const styles = StyleSheet.create({
  page: { padding: 36, fontSize: 10, fontFamily: "Helvetica", color: "#1a2421" },
  eyebrow: { fontSize: 9, color: "#1f6f6b", marginBottom: 2, textTransform: "uppercase" },
  title: { fontSize: 18, fontWeight: 700, marginBottom: 2 },
  subtitle: { fontSize: 10, color: "#4b5854", marginBottom: 16 },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 700,
    textTransform: "uppercase",
    color: "#7c8985",
    marginBottom: 6,
    marginTop: 14,
  },
  requirementRow: { flexDirection: "row", marginBottom: 16 },
  requirementCol: { flex: 1, paddingRight: 12 },
  bullet: { fontSize: 9.5, color: "#4b5854", marginBottom: 2 },
  statsRow: { flexDirection: "row", marginBottom: 4 },
  statBox: { flex: 1, paddingRight: 10 },
  statValue: { fontSize: 16, fontWeight: 700 },
  statLabel: { fontSize: 8.5, color: "#7c8985" },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#d8ded9",
    paddingBottom: 4,
    marginBottom: 4,
  },
  tableHeaderCell: { fontSize: 8.5, textTransform: "uppercase", color: "#7c8985", fontWeight: 700 },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eef0ef",
    paddingVertical: 5,
  },
  colRank: { width: 20 },
  colName: { width: 110 },
  colScore: { width: 32 },
  colVerdict: { width: 75 },
  colReason: { flex: 1 },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 36,
    right: 36,
    fontSize: 8,
    color: "#7c8985",
    textAlign: "center",
  },
});

function parseList(json: string | null): string[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function ReportDocument({
  descriptor,
  candidates,
  generatedAt,
}: {
  descriptor: JobDescriptor;
  candidates: Candidate[];
  generatedAt: string;
}) {
  const mustHave = descriptor.mustHave.split("\n").map((s) => s.trim()).filter(Boolean);
  const niceToHave = descriptor.niceToHave.split("\n").map((s) => s.trim()).filter(Boolean);

  const sorted = [...candidates].sort((a, b) => {
    const rankDiff = (VERDICT_RANK[a.verdict] ?? 9) - (VERDICT_RANK[b.verdict] ?? 9);
    if (rankDiff !== 0) return rankDiff;
    return (b.score ?? -1) - (a.score ?? -1);
  });

  const accepted = candidates.filter((c) => c.verdict === "accepted").length;
  const pool = candidates.filter((c) => c.verdict === "pool").length;
  const discarded = candidates.filter((c) => c.verdict === "discarded").length;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.eyebrow}>ReclutAI — Reporte de resultados</Text>
        <Text style={styles.title}>{descriptor.title}</Text>
        <Text style={styles.subtitle}>
          {descriptor.department ? `${descriptor.department} · ` : ""}
          Generado el {generatedAt}
        </Text>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{candidates.length}</Text>
            <Text style={styles.statLabel}>CVs leídos</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{accepted}</Text>
            <Text style={styles.statLabel}>Preseleccionados</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{pool}</Text>
            <Text style={styles.statLabel}>En talent pool</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{discarded}</Text>
            <Text style={styles.statLabel}>Descartados</Text>
          </View>
        </View>

        <View style={styles.requirementRow}>
          <View style={styles.requirementCol}>
            <Text style={styles.sectionTitle}>Requisitos excluyentes</Text>
            {mustHave.length === 0 ? (
              <Text style={styles.bullet}>No especificado.</Text>
            ) : (
              mustHave.map((item, i) => (
                <Text key={i} style={styles.bullet}>
                  · {item}
                </Text>
              ))
            )}
          </View>
          <View style={styles.requirementCol}>
            <Text style={styles.sectionTitle}>Requisitos deseables</Text>
            {niceToHave.length === 0 ? (
              <Text style={styles.bullet}>No especificado.</Text>
            ) : (
              niceToHave.map((item, i) => (
                <Text key={i} style={styles.bullet}>
                  · {item}
                </Text>
              ))
            )}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Ranking de candidatos ({sorted.length})</Text>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderCell, styles.colRank]}>#</Text>
          <Text style={[styles.tableHeaderCell, styles.colName]}>Candidato</Text>
          <Text style={[styles.tableHeaderCell, styles.colScore]}>Score</Text>
          <Text style={[styles.tableHeaderCell, styles.colVerdict]}>Estado</Text>
          <Text style={[styles.tableHeaderCell, styles.colReason]}>Motivo</Text>
        </View>

        {sorted.map((c, i) => {
          const missing = parseList(c.missingMustHave);
          const reason =
            c.reasoning ?? (c.status === "error" ? c.errorMessage ?? "" : "") ?? "";
          const missingNote = missing.length > 0 ? ` No cumple: ${missing.join(", ")}.` : "";

          return (
            <View key={c.id} style={styles.tableRow} wrap={false}>
              <Text style={styles.colRank}>{c.status === "done" ? i + 1 : "—"}</Text>
              <Text style={styles.colName}>{c.fullName || c.fileName}</Text>
              <Text style={styles.colScore}>{c.score ?? "—"}</Text>
              <Text style={styles.colVerdict}>{VERDICT_LABEL[c.verdict] ?? c.verdict}</Text>
              <Text style={styles.colReason}>
                {reason}
                {missingNote}
              </Text>
            </View>
          );
        })}

        <Text style={styles.footer} fixed>
          Generado automáticamente por ReclutAI — uso interno, confidencial.
        </Text>
      </Page>
    </Document>
  );
}

export async function renderDescriptorReport(
  descriptor: JobDescriptor,
  candidates: Candidate[]
): Promise<Buffer> {
  const generatedAt = new Intl.DateTimeFormat("es-CL", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());

  return renderToBuffer(
    <ReportDocument descriptor={descriptor} candidates={candidates} generatedAt={generatedAt} />
  );
}
