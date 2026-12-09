
# Project: Rent Car Manager Sim

## Architecture Rules
- **Data-Driven Catalog:** Never hardcode vehicle stats in components or engine files. All vehicle models must load from `src/data/cars.json` matching `VehicleCatalogItem` in `src/types/game.ts`.
- **Parody Brand Names:** Never use real automaker trademarks in code, UI labels, or seed data. Always use the following parody brand mapping while keeping real model names intact:
  - Toyota → `Totoya`
  - Honda → `Honade`
  - Mitsubishi → `Mustibisha`
  - Daihatsu → `Dihasu`
  - Suzuki → `Sukiza`
  - BMW → `MBW`
  - Mercedes-Benz → `Mercury Bang`
  - BYD → `DYB`
  - Denza → `Zedan`
  - Mazda → `Masdo`
  - Range Rover → `Rang River`
  - Land Rover → `Long River`
  - Audi → `Haduwi`
  - Volkswagen → `Valakwegan`
  - Geely → `Gilaa`
  - Baic → `Jahad`
  - Wuling → `Walang`
  - Cadillac → `Kedelok`
  - Chevrolet → `Cepilit`
  - Ford → `Prot`
  - Tesla → `Telson`
  - Nissan → `Nii-chan`
  - XPeng → `GePenk`
  - Aion → `Anio`
  - Datsun → `Sundats`
  - GWM → `GMWu`
  - Volvo → `Valov`
  - Renault → `Renoir`
  - Vinfast → `Finslow`
  - DFSK → `D OKB`
  - Mini → `Huga`
  - Skoda → `Sodaqo`
  - Porsche → `Pawse`
  - GMC → `MCG`
  - Lexus → `Laxias`
  - Hyundai → `Huyandi`
  - Jeep → `Jaip`
  - Kia → `KOE`
  - Genesis → `Genosei`
  - Rolls-Royce → `Rolled-Rocks`
  - Brabus → `Berhembus`
  - Maybach → `Embach`
  - Mercedes-AMG → `Mercury ODM`
  - MG → `Ge'eM`
  - Jetour → `Jotor`
  - Jaecoo → `Jekoc`
  - Chery → `Stroberi`
  - Hino → `Hayino`
  - Scania → `Snaika`
  - MAN → `PRIA`
  - Isuzu → `Ahzusi` 

- **Parody Bank Names:** 
  - BRI → `Bank BRO`
  - BNI → `Bank BINI` 
  - Mandiri → `Bank Manja` 
  - Bank Indonesia → `Bank Nusantara` 
  - BCA → `Bank BACA` 
  - OCTO → `Bank TACO`
  - BTN → `Bank BOTANIS`.

- **Scope Exclusions:** Do NOT add gacha, loot boxes, or card-collection mechanics. Players acquire vehicles strictly via cash purchase or installment financing (12–60 month tenors).
- **State & Persistence:** Manage all mutable game state in `src/store/useGameStore.ts` using Zustand with `localStorage` persistence and JSON save export/import.
- **Simulation Separation:** Keep time progression, customer demand generation, loan amortization, fuel consumption, and condition wear as pure functions inside `src/engine/simulation.ts`.
- **Currency & Units:** Format money in Indonesian Rupiah (`IDR`, e.g., `Rp 350.000`), distance in `km`, and fuel efficiency in `km/L`.
- **Localization & Auto-Translate Safety:** Wrap new UI labels in `t('English text')` (do not edit `src/i18n/id.json` unless asked), and wrap IDR amounts, license plates, and parody brand/model names in `<NoTranslate>`.
- **24x Fast-Forward Feature:** Refrain adding it into Tutorial at all cost, keep it as a hidden feature where players will found it by accident

## File Layout
- `src/data/cars.json` — Static vehicle specifications (editable manually by user).
- `src/types/game.ts` — Shared TypeScript types and interfaces.
- `src/store/useGameStore.ts` — Zustand store and player actions.
- `src/engine/simulation.ts` — Tick-based simulation engine.
- `src/components/` — Modular UI views (HUD, Dealership, Fleet, Dispatch, Finance, Map).

## Tutorial
- Do not update the Tutorial unless I asked you to, but you may remind me if we haven't updated the Tutorial after a long time


## Verification
- Always verify TypeScript compilation with `npm run build` before finishing a task.


## Tutorial and Translation
- After verifying, always check for Tutorial and Translation. See if something need to be updated 
