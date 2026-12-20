import { Controller, Get, Query, ServiceUnavailableException } from "@nestjs/common";

const priceCache = new Map<string, { price: number; fetchedAt: number }>();
const CACHE_TTL_MS = 60_000;

@Controller("market")
export class MarketController {
  @Get("price")
  async getPrice(@Query("symbol") symbol = "EUR/USD") {
    const clean = symbol.trim().toUpperCase();
    const cached = priceCache.get(clean);
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      return { symbol: clean, price: cached.price, cached: true };
    }

    const apiKey = process.env.MARKET_DATA_API_KEY;
    if (!apiKey) {
      throw new ServiceUnavailableException(
        "MARKET_DATA_API_KEY is not configured. Use manual entry fallback.",
      );
    }

    const url = `https://api.twelvedata.com/price?symbol=${encodeURIComponent(clean)}&apikey=${apiKey}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new ServiceUnavailableException(`Price API error (${res.status}).`);
    }
    const data = (await res.json()) as { price?: string };
    const price = Number(data.price);
    if (!Number.isFinite(price)) {
      throw new ServiceUnavailableException("Invalid price returned by API.");
    }

    priceCache.set(clean, { price, fetchedAt: Date.now() });
    return { symbol: clean, price, cached: false };
  }
}
