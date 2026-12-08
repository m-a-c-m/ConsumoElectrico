# Electricity Consumption Calculator

**Free Electricity Consumption Calculator.** Estimate the energy use and cost of any appliance from its wattage, days and hours of use, with flat or time-of-use tariffs. 100% in your browser. No sign-up, no ads.

🌐 **Live demo:** [miguelacm.es/tools/consumo-electrico](https://miguelacm.es/tools/consumo-electrico)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## ✨ Features

- **Appliance cost:** Estimates kWh and cost from wattage, days and hours of use.
- **Time-of-use tariffs:** Peak, mid-peak and off-peak hours priced separately, or a single flat price.
- **Clear number input:** Accepts a decimal comma or point, and rejects ambiguous thousands separators such as `1.500` instead of guessing.
- **100% private:** All calculations run locally in your browser. Nothing is uploaded.
- **Open source:** MIT license, use it freely.

---

## 🚀 Run locally

```bash
git clone https://github.com/m-a-c-m/ConsumoElectrico.git
cd ConsumoElectrico
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables (optional)

```env
NEXT_PUBLIC_SITE_URL=https://miguelacm.es/tools/consumo-electrico
NEXT_PUBLIC_EMBED_URL=https://miguelacm.es/tools/consumo-electrico
```

---

## 📦 Embed on your website

```html
<iframe
  src="https://miguelacm.es/tools/consumo-electrico"
  width="100%"
  height="700"
  style="border:none;border-radius:12px;"
  title="Electricity Consumption Calculator — miguelacm.es"
  loading="lazy"
></iframe>
```

Or link to it with attribution:

```html
<a href="https://miguelacm.es/tools/consumo-electrico" target="_blank" rel="noopener">
  Electricity Consumption Calculator — free tool by MACM
</a>
```

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org) | 16 | React framework |
| [TypeScript](https://www.typescriptlang.org) | 5 | Type safety |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Styling |

---

## 📄 License

MIT © [Miguel Ángel Colorado Marin (MACM)](https://miguelacm.es)

Built by **[MACM](https://miguelacm.es)**, Full Stack Developer & Cybersecurity Specialist from Guadalajara, Spain.

- 🌐 Portfolio: [miguelacm.es](https://miguelacm.es)
- 💼 LinkedIn: [linkedin.com/in/macm](https://www.linkedin.com/in/macm/)
- 🐙 GitHub: [github.com/m-a-c-m](https://github.com/m-a-c-m)
