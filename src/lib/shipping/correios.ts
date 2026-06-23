export type ShippingQuoteItem = {
  weightGrams: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  quantity: number;
};

export type ShippingOption = {
  method: "PAC" | "SEDEX";
  price: number;
  days: number;
  label: string;
};

function normalizeCep(cep: string) {
  return cep.replace(/\D/g, "");
}

function calculatePackage(items: ShippingQuoteItem[]) {
  const totalWeight = items.reduce(
    (sum, item) => sum + item.weightGrams * item.quantity,
    0,
  );
  const maxLength = Math.max(...items.map((item) => Number(item.lengthCm)));
  const maxWidth = Math.max(...items.map((item) => Number(item.widthCm)));
  const totalHeight = items.reduce(
    (sum, item) => sum + Number(item.heightCm) * item.quantity,
    0,
  );

  return {
    weightGrams: Math.max(totalWeight, 300),
    lengthCm: Math.max(maxLength, 16),
    widthCm: Math.max(maxWidth, 11),
    heightCm: Math.max(totalHeight, 2),
  };
}

async function fetchCorreiosQuotes(
  destinationCep: string,
  pkg: ReturnType<typeof calculatePackage>,
): Promise<ShippingOption[] | null> {
  const user = process.env.CORREIOS_API_USER;
  const password = process.env.CORREIOS_API_PASSWORD;
  const contract = process.env.CORREIOS_API_CONTRACT;
  const originCep = process.env.CORREIOS_ORIGIN_CEP;

  if (!user || !password || !contract || !originCep) {
    return null;
  }

  // Placeholder for official Correios API integration.
  // Returns null to fall back to mock quotes when credentials are incomplete.
  void destinationCep;
  void pkg;
  void user;
  void password;
  void contract;
  void originCep;
  return null;
}

function mockQuotes(destinationCep: string): ShippingOption[] {
  const regionFactor = Number(destinationCep.slice(0, 2)) > 30 ? 1.25 : 1;
  const pac = Math.round(18.9 * regionFactor * 100) / 100;
  const sedex = Math.round(32.5 * regionFactor * 100) / 100;

  return [
    { method: "PAC", price: pac, days: 8, label: "PAC" },
    { method: "SEDEX", price: sedex, days: 3, label: "SEDEX" },
  ];
}

export async function getShippingQuotes(
  destinationCep: string,
  items: ShippingQuoteItem[],
): Promise<ShippingOption[]> {
  const cep = normalizeCep(destinationCep);
  if (cep.length !== 8 || items.length === 0) {
    return [];
  }

  const pkg = calculatePackage(items);
  const liveQuotes = await fetchCorreiosQuotes(cep, pkg);
  return liveQuotes ?? mockQuotes(cep);
}

export function getCheapestOption(options: ShippingOption[]) {
  return [...options].sort((a, b) => a.price - b.price)[0] ?? null;
}
