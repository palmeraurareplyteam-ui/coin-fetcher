import express from "express";
import cors from "cors";

const app = express();
app.use(cors());

app.get("/api/price", async (req, res) => {
  const coin = req.query.coin;
  if (!coin) return res.status(400).json({ error: "Missing ?coin= parameter" });
  const r = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${coin}&vs_currencies=usd&include_24hr_change=true`);
  const data = await r.json();
  const coinData = data[coin.toLowerCase()];
  if (!coinData) return res.status(404).json({ error: `Coin "${coin}" not found` });
  res.json({ coin: coin.toLowerCase(), price_usd: coinData.usd, change_24h_percent: coinData.usd_24h_change });
});

app.get("/api/top10", async (_req, res) => {
  const r = await fetch("https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false");
  const data = await r.json();
  res.json({ coins: data.map(c => ({ name: c.name, symbol: c.symbol, price_usd: c.current_price, change_24h_percent: c.price_change_percentage_24h, market_cap: c.market_cap })) });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Running on port ${port}`));
