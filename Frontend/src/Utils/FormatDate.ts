const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function formatDate(date: string): string {
    return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

// "today", "yesterday", "12 days ago". Counts calendar days, not 24-hour periods.
export function formatDaysAgo(date: string): string {
    const midnight = (value: Date) => new Date(value).setHours(0, 0, 0, 0);
    const days = Math.round((midnight(new Date(date)) - midnight(new Date())) / 86_400_000);
    return relative.format(days, "day");
}
