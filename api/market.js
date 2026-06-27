/**
 * Helpora — Commodity prices proxy (Vercel serverless)
 * Keeps Alpha Vantage API key server-side only.
 */

const ALPHA_BASE = "https://www.alphavantage.co/query";
const CACHE_SECONDS = 3600; // 1 hour
const RATE_LIMIT_MS = 1200;

let memoryCache = { payload: null, expiresAt: 0 };

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchAlpha(apiKey, params) {
  const url = new URL(ALPHA_BASE);
  Object.entries({ ...params, apikey: apiKey }).forEach(([k, v]) => {
    url.searchParams.set(k, v);
  });

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Alpha Vantage HTTP ${res.status}`);

  const data = await res.json();
  if (data["Error Message"]) throw new Error(data["Error Message"]);
  if (data.Note) throw new Error(data.Note);
  if (data.Information && !data.price && !data.data) {
    throw new Error("Alpha Vantage rate limit reached. Try again later.");
  }

  return data;
}

function parseSpot(data) {
  if (!data || data.price == null || data.price === "") return null;
  const price = parseFloat(data.price);
  if (isNaN(price)) return null;
  return {
    price,
    unit: "USD per troy oz",
    updated: data.timestamp || null,
  };
}

function parseOil(data) {
  if (!data || !Array.isArray(data.data) || data.data.length === 0) return null;
  const latest = data.data[0];
  const price = parseFloat(latest.value);
  if (isNaN(price)) return null;
  return {
    price,
    unit: data.unit || "USD per barrel",
    updated: latest.date || null,
  };
}

function emptyPayload(error) {
  return {
    error: error || null,
    gold: null,
    silver: null,
    wti: null,
    brent: null,
    fetchedAt: null,
  };
}

async function loadCommodityData(apiKey) {
  const goldRaw = await fetchAlpha(apiKey, {
    function: "GOLD_SILVER_SPOT",
    symbol: "GOLD",
  });
  await sleep(RATE_LIMIT_MS);

  const silverRaw = await fetchAlpha(apiKey, {
    function: "GOLD_SILVER_SPOT",
    symbol: "SILVER",
  });
  await sleep(RATE_LIMIT_MS);

  const wtiRaw = await fetchAlpha(apiKey, {
    function: "WTI",
    interval: "monthly",
  });
  await sleep(RATE_LIMIT_MS);

  const brentRaw = await fetchAlpha(apiKey, {
    function: "BRENT",
    interval: "monthly",
  });

  const gold = parseSpot(goldRaw);
  const silver = parseSpot(silverRaw);
  const wti = parseOil(wtiRaw);
  const brent = parseOil(brentRaw);

  if (!gold && !silver && !wti && !brent) {
    throw new Error("Could not parse commodity data from Alpha Vantage.");
  }

  return {
    error: null,
    gold,
    silver,
    wti,
    brent,
    fetchedAt: new Date().toISOString(),
  };
}

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.setHeader(
    "Cache-Control",
    `public, s-maxage=${CACHE_SECONDS}, max-age=${CACHE_SECONDS}, stale-while-revalidate=600`
  );

  if (req.method === "OPTIONS") {
    res.setHeader("Allow", "GET, OPTIONS");
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json(emptyPayload("Method not allowed."));
  }

  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) {
    return res.status(503).json(
      emptyPayload("Commodity service not configured on the server.")
    );
  }

  const forceRefresh = req.query.refresh === "1";
  const now = Date.now();

  if (!forceRefresh && memoryCache.payload && memoryCache.expiresAt > now) {
    return res.status(200).json(memoryCache.payload);
  }

  try {
    const payload = await loadCommodityData(apiKey);
    memoryCache = {
      payload,
      expiresAt: now + CACHE_SECONDS * 1000,
    };
    return res.status(200).json(payload);
  } catch (err) {
    if (memoryCache.payload && !forceRefresh) {
      return res.status(200).json({
        ...memoryCache.payload,
        error: "Showing cached commodity data. Live refresh failed.",
      });
    }
    return res.status(502).json(
      emptyPayload(err.message || "Failed to fetch commodity prices.")
    );
  }
};
