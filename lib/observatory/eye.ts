/** Public discoveries are suggestions. They carry no task or ledger authority. */
export type Discovery = {
  title: string;
  url: string;
  arm: number;
  event: string;
  test: string;
  observedAt: string;
};

export type EyeEdition = {
  observedAt: string;
  partial: boolean;
  items: Discovery[];
};

const source =
  /^https:\/\/(?:huggingface\.co\/|modelscope\.cn\/models\/|www\.kaggle\.com\/models\/|github\.com\/)[a-zA-Z0-9_.%+-]+\/[a-zA-Z0-9_.%+-]+(?:\/releases\/tag\/[a-zA-Z0-9_.%+-]+)?$/;

const timestamp = (value: unknown, now: number) =>
  typeof value === 'string' &&
  /(?:Z|[+-]\d\d:\d\d)$/.test(value) &&
  Date.parse(value) <= now + 300_000;

const text = (value: unknown, length: number) =>
  typeof value === 'string' &&
  value.trim().length > 0 &&
  value.length <= length &&
  !/[<>]/.test(value);

export function readEdition(input: unknown, now = Date.now()): EyeEdition {
  const data = input as EyeEdition;
  if (
    !data ||
    !timestamp(data.observedAt, now) ||
    typeof data.partial !== 'boolean' ||
    !Array.isArray(data.items) ||
    data.items.length > 30
  )
    throw new Error('Invalid discovery edition');
  const seen = new Set<string>();
  for (const item of data.items) {
    if (
      !item ||
      !Number.isInteger(item.arm) ||
      item.arm < 1 ||
      item.arm > 36 ||
      !timestamp(item.observedAt, Date.parse(data.observedAt)) ||
      !text(item.title, 200) ||
      !text(item.event, 64) ||
      !text(item.test, 180) ||
      typeof item.url !== 'string' ||
      item.url.length > 512 ||
      !source.test(item.url) ||
      new URL(item.url).href !== item.url ||
      seen.has(item.url)
    )
      throw new Error('Invalid discovery');
    seen.add(item.url);
  }
  return data;
}
