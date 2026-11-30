/** Fills "{time}" in the template with the local time of the visit, e.g. "10:42". */
export function buildCaption(template: string, visitedAt: Date, timeZone: string): string {
  const time = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format(visitedAt);
  return template.replaceAll("{time}", time);
}
