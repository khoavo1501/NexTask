export function parseCorsOrigins(value: string): string[] {
  const origins = [
    ...new Set(
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  ];

  return origins.length > 0 ? origins : ['http://localhost:3000'];
}
