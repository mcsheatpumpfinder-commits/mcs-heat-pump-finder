# UK Heat Pump Directory

Next.js directory of MCS air source heat pump installers. Every `.csv` file in `data/` is loaded automatically.

## CSV columns

`Business_Name`, `Town_City`, `County_Region`, `Postcode`, `Phone`, `Website`, `Email`, `MCS_Certified`, `Offers_BUS_Grant`, `Summary`, `Featured`

`Featured` is optional. Set it to `Yes` to pin that installer to the top of search results and town pages with a Featured & Verified badge. Any other value, or a missing column, is treated as not featured.

`MCS_Certified` and `Offers_BUS_Grant` accept `Yes` or `No`. Other wording, including `Not mentioned`, is treated as not offered.

Town values such as `Leeds (Yeadon)` become a locality page and a city page. Installers are also listed for towns named in their summary.

## Scripts

```bash
npm run dev
npm run build
npm run lint
```

Quote and claim forms post to Web3Forms. The access key lives in `.env.local` as `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` and is not committed. On Cloudflare Pages, set that same variable in the project environment before the build.

## Cloudflare Pages

Use the Next.js (Static HTML Export) preset.

- Build command: `npx next build`
- Build output directory: `out`

Contact addresses are `hello@mcsheatpumpfinder.co.uk` for homeowners and `listings@mcsheatpumpfinder.co.uk` for listing claims.
