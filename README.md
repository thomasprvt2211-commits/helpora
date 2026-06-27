# Helpora

Free online tools for students, workers, parents, and everyday users — plain HTML, CSS, and JavaScript.

## Tools

- Text Cleaner
- Study Planner
- Unit Converter
- Budget Calculator
- Image Resizer
- Market Watch (live currency + commodity prices)

## Market Watch — commodity prices on Vercel

Currency rates load directly in the browser from [Exchange Rate API](https://www.exchangerate-api.com).

Gold, silver, WTI oil, and Brent oil load through a Vercel serverless function at `/api/market`, which calls [Alpha Vantage](https://www.alphavantage.co) so your API key never reaches the browser.

### Setup on Vercel

1. Get a free Alpha Vantage API key at [alphavantage.co/support](https://www.alphavantage.co/support/#api-key).
2. Open your project on [Vercel](https://vercel.com/dashboard).
3. Go to **Project Settings → Environment Variables**.
4. Add:
   ```
   ALPHA_VANTAGE_API_KEY=your_key_here
   ```
5. Redeploy the project (or push a new commit).

### Test locally

Static files alone (`index.html`) will **not** run `/api/market`. Use the Vercel CLI:

```powershell
cd "C:\Users\Admin\OneDrive\Desktop\helpo"
npm i -g vercel
vercel dev
```

Create a `.env.local` file in the project folder (not committed):

```
ALPHA_VANTAGE_API_KEY=your_key_here
```

Then open the URL shown by `vercel dev` (usually `http://localhost:3000`), go to **Market Watch**, and confirm gold, silver, WTI, and Brent prices load.

## Deploy

Push to GitHub; Vercel redeploys automatically if the repo is connected.

```powershell
git add .
git commit -m "Add live commodity prices via Alpha Vantage proxy"
git push origin main
```
