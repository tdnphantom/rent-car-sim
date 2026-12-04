import React, { useState } from 'react';
import { LEGAL_ENTITIES } from '../data/legalConfig';
import { getCatalogItem } from '../engine/simulation';
import { useCheatStore } from '../store/useCheatStore';
import { useGameStore, type CheatIncident } from '../store/useGameStore';
import type { LegalEntityType } from '../types/game';
import { btn } from './cheatStyles';
import { Section } from './CheatUi';
import { inputClass } from './ModalShell';

type Say = (message: string) => void;
const s = useGameStore.getState;

const Switch: React.FC<{ label: string; hint: string; on: boolean; onChange: (on: boolean) => void }> = ({ label, hint, on, onChange }) => (
  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/50 p-2.5">
    <input type="checkbox" className="mt-0.5 h-4 w-4 accent-fuchsia-500" checked={on} onChange={(e) => onChange(e.target.checked)} />
    <span>
      <span className="block text-xs font-semibold text-slate-100">{label}</span>
      <span className="block text-[11px] text-slate-500">{hint}</span>
    </span>
  </label>
);

export const MoneyCheats: React.FC<{ say: Say }> = ({ say }) => {
  const infinite = useCheatStore((c) => c.infiniteMoney);
  const free = useCheatStore((c) => c.freeEverything);
  const [target, setTarget] = useState('5000000000');
  return (
    <>
      <div className="flex gap-2">
        <input className={inputClass} type="number" value={target} onChange={(e) => setTarget(e.target.value)} aria-label="New balance in IDR" />
        <button
          className={`${btn} whitespace-nowrap`}
          onClick={() => {
            if (target.trim() === '' || !Number.isFinite(Number(target))) return say('Type an amount first.');
            s().cheatSetCash(Number(target));
            say(`Money set to Rp ${Math.round(Number(target)).toLocaleString('id-ID')}.`);
          }}
        >
          Set money to
        </button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Switch
          label="Infinite money"
          hint="The balance stays at Rp 999 triliun. Your old balance returns when you switch it off. Auto-Invest pauses."
          on={infinite}
          onChange={(on) => {
            s().cheatSetInfiniteMoney(on);
            say(on ? 'Infinite money on.' : 'Infinite money off: old balance restored.');
          }}
        />
        <Switch
          label="Free everything"
          hint="Every purchase, bill and fine costs nothing, even with an empty wallet. Income still counts. Auto-Invest pauses."
          on={free}
          onChange={(on) => {
            s().cheatSetFreeEverything(on);
            say(on ? 'Everything is free.' : 'Normal prices again.');
          }}
        />
      </div>
    </>
  );
};

const INCIDENTS: Array<{ kind: CheatIncident; label: string }> = [
  { kind: 'collision', label: 'Collision' },
  { kind: 'water_hammer', label: 'Water-hammer' },
  { kind: 'scam', label: 'Rental scam (pawned)' },
  { kind: 'flat_tire', label: 'Flat tire' },
  { kind: 'overheating', label: 'Overheating' },
  { kind: 'battery_issue', label: 'Battery issue' },
  { kind: 'out_of_fuel', label: 'Out of fuel' },
  { kind: 'traffic_reroute', label: 'Traffic reroute' },
  { kind: 'extension_request', label: 'Extension request' },
];

export const ExtraCheats: React.FC<{ say: Say }> = ({ say }) => {
  const fleet = useGameStore((g) => g.fleet);
  const entity = useGameStore((g) => g.legalEntity);
  const lawsuits = useGameStore((g) => g.legalCases?.length ?? 0);
  const [picked, setPicked] = useState('');
  const vehicle = fleet.find((v) => v.uid === picked) ?? fleet[0];
  const [condition, setCondition] = useState('');
  const [fuel, setFuel] = useState('');
  const [km, setKm] = useState('');
  const [incident, setIncident] = useState<CheatIncident>('collision');
  const report = (res: { ok: boolean; error?: string }, done: string) => say(res.ok ? done : (res.error ?? 'Failed.'));
  const optional = (value: string) => (value.trim() === '' ? undefined : Number(value));

  return (
    <>
      <Section title="Skip the wait">
        <div className="flex flex-wrap gap-1.5">
          <button
            className={btn}
            onClick={() => {
              const left = s().cheatFinishTrips();
              say(left === 0 ? 'No trips left running from before.' : `${left} trip(s) are still running after 90 days.`);
            }}
          >
            Finish current trips
          </button>
          <button className={btn} onClick={() => { const n = s().cheatFinishWorkshop(); say(n ? `Finished ${n} car(s) in the workshop or being recovered.` : 'Nothing is in the workshop.'); }}>
            Finish workshop + recovery
          </button>
          <button className={btn} onClick={() => { const n = s().cheatMatureInvestments(); say(n ? `${n} investment(s) will pay out on the next day.` : 'No investment is waiting.'); }}>
            Mature investments next day
          </button>
          <button className={btn} onClick={() => { s().cheatResetCooldowns(); say('Bribe, relief and candidate reroll cooldowns reset.'); }}>
            Reset cooldowns
          </button>
        </div>
        <p className="text-[11px] text-slate-500">Finishing trips runs the real clock forward, so risks and bills can happen on the way.</p>
      </Section>

      <Section title="One car">
        {!vehicle ? (
          <p className="text-[11px] text-slate-500">The garage is empty.</p>
        ) : (
          <>
            <select className={inputClass} value={vehicle.uid} onChange={(e) => setPicked(e.target.value)} aria-label="Car to change">
              {fleet.map((v) => {
                const spec = getCatalogItem(v.catalogId);
                return (
                  <option key={v.uid} value={v.uid}>
                    {v.plateNumber} · {spec?.brand} {spec?.model} · {v.repoHold ? 'missing' : v.status} · {Math.round(v.condition)}% cond · {Math.round(v.fuelLevel)}% fuel
                  </option>
                );
              })}
            </select>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <input className={inputClass} type="number" min={0} max={100} value={condition} onChange={(e) => setCondition(e.target.value)} placeholder="Condition %" aria-label="Condition %" />
              <input className={inputClass} type="number" min={0} max={100} value={fuel} onChange={(e) => setFuel(e.target.value)} placeholder="Fuel %" aria-label="Fuel %" />
              <input className={inputClass} type="number" min={0} value={km} onChange={(e) => setKm(e.target.value)} placeholder="Odometer km" aria-label="Odometer km" />
              <button className={btn} onClick={() => report(s().cheatEditVehicle(vehicle.uid, { condition: optional(condition), fuelLevel: optional(fuel), odometerKm: optional(km) }), 'Car updated.')}>
                Apply
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <select className={`${inputClass} w-auto`} value={incident} onChange={(e) => setIncident(e.target.value as CheatIncident)} aria-label="Incident">
                {INCIDENTS.map((i) => <option key={i.kind} value={i.kind}>{i.label}</option>)}
              </select>
              <button className={btn} onClick={() => report(s().cheatIncident(vehicle.uid, incident), 'Incident triggered.')}>
                Trigger incident
              </button>
              <button className={btn} onClick={() => report(s().cheatSetTaxOverdue(vehicle.uid, true), 'Vehicle tax is now overdue. Auto tax payment, if on, will settle it.')}>
                Make tax overdue
              </button>
              <button className={btn} onClick={() => report(s().cheatSetTaxOverdue(vehicle.uid, false), 'Taxes renewed for free.')}>
                Clear tax
              </button>
            </div>
            <p className="text-[11px] text-slate-500">Collision, water-hammer and trip events need a car out on a trip. A scam works on idle or rented cars.</p>
          </>
        )}
      </Section>

      <Section title="Company & upgrades">
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(LEGAL_ENTITIES) as LegalEntityType[]).map((type) => (
            <button key={type} className={`${btn} ${entity === type ? 'border-amber-400 text-amber-300' : ''}`} onClick={() => { s().cheatSetEntity(type); say(`Company is now ${LEGAL_ENTITIES[type].label}.`); }}>
              {LEGAL_ENTITIES[type].label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button className={btn} onClick={() => { s().cheatMaxUpgrades(); say(entity === 'personal' ? 'Upgrades maxed. The Finance Office needs a CV or PT first.' : 'All upgrades maxed.'); }}>
            Max all upgrades
          </button>
          <button className={btn} onClick={() => { s().cheatResetUpgrades(); say('Upgrades removed and the Financial Manager dismissed.'); }}>
            Remove all upgrades
          </button>
        </div>
        <p className="text-[11px] text-slate-500">Switching to Personal also closes the Finance Office.</p>
      </Section>

      <Section title={`Legal & publicity · ${lawsuits} lawsuit(s)`}>
        <div className="flex flex-wrap gap-1.5">
          <button className={btn} onClick={() => { s().cheatSpawnLawsuit(); say('Test lawsuit filed.'); }}>
            Spawn lawsuit
          </button>
          <button className={btn} onClick={() => { s().cheatClearLawsuits(); say('Lawsuits dropped.'); }}>
            Drop all lawsuits
          </button>
          <button className={btn} onClick={() => { s().cheatSetPublicity('scandal'); say('Public scandal started.'); }}>
            Start PR scandal
          </button>
          <button className={btn} onClick={() => { s().cheatSetPublicity('viral'); say('Viral CSR boost started.'); }}>
            Start viral boost
          </button>
          <button className={btn} onClick={() => { s().cheatSetPublicity('none'); say('Publicity back to normal.'); }}>
            Clear publicity
          </button>
        </div>
      </Section>
    </>
  );
};
