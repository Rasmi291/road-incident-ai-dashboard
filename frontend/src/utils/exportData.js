const EXPORT_COLUMNS = [
  "incident_id",
  "city",
  "road_type",
  "weather_condition",
  "light_condition",
];

function exportRows(incidents) {
  return incidents.map((incident) =>
    EXPORT_COLUMNS.reduce((row, column) => {
      row[column] = incident[column] || "";
      return row;
    }, {}),
  );
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportIncidentsToCsv(incidents) {
  const rows = exportRows(incidents);
  const header = EXPORT_COLUMNS.join(",");
  const body = rows
    .map((row) =>
      EXPORT_COLUMNS.map((column) => `"${String(row[column]).replaceAll('"', '""')}"`).join(","),
    )
    .join("\n");

  downloadBlob(new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8" }), "incidents.csv");
}

export async function exportIncidentsToExcel(incidents) {
  const XLSX = await import("xlsx");
  const worksheet = XLSX.utils.json_to_sheet(exportRows(incidents));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Incidents");
  XLSX.writeFile(workbook, "incidents.xlsx");
}
