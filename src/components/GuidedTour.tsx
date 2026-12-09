import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { LanguageToggle } from './LanguageToggle';
import { createPortal } from 'react-dom';
import { EyeOff, MousePointerClick } from 'lucide-react';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';

export type TourTab = 'garage' | 'dealership' | 'map' | 'finance' | 'upgrades';

/** Game facts a step can wait for */
interface TourFacts {
  fleetCount: number;
  hasActiveRental: boolean;
}

interface TourStep {
  id: string;
  /** Matches a `data-tour="…"` attribute in the UI. No target = centred card. */
  target?: string;
  /** Tab to switch to when the step starts */
  tab?: TourTab;
  title: string;
  body: React.ReactNode;
  /** The player must click the highlighted element to continue */
  clickToAdvance?: boolean;
  /** The player must do something in the game; the step ends by itself when this becomes true */
  until?: (f: TourFacts) => boolean;
  /** What to do when the player can't or won't take the action */
  skipLabel?: string;
  /** Runs once when the step starts */
  onEnter?: () => void;
  nextLabel?: string;
}

const B: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <strong className="font-semibold text-slate-100">{children}</strong>
);

const Pill: React.FC<{ tone: 'sky' | 'amber'; children: React.ReactNode }> = ({ tone, children }) => (
  <span
    className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${
      tone === 'sky' ? 'bg-sky-500/20 text-sky-300' : 'bg-amber-500/20 text-amber-300'
    }`}
  >
    {children}
  </span>
);

/** Renders a translated sentence where **double asterisks** mark bold words */
const Rich: React.FC<{ children: string }> = ({ children }) => (
  <>
    {children.split('**').map((part, i) => (i % 2 === 1 ? <B key={i}>{part}</B> : <React.Fragment key={i}>{part}</React.Fragment>))}
  </>
);

function buildSteps(spawnRequest: () => void, t: (english: string) => string): TourStep[] {
  return [
    {
      id: 'welcome',
      title: t('Welcome! Let me show you around'),
      body: (
        <>
          <p><Rich>{t('You run a **car rental company**. Buy cars, rent them to customers and earn more than you spend.')}</Rich></p>
          <p><Rich>{t('Your company name, colour and **HQ city** are set. The city decides your licence plate, where customers book trips, and your payouts, fuel, wear and taxes.')}</Rich></p>
          <p><Rich>{t('This tour is hands-on: I\'ll point at each button, and a few times you\'ll press it yourself. The game stays paused, so there\'s no rush.')}</Rich></p>
        </>
      ),
      nextLabel: t("Let's go"),
    },
    {
      id: 'cash',
      target: 'hud-cash',
      title: t('Your money'),
      body: (
        <p><Rich>{t('This is your **cash**. How much you start with depends on your **Starter Background**: **Born Rich** Rp 250 juta, **Lucky Guy** Rp 150 juta, **Pure Grit** Rp 100 juta. Buying cars, fuel, repairs and loan installments take it down. Rentals bring it back up. Cash can go negative, but late installments then cost reputation, and below **−Rp 20.000.000** with no credit left, the game offers you a fresh start.')}</Rich></p>
      ),
    },
    {
      id: 'reputation',
      target: 'hud-reputation',
      title: t('Reputation'),
      body: (
        <>
          <p><Rich>{t('**Reputation** goes up when you finish trips well and down when things go wrong. Higher reputation means customers offer better prices. The number in brackets is how many cars you own.')}</Rich></p>
          <p><Rich>{t('The number is your **Overall** reputation, a blend of **B2C** (passenger rentals) and **B2B** (pickups and cargo vehicles). Hover it, or tap it on a phone, to see both with their trip counts. Banks read Overall; retail bookings and VIP jobs read B2C.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'speed',
      target: 'hud-speed',
      title: t('Clock and speed buttons'),
      body: (
        <>
          <p><Rich>{t('The game has its own clock. **Pause** stops everything, and **½x, 1x, 2x, 4x** run it faster or slower. At 1x, one game hour passes every 1.5 seconds.')}</Rich></p>
          <p><Rich>{t('In a hurry? Tap **4x** **three times in a row** (or press the **3** key three times) to reach **12x**. One more tap brings you back to **4x**.')}</Rich></p>
          <p><Rich>{t('Tip: press **Space** to pause or resume quickly. Pause whenever you want to think.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'next-action',
      target: 'next-action',
      title: t('The "what now?" bar'),
      body: (
        <>
          <p><Rich>{t('Every tab starts with this bar. It looks at your game and tells you the **next sensible thing to do**, with a button that takes you there: buy a car, answer a customer, refuel, or deal with trouble.')}</Rich></p>
          <p className="text-xs text-slate-400"><Rich>{t('When you are unsure what to do, read it first. It shows while tips are on (Settings).')}</Rich></p>
        </>
      ),
    },
    {
      id: 'go-dealership',
      target: 'tab-dealership',
      title: t('Step 1: visit the dealership'),
      clickToAdvance: true,
      body: (
        <p><Rich>{t('Your company already owns **one new car** from your starter background: **Born Rich** gets an electric SUV, **Lucky Guy** a random LCGC and **Pure Grit** a seven-seat LCGC. The **Born Rich** car is a **Starter Gift**: selling it pays **Rp 0**. Press the highlighted **Dealership** tab to see what is for sale.')}</Rich></p>
      ),
    },
    {
      id: 'new-vs-used',
      target: 'dealer-toggle',
      tab: 'dealership',
      title: t('New cars vs Used cars'),
      body: (
        <>
          <p>
            <Pill tone="sky">{t('New Cars')}</Pill>{' '}
            <Rich>{t('Full price, but they earn the **full rental income**, break down rarely and arrive in your company colour.')}</Rich>
          </p>
          <p>
            <Pill tone="amber">{t('Used Cars')}</Pill>{' '}
            <Rich>{t("Often **30–50% cheaper** and marked **(Used)**. In exchange they earn **5–20% less** per rental, wear out and break down faster, and arrive in **their own paint**.")}</Rich>
          </p>
          <p className="text-xs text-slate-400"><Rich>{t('Rule of thumb: new = safe and steady. Used = a cheap way to grow faster when cash is tight.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'classes',
      target: 'dealer-toggle',
      tab: 'dealership',
      title: t('Body styles and tiers'),
      body: (
        <>
          <p><Rich>{t('The top tabs sort cars by **body style**: **LCGC**, **City Car**, **MPV**, **SUV**, **Sedan**, **Sport** (coupes and convertibles) and **Commercial** (pickups and vans).')}</Rich></p>
          <p>
            <Pill tone="amber">{t('Premium')}</Pill>{' '}
            <Rich>{t('Business and wedding cars. They serve **Premium** bookings, mostly from companies, and any ordinary class below.')}</Rich>
          </p>
          <p>
            <Pill tone="sky">{t('Special')}</Pill>{' '}
            <Rich>{t('Flagships and exotics, the highest class. Only these can serve **VIP jobs**.')}</Rich>
          </p>
          <p><Rich>{t('A **4x4** badge marks four-wheel drive for rough roads and remote relief. It sits on SUVs and pickups and pays higher annual tax.')}</Rich></p>
          <p><Rich>{t('Press **Inspect details** to flip a car card and see its **wear, tax and return**; it works in the **Garage** too. If the game feels slow, switch **3D** to **2D** at the top of the screen.')}</Rich></p>
          <p><Rich>{t('Type in the **search box** (a brand, model, **SUV**, **premium**, **EV**, **AWD**...) or use the **Tier** buttons and **4x4 only** to narrow the list, then **sort** by price, daily rate or efficiency.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'powertrain',
      target: 'dealer-toggle',
      tab: 'dealership',
      title: t('Petrol, Hybrid or Electric?'),
      body: (
        <>
          <p><Rich>{t('Cars with no tag run on **petrol or diesel**: the cheapest to service, with normal wear and the full annual tax.')}</Rich></p>
          <p>
            <Pill tone="sky">HEV</Pill>{' '}
            <Rich>{t('A **hybrid** wears **15% less** and pays **50% less annual tax (PKB)**, but routine service costs **25% more**. It needs **RON 92 or better**, never Pertalite.')}</Rich>
          </p>
          <p>
            <Pill tone="sky">EV</Pill>{' '}
            <Rich>{t('An **electric** car wears **30% less** and pays **85% less PKB**, but routine service costs **35% more**. It **charges** instead of refuelling, so watch its range.')}</Rich>
          </p>
          <p>
            <Pill tone="sky">PHEV</Pill>{' '}
            <Rich>{t('A **plug-in hybrid** sits in between: **20% less** wear, **65% less PKB** and **30% dearer** service. No Pertalite either.')}</Rich>
          </p>
          <p><Rich>{t('Green occasions such as **Earth Day**, summits and foreign state visits book **Special Charters** and **VIP jobs** that accept only **hybrid or electric** cars, some of them **fully electric** only. **Non-ATPM** cars are imports that pay **25%** more annual tax (PKB); the flagship ones can serve VIP jobs. In the Dealership, filter by **powertrain**, **seats**, **transmission** and **legality** to find what you need.')}</Rich></p>
          <p className="text-xs text-slate-400"><Rich>{t('The 5-year plate renewal costs the same for every type.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'click-used',
      target: 'dealer-used-tab',
      tab: 'dealership',
      clickToAdvance: true,
      title: t('Take a peek at Used Cars'),
      body: <p><Rich>{t('Press the highlighted **Used Cars** button to see what\'s for sale.')}</Rich></p>,
      skipLabel: t('Skip'),
    },
    {
      id: 'used-card',
      target: 'dealer-used-card',
      tab: 'dealership',
      title: t('Reading a used car card'),
      body: (
        <>
          <p><Rich>{t('The **condition bar** shows how worn it is (green is good, red is rough). **km** and **year** tell you its age. Some **older generations**, from **2018** on, are sold **only here**. The **income cut** is how much less it earns on every rental.')}</Rich></p>
          <p><Rich>{t('The car drawing is outlined in the unit\'s **paint colour** (new cars show your company colour). Dark paints get a soft grey glow so they stay visible.')}</Rich></p>
          <p><Rich>{t('The colour line shows whether it matches your fleet. A **respray** is optional and done later in the Garage; its price is shown.')}</Rich></p>
          <p><Rich>{t('In a hurry? For a car in another colour, **Buy & Respray** (or **Sign & Respray** on a lease) pays the fee up front, and the car spends **24 hours** in the paint booth.')}</Rich></p>
          <p><Rich>{t('**Plate city** matters too: a car with another city\'s plate pays **10% extra annual tax** until you re-plate it (a **mutasi**, a small fee).')}</Rich></p>
        </>
      ),
    },
    {
      id: 'refurbished',
      target: 'dealer-refurb-tab',
      tab: 'dealership',
      title: t('Certified Refurbished'),
      body: (
        <>
          <p><Rich>{t('A third lot: **2018–2022** models and the odd recent fleet return, already restored to **85–92%** condition. The price is **78–88%** of the list price, and the whole stock changes every **3 days**.')}</Rich></p>
          <p><Rich>{t('The catch: **1 of 2** full overhauls is already used, loans run **36 months** at most at **1,5%** over new-car rates, and they resell for much less than you paid.')}</Rich></p>
          <p><Rich>{t('Refurbished cars, and any **2018–2022** model wherever you bought it, earn **8% less** per rental. They count as used, so no **Special Charters** needing a new unit and no **VIP jobs**.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'click-new',
      target: 'dealer-new-tab',
      tab: 'dealership',
      clickToAdvance: true,
      title: t('Back to New Cars'),
      body: <p><Rich>{t('Press **New Cars** to go back. When in doubt, new is the simplest choice.')}</Rich></p>,
      skipLabel: t('Skip'),
    },
    {
      id: 'buy',
      target: 'dealer-buy',
      tab: 'dealership',
      title: t('Buying your next car'),
      body: (
        <>
          <p><Rich>{t('**Buy Cash** pays the full price now. **Finance** lets you pay a part now (down payment) and the rest in monthly installments. You pick the **bank**: each lends at the **Bank Nusantara** base rate plus its own spread, and the better banks need more reputation.')}</Rich></p>
          <p><Rich>{t('No need to buy now: your first car is ready to earn. Come back when you can afford to grow.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'go-garage',
      target: 'tab-garage',
      title: t('Step 2: use your car'),
      clickToAdvance: true,
      skipLabel: t('Skip'),
      body: (
        <p><Rich>{t('Now go to the **Garage** tab, where your cars and customer bookings live.')}</Rich></p>
      ),
    },
    {
      id: 'fleet-card',
      target: 'fleet-card',
      tab: 'garage',
      title: t('Your car'),
      body: (
        <>
          <p><Rich>{t('Each car shows its **plate** (starting with your HQ city\'s code, and your company colour dot), its status (**Ready** = available), **Condition** and **Fuel**.')}</Rich></p>
          <p><Rich>{t('Below are the buttons: **Refuel** fills the tank (it shows the price per litre), **Service** repairs wear, and **Sell Unit** sells the car. A car needs fuel above 20% and condition above 25% to go out.')}</Rich></p>
          <p><Rich>{t('Press **Reserve** to hold a car back for yourself: auto-dispatch will skip it (auto-refuel and auto-repair still work), and you can still send it out by hand. With **Auto-Dispatch Level 4**, reserved cars are also the first choice for accepted VIP jobs. Use the **Reserved** filter to find these cars.')}</Rich></p>
          <p><Rich>{t('A car that is out on a trip has a **Reserve Next** button. Press it and the car is reserved the moment it returns, so auto-dispatch cannot send it straight out again. Press **Reserved Next** to cancel.')}</Rich></p>
          <p><Rich>{t('A car in another colour is **off-brand**. As Personal it earns the same, but a **CV or PT** earns **5% less** with it, and off-brand cars can never take **Special Charters** or **VIP jobs**. **Respray** it in the Garage: it is away for **24 hours**. Changing your company colour leaves cars in their old paint.')}</Rich></p>
          <p><Rich>{t('From **100.000 km** of wear (or on a worn used car) an idle car can be overhauled. A **Half Overhaul** (about **10%** of its new price, **24 hours**) restores condition and takes **80.000 km** off the wear mileage. A **Full Overhaul** (about **22%**, **48 hours**) resets the wear mileage, removes used-car age wear and halves any used income cut. Hybrids cost **15%** more and electric cars **25%** more. The odometer never goes back, and an overhaul alone leaves a used car marked **Used**.')}</Rich></p>
          <p><Rich>{t('After a **Full Overhaul**, a used car can get a **Restoration** (**72 hours**). It costs **6%** of the new price plus **2%** for each year of age when bought (at most **20%**). The **Used** mark and income cut come off and it is repainted, so **Special Charter** and **VIP** clients accept it. Condition is not repaired, and resale value does not go up.')}</Rich></p>
          <p><Rich>{t('A car takes only **2 full overhauls**, and the second costs **35%** more. After each one it spends **1.000 km** in **Inreyen** (break-in): **20% slower**, but with **no mechanical breakdowns**.')}</Rich></p>
          <p><Rich>{t('**Mileage matters.** Above **50.000 km** a car wears **10%** faster and costs **5%** more to service; above **100.000 km** it is **25%** and **15%**; above **150.000 km** **45%** and **30%**; above **200.000 km** **70%** and **50%**. A **High Mileage** badge (amber, then red) says when to think about reselling. On used cars, age and mileage wear together stop at **double**.')}</Rich></p>
          <p><Rich>{t('A **bank icon** with numbers such as **(3/36)** beside a car means it is still on **leasing**: installments paid out of the total. It disappears once the loan is paid off.')}</Rich></p>
          <p><Rich>{t('The **Bulk Actions** bar above your cars handles the whole garage; press **Expand** to open it. It can refuel and service every **Ready** car below **90%**, overhaul all that qualify, switch insurance, respray off-colour cars and set the petrol grade. It shows the count and price first, asks you to confirm from **Rp 25 juta**, and stops when your cash runs out.')}</Rich></p>
          <p className="text-xs text-slate-400"><Rich>{t('With 4 or more cars, filters and a compact list appear above the cars to keep a big fleet manageable.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'garages',
      target: 'garage-bar',
      tab: 'garage',
      title: t('Garages and parking'),
      body: (
        <>
          <p><Rich>{t('Cars are kept in **garages**. You start with a free **Home Carport** (**3 slots**). Press **Property & Garages** to lease more: a **Personal** business holds **1** garage, a **CV 3** and a **PT 8**. To swap your only one, press **End lease** first.')}</Rich></p>
          <p><Rich>{t('A lease takes **3 months** of rent as a deposit, and **80%** comes back when you end it. Rent is paid every 30 days and follows your city\'s minimum wage. Unpaid for **3 days**, you are **evicted** until it is paid.')}</Rich></p>
          <p><Rich>{t('Each kind has its own perks and drawbacks, listed on its card. Use the **Garage** selector on a car to move it.')}</Rich></p>
          <p><Rich>{t('A car without a slot is in **Overflow**. On the **Street (Parkir Liar)** it is fined **Rp 150 ribu** a day, wears **twice** as fast and doubles the pawn risk. A **Mall Lot (Parkir Titipan)** costs **Rp 100 ribu** a day with none of that. Roadside Assistance makes both cheaper.')}</Rich></p>
          <p><Rich>{t('During a **Banjir**, low cars parked at a Home Carport, Suburban Yard, Ruko or on the street lose condition. A **CBD Hub**, **Industrial Depot**, **flood wall** or **Mall Lot** keeps them dry.')}</Rich></p>
          <p><Rich>{t('A **PT** can buy property outright (**SHM/HGB**): no rent, a yearly **0,25%** property tax, and it sells back at **85%**. Only owned property takes add-ons: **Fast charger**, **Flood wall** and **Canopy & CCTV**.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'commercial',
      target: 'garage-bar',
      tab: 'garage',
      title: t('Commercial trucks and Uji KIR'),
      body: (
        <>
          <p><Rich>{t('**Commercial trucks** (pickups, vans, box trucks, reefers, open beds) earn from **Sewa Niaga** freight charters, paid and judged on your **B2B** score. Heavy rain spoils **open** loads: **−30%** pay and **−2** B2B. Freight wears the truck **25%** more and burns **20%** more fuel.')}</Rich></p>
          <p><Rich>{t('Reefers, open beds and big boxes need a **CV** or higher. Box and heavy trucks are **zoned** out of the Home Carport and CBD Hub; open beds and big boxes only fit a Suburban Yard or Industrial Depot.')}</Rich></p>
          <p><Rich>{t('Every **6 months** a commercial truck needs its **Uji KIR** (**Rp 350 ribu** light, **Rp 650 ribu** medium and heavy). Press **Renew KIR** when the badge turns amber. Expired, it cannot be dispatched and draws a **Rp 250 ribu** Dishub fine on the street. A Financial Manager renews it for you.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'protection',
      target: 'fleet-card',
      tab: 'garage',
      title: t('Protect your cars'),
      body: (
        <>
          <p><Rich>{t('Every car comes with **TLO** insurance. Switch a car to **All Risk** (about **3,5%** of its new price per year, renewed by itself) and a collision costs you only **Rp 500 ribu**. With TLO you pay the whole body repair (**4–8%** of the price).')}</Rich></p>
          <p><Rich>{t('Accidents are likelier in **rush hour**, on **rural or highland** roads and with a car below **60%** condition. When a renter crashes, the trip **ends on the spot** and you **keep the full payout**. The car is towed home and spends **1–2 days** in the workshop, which gives back the condition the crash took. Your own **Roadside Assistance** tows it free and without delay; otherwise a tow costs **Rp 750 ribu** in town or **Rp 1,5 juta** between towns and adds **12 hours**.')}</Rich></p>
          <p><Rich>{t('Petrol cars let you pick **RON 90** or **RON 92+**. **RON 92+** costs **15%** more at every refuel and is the default for **SUVs, pickups, 4x4, Premium and Special** cars and any car from **Rp 350 juta**. On RON 90 those engines **knock**: **40%** faster wear and now and then a fouled injector (**Rp 2,5–8 juta**).')}</Rich></p>
          <p><Rich>{t('In **Jakarta, Semarang and Surabaya**, a **Banjir** can last **2–4 days**. **SUVs of every tier, pickups and 4x4** are flood-proof. Their bookings then pay **25%** more, but a petrol or diesel **LCGC or City Car** sent out risks **water-hammer**: **Rp 15–35 juta** and **3 days** in the workshop. All Risk covers **70%** of it, TLO nothing. Auto-dispatch keeps low cars without All Risk at home.')}</Rich></p>
          <p><Rich>{t('**Safety net:** while your cash is under **Rp 100 juta**, there are no crashes, no water-hammer and no pawned cars, so you can recover.')}</Rich></p>
          <p><Rich>{t('A rental of **2 days or more** carries a small risk (higher for **MPV, SUV and Premium**) that the renter **pawns the car**: no rent, **5–10 days** missing and **35%** condition lost, or never found and insurance pays **85%** of its new price. The **GPS Tracker & Kill-Switch** in Upgrades (**Rp 18 juta**, PT **Rp 35 juta**) brings it back in **24 hours** (**12** with a Corporate Lawyer) with only **5%** wear.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'request',
      target: 'request-card',
      tab: 'garage',
      title: t('A customer wants a car!'),
      onEnter: spawnRequest,
      body: (
        <>
          <p><Rich>{t('This is a **booking request**. It tells you who wants a car, where they\'re going, how many days, and the money you\'ll get (**payout**). Requests **expire**, so answer them in time.')}</Rich></p>
          <p><Rich>{t('The tag shows the **class** wanted: LCGC, City Car, MPV, SUV, 4x4, Premium or Special. Vans count as MPV, pickups as SUV and ordinary sedans as City Car. A higher-class car can take it as a free upgrade at the same pay, but it\'s usually not worth it.')}</Rich></p>
          <p><Rich>{t('Watch for two badges. **Rural / Highland** means rough roads: a **4x4** sent there earns **+15%** and wears **30% less**. **4x4 Mandatory** means only a 4x4 can do it (no other class, however fancy). It pays true 4x4 rates.')}</Rich></p>
          <p><Rich>{t('From **45%** reputation (and no PR scandal), a **Special Charter** may appear with a purple badge. It pays **double**, but only takes a unit **bought new**, in the upper price range of its class, with **85%+ condition** and **80%+ fuel**. No LCGC. If a breakdown is left unfixed or police stop the car over unpaid tax, you lose the pay and **4 reputation** and pay a **penalty of 1.5× the booking**. A clean job gives **+1**. Auto-Dispatch needs **Level 2** to take one.')}</Rich></p>
          <p><Rich>{t('Some Special Charters are **Petrolhead Charters**: they pay **2.2×** but accept only **pure petrol or diesel** cars, never a hybrid or EV, and some demand a **manual**. Well-kept used cars are welcome. Of the Special tier only **performance coupes** count.')}</Rich></p>
          <p className="text-xs text-slate-400"><Rich>{t('This first one is a gift to practise with. Normally new requests show up as the clock runs.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'dispatch',
      target: 'dispatch-controls',
      tab: 'garage',
      title: t('Send your car out'),
      until: (f) => f.hasActiveRental,
      skipLabel: t('Skip'),
      body: (
        <p><Rich>{t('The dropdown lists your cars that fit this booking, and the **★ best match** is already picked. Press **Dispatch**. The car drives to the customer, they rent it, and it drives back. You get paid when it returns.')}</Rich></p>
      ),
    },
    {
      id: 'go-map',
      target: 'tab-map',
      title: t('Step 3: watch it drive'),
      clickToAdvance: true,
      skipLabel: t('Skip'),
      body: <p><Rich>{t('Press the **Live Map** tab to follow your car.')}</Rich></p>,
    },
    {
      id: 'map',
      target: 'map-view',
      tab: 'map',
      title: t('Live map'),
      body: (
        <>
          <p><Rich>{t('Your cars drive on **real roads** and show their speed in km/h. Rush hour makes them slower.')}</Rich></p>
          <p><Rich>{t('Sometimes something happens on the road (a flat tire, overheating, a dead battery, or **running out of fuel**). The game **pauses** and asks you to pick one of two options. Both have trade-offs, so just choose what feels right.')}</Rich></p>
          <p className="text-xs text-slate-400"><Rich>{t('Tip: send cars out with a full tank. The Garage warns you when a trip needs more fuel than the car has.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'run',
      target: 'hud-speed',
      title: t('Start the clock'),
      clickToAdvance: true,
      skipLabel: t('Not yet'),
      body: (
        <p><Rich>{t('The game is still paused. Press **1x** (or 2x) to let time pass and watch your car earn money.')}</Rich></p>
      ),
    },
    {
      id: 'tools',
      target: 'hud-tools',
      title: t('Handy buttons up here'),
      body: (
        <>
          <p><Rich>{t('**Car Visuals** (the car icon beside the language switch) shows or hides the car drawings on Dealership and Garage cards.')}</Rich></p>
          <p><Rich>{t('**Save** stores your game in your account (it also does this every minute). **Help** reopens this tour, **EN | ID** switches the language (English or Bahasa Indonesia), and the sun/moon switches **light and dark mode**. The **menu** button holds Settings, your company name, colour and **HQ relocation**, save files, starting a new game and signing out.')}</Rich></p>
          <p><Rich>{t('The server admin may post a **notice** at the top of the screen, sometimes as **running text** or lines taking turns; hold it (or point at it) to pause the running text. Before **maintenance**, the game pauses, saves to your account and signs you out; sign in again once it is over.')}</Rich></p>
          <p><Rich>{t('The admin can also send **events**: a cash or reputation gift, a VIP or relief offer, or a market event such as a holiday rush. A **News from the game admin** pop-up tells you what arrived. If you are away, it reaches you when you return, as long as the admin is still holding it.')}</Rich></p>
          <p><Rich>{t('Got an idea, found a bug, or think something is unfair? Press **Feedback** next to **Help** (on a phone it is in the **menu**) and write to the game owner. Your account name and a snapshot of your company go with it. You can send one message every **2 minutes**.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'finance',
      target: 'credit-lines',
      tab: 'finance',
      title: t('Banks, loans and credit lines'),
      body: (
        <>
          <p><Rich>{t('**Bank Nusantara** reviews its base rate every 90 days, and new loans follow it. Rates you already signed stay fixed.')}</Rich></p>
          <p><Rich>{t('Each bank you qualify for lends **working capital** once (12–36 months): quick cash when you are short. Any loan can be settled early with **Early Payoff** (2% fee), or all at once with **Pay Off All Loans**.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'upgrades',
      target: 'tab-upgrades',
      tab: 'upgrades',
      title: t('Later: Upgrades'),
      body: (
        <>
          <p><Rich>{t('When you have spare cash, the **Upgrades** tab lets you grow smarter. **Auto-Dispatch** sends cars to bookings for you (and, at Level 4, to VIP jobs), an **In-House Repairman** services and refuels your cars, **Roadside Assistance** fixes breakdowns on the spot, and **Legal Counsel** protects you from lawsuits.')}</Rich></p>
          <p><Rich>{t('From **Level 2**, the mechanic also sends idle cars for a **Half Overhaul** by itself once their extra wear reaches **25%** (about **100.000 km**), as long as you have the cash. The **Master workshop** lets you set that from **10%** to **50%**, and you can switch it off. A **Full Overhaul** is always your own decision.')}</Rich></p>
          <p><Rich>{t('The top in-house mechanic level, the **Master workshop**, cuts the price of both overhauls by **25%**. Lower levels give no overhaul discount.')}</Rich></p>
          <p><Rich>{t('A **CV** or **PT** can set up a **Finance Office**. Level 1, the **Finance & Tax Desk** (**Rp 25 juta**), lets you hire a **Financial Manager** from 3 candidates who change **once a week**, paid every 30 days as a share of your HQ city minimum wage. You can reroll them up to **3 times a month**, and the price doubles each time (**Rp 5 juta**, **Rp 10 juta**, **Rp 20 juta**).')}</Rich></p>
          <p><Rich>{t('With a manager at the desk, vehicle tax and plate renewals are **paid automatically 3 days early** and toll bypasses are paid for you, as long as you have the cash. Money market funds are sold (arriving the next day) when bills are close. A **PT without a manager** pays **10%** more overhead and PPh Badan.')}</Rich></p>
          <p><Rich>{t('Level 2, the **Treasury & Investment Desk** (**Rp 75 juta**), lets the manager **invest your surplus cash** into Deposito and Reksadana, keeping at least **Rp 30 juta** or two months of bills, and using at most **80%** of your investment limit. Switch **Auto-Invest** off any time.')}</Rich></p>
          <p><Rich>{t('Under that switch, set your own **Auto-Invest limit**: the most the manager may have invested (it starts at **Rp 500 juta**), or tick **No limit**. Your own investments don\'t count, and lowering the limit sells nothing. A **CV** is still held to **Rp 280 juta** in total.')}</Rich></p>
          <p><Rich>{t('If an **Audit Alert** appears, **fire the manager within 48 hours** or they run away with **25%** of your cash and Reksadana, up to **Rp 250 juta**. Time deposits are safe.')}</Rich></p>
          <p><Rich>{t('Keep a **Corporate Lawyer Retainer** as insurance: if a manager runs away, each level wins back **10%** of the stolen money after **7 days**, up to **50%** at the top level. With **no retainer** you get **nothing** back.')}</Rich></p>
          <p><Rich>{t('The retainer also sues a renter who crashes a car: each level wins back **15%** of what the crash cost you (the whole repair under TLO, the **Rp 500 ribu** deductible under All Risk), up to **75%**, paid **3 days** later. Flood damage is not recoverable.')}</Rich></p>
          <p><Rich>{t('Here you can also move up from **Personal** ownership (max 5 cars) to a **CV** or **PT** for a bigger fleet and lower tax.')}</Rich></p>
        </>
      ),
    },
    {
      id: 'finish',
      tab: 'garage',
      title: t("You're all set!"),
      nextLabel: t('Start playing'),
      body: (
        <>
          <p><Rich>{t('Check **Finance** to see every income and expense. Loan installments come out every 30 days, and each car pays **annual vehicle tax** (PKB) every 360 days plus a plate renewal every 5 years. Keep enough cash for them.')}</Rich></p>
          <p><Rich>{t('Cheap fuel is a trap with a price: **Pertalite** (cars under Rp 500 jt) and **Biosolar** (diesel) cost less, but rentals pay less and breakdowns come more often. Mixed tanks sit in between.')}</Rich></p>
          <p><Rich>{t('**Disaster-relief missions** pay nothing but are worth it. Below **30%** reputation they rescue it (+25 to +45). At **80%** or more they make your story go **viral**: 30 days of **+40% demand and +20% rates** plus a **25% tax credit**. Far-away sites in the east of Indonesia need a **4x4** and take 60 days.')}</Rich></p>
          <p><Rich>{t('Once your reputation reaches **85%**, **VIP bookings** can appear in the Garage. They are rare on ordinary days and busier in **August**, and pay very big. A clean job gives **+3** reputation. A failure pays nothing, costs **15** reputation and brings a **70% chance of a lawsuit** for **twice the pay** (lawyer upgrades lower the risk).')}</Rich></p>
          <p><Rich>{t('Accepting without a ready flagship asks you to confirm. If you own **no flagship** for the job, you may send a **substitute** (not an LCGC, enough seats, your fleet colour): **a quarter of the pay** and **−10** reputation, but no lawsuit if the trip goes well. If you **own one**, substitutes are **forbidden**, so make it ready in time. Auto-Dispatch never sends a substitute.')}</Rich></p>
          <p><Rich>{t('A **Getting started** checklist and little tips stay on each tab until you turn them off in Settings. On a phone, **swipe left or right** to move between tabs. Good luck, boss!')}</Rich></p>
        </>
      ),
    },
  ];
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PAD = 6;
const CARD_MAX_W = 380;

interface GuidedTourProps {
  open: boolean;
  activeTab: TourTab;
  setActiveTab: (tab: TourTab) => void;
  onClose: () => void;
}

/** Interactive walkthrough that spotlights real buttons and, at key moments, waits for the player to press them. */
export const GuidedTour: React.FC<GuidedTourProps> = ({ open, activeTab, setActiveTab, onClose }) => {
  const markTutorialSeen = useGameStore((s) => s.markTutorialSeen);
  const setTipsEnabled = useGameStore((s) => s.setTipsEnabled);
  const spawnTutorialRequest = useGameStore((s) => s.spawnTutorialRequest);
  const fleetCount = useGameStore((s) => s.fleet.length);
  const hasActiveRental = useGameStore((s) => s.fleet.some((v) => Boolean(v.activeRental)));

  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [cardH, setCardH] = useState(220);
  const [view, setView] = useState({ w: window.innerWidth, h: window.innerHeight });
  const cardRef = useRef<HTMLDivElement | null>(null);
  const scrolledFor = useRef<string | null>(null);

  const language = useGameStore((s) => s.language);
  const t = useT();
  // Rebuilt when the language changes so the titles follow it
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const steps = useMemo(
    () =>
      buildSteps(() => {
        if (useGameStore.getState().requests.length === 0) spawnTutorialRequest();
      }, t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [language, spawnTutorialRequest]
  );
  const step = steps[index];
  const last = index === steps.length - 1;
  const interactive = Boolean(step.clickToAdvance || step.until);

  const finish = useCallback(
    (turnOffTips = false) => {
      markTutorialSeen();
      if (turnOffTips) setTipsEnabled(false);
      setIndex(0);
      setRect(null);
      scrolledFor.current = null;
      onClose();
    },
    [markTutorialSeen, setTipsEnabled, onClose]
  );

  const advance = useCallback(() => {
    setIndex((i) => Math.min(i + 1, steps.length - 1));
  }, [steps.length]);

  // Restart whenever the tour is opened
  useEffect(() => {
    if (open) {
      setIndex(0);
      scrolledFor.current = null;
    }
  }, [open]);

  // Step entry: switch tab, run side effects
  useEffect(() => {
    if (!open) return;
    scrolledFor.current = null;
    cardRef.current?.scrollTo(0, 0);
    if (step.tab && step.tab !== activeTab) setActiveTab(step.tab);
    step.onEnter?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index]);

  // Steps that wait for a game action finish on their own once it happens
  const facts: TourFacts = { fleetCount, hasActiveRental };
  const doneByGame = Boolean(step.until?.(facts));
  useEffect(() => {
    if (!open || !doneByGame || last) return;
    const t = window.setTimeout(advance, 700);
    return () => window.clearTimeout(t);
  }, [open, doneByGame, last, advance]);

  // Steps that wait for a click on the highlighted element
  useEffect(() => {
    if (!open || !step.clickToAdvance || !step.target) return;
    const selector = `[data-tour="${step.target}"]`;
    const onClick = (e: MouseEvent) => {
      const el = document.querySelector(selector);
      if (el && e.target instanceof Node && el.contains(e.target)) {
        // Let the button's own handler run first (it switches tab, speed, etc.)
        window.setTimeout(advance, 0);
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [open, step, advance]);

  // Esc ends the tour
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, finish]);

  // Track the target element as the layout changes (tab switches, scrolling, resizing)
  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      setView((v) => (v.w === window.innerWidth && v.h === window.innerHeight ? v : { w: window.innerWidth, h: window.innerHeight }));
      if (cardRef.current) {
        const h = Math.round(cardRef.current.getBoundingClientRect().height);
        setCardH((prev) => (Math.abs(prev - h) > 1 ? h : prev));
      }
      const el = step.target ? document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`) : null;
      if (!el) {
        setRect((prev) => (prev === null ? prev : null));
        return;
      }
      if (scrolledFor.current !== `${index}`) {
        scrolledFor.current = `${index}`;
        const r0 = el.getBoundingClientRect();
        // Only scroll when the target isn't comfortably on screen
        if (r0.top < 90 || r0.bottom > window.innerHeight - 40) {
          el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      }
      const r = el.getBoundingClientRect();
      setRect((prev) =>
        prev &&
        Math.abs(prev.top - r.top) < 1 &&
        Math.abs(prev.left - r.left) < 1 &&
        Math.abs(prev.width - r.width) < 1 &&
        Math.abs(prev.height - r.height) < 1
          ? prev
          : { top: r.top, left: r.left, width: r.width, height: r.height }
      );
    };
    measure();
    const timer = window.setInterval(measure, 120);
    window.addEventListener('resize', measure);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', measure);
    };
  }, [open, step, index]);

  if (!open) return null;

  // Spotlight hole = target box + padding, clipped to the screen
  const hole = rect
    ? {
        top: Math.max(0, rect.top - PAD),
        left: Math.max(0, rect.left - PAD),
        right: Math.min(view.w, rect.left + rect.width + PAD),
        bottom: Math.min(view.h, rect.top + rect.height + PAD),
      }
    : null;
  const holeW = hole ? hole.right - hole.left : 0;
  const holeH = hole ? hole.bottom - hole.top : 0;

  // Card placement: on the roomier side of the spotlight, or at the bottom for big/unknown targets
  const cardW = Math.min(CARD_MAX_W, view.w - 24);
  let cardTop: number;
  let cardLeft: number;
  if (!hole) {
    cardTop = Math.max(12, (view.h - cardH) / 2);
    cardLeft = (view.w - cardW) / 2;
  } else {
    const below = view.h - hole.bottom;
    const above = hole.top;
    if (holeH > view.h * 0.55) {
      cardTop = view.h - cardH - 12;
    } else if (below >= cardH + 20 || below >= above) {
      cardTop = Math.min(hole.bottom + 12, view.h - cardH - 12);
    } else {
      cardTop = Math.max(12, hole.top - cardH - 12);
    }
    cardLeft = Math.min(Math.max(12, hole.left), view.w - cardW - 12);
  }

  // A long step on a small screen scrolls inside the card, so its title and buttons stay reachable
  cardTop = Math.max(12, cardTop);

  const dim = 'fixed bg-black/60 z-[1100]';

  return createPortal(
    <>
      {hole ? (
        <>
          <div className={dim} style={{ top: 0, left: 0, right: 0, height: hole.top }} />
          <div className={dim} style={{ top: hole.bottom, left: 0, right: 0, bottom: 0 }} />
          <div className={dim} style={{ top: hole.top, left: 0, width: hole.left, height: holeH }} />
          <div className={dim} style={{ top: hole.top, left: hole.right, right: 0, height: holeH }} />
          {/* Ring around the target; also blocks clicks on steps that only explain */}
          <div
            className={`fixed z-[1100] rounded-lg ring-2 ring-sky-400 ${interactive ? 'pointer-events-none animate-pulse' : ''}`}
            style={{ top: hole.top, left: hole.left, width: holeW, height: holeH, boxShadow: '0 0 24px rgba(56,189,248,0.45)' }}
          />
        </>
      ) : (
        <div className={`${dim} inset-0`} />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="false"
        aria-label={t('Guided tour')}
        className="fixed z-[1110] overflow-y-auto overscroll-contain rounded-xl border border-slate-600 bg-slate-900 p-4 shadow-2xl shadow-black/60"
        style={{ top: cardTop, left: cardLeft, width: cardW, maxHeight: view.h - 24 }}
      >
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-sky-400">
          <span>
            {t('Tour')} · {index + 1}/{steps.length}
          </span>
          <button onClick={() => finish()} className="normal-case tracking-normal text-slate-500 hover:text-slate-300">
            {t('Skip tour')}
          </button>
        </div>
        <h3 className="mt-1.5 text-base font-bold text-slate-50">{step.title}</h3>
        <div className="mt-2 space-y-2 text-[13px] leading-relaxed text-slate-300">{step.body}</div>

        {index === 0 && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-2">
            <span className="text-xs font-medium text-slate-300">{t('Language')}</span>
            <LanguageToggle />
          </div>
        )}

        {interactive && (
          <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-sky-500/10 px-2.5 py-1.5 text-xs font-semibold text-sky-300">
            <MousePointerClick className="h-4 w-4 shrink-0" />
            {doneByGame ? t('Great, moving on…') : t('Your turn: press the highlighted button.')}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            onClick={() => finish(true)}
            className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-300"
            title={t('Ends the tour and hides the checklist and tips. Turn them back on in Settings.')}
          >
            <EyeOff className="h-3 w-3" /> {t('Turn off tips')}
          </button>
          <div className="flex gap-2">
            {interactive && step.skipLabel && !doneByGame && (
              <button
                onClick={advance}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200"
              >
                {step.skipLabel}
              </button>
            )}
            {!interactive && (
              <button
                onClick={() => (last ? finish() : advance())}
                className="rounded-lg bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
              >
                {step.nextLabel ?? (last ? t('Start playing') : t('Next'))}
              </button>
            )}
          </div>
        </div>
      </div>
    </>,
    document.body
  );
};
