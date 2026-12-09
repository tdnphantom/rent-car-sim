import React, { useState } from 'react';
import { Building2, Check, Truck } from 'lucide-react';
import { GARAGE_ADDONS, GARAGE_ARCHETYPE_ORDER, GARAGE_ARCHETYPES, GARAGE_DEPOSIT_MONTHS, GARAGE_DEPOSIT_REFUND_SHARE, GARAGE_SELL_SHARE, MAX_GARAGES } from '../data/legalConfig';
import { countGarageCars, getCityOrNeutral, getFreeholdQuote, getGaragePbb, getGarageRent } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import type { ActionResult } from '../store/useGameStore';
import type { GarageAddon, GarageArchetype, OwnedGarage } from '../types/game';
import { showToast } from '../utils/toast';
import { ConfirmModal } from './ConfirmModal';
import { inputClass, ModalShell } from './ModalShell';
import { getGarageTone } from '../utils/garage';
import { GarageArt } from './GarageArt';
import { GarageName } from './GarageName';
import { NoTranslate } from './NoTranslate';

const formatIDR = (n: number) => `Rp ${Math.round(n).toLocaleString('id-ID')}`;
const primary = 'rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40';
const plain = 'rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40';
const art = 'mb-2 h-8 w-8 text-slate-500';
const card = 'stub-card stub-nested rounded-xl border border-slate-700 bg-slate-950/60 p-4';

/** Leasing, buying and fitting out the places the cars are kept */
export const GaragesPanel: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const t = useT();
  const garages = useGameStore((s) => s.garages) ?? [];
  const fleet = useGameStore((s) => s.fleet);
  const cash = useGameStore((s) => s.cash);
  const entity = useGameStore((s) => s.legalEntity);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const roadsideLevel = useGameStore((s) => s.upgrades.roadsideAssistanceLevel);
  const { leaseGarage, terminateGarageLease, buyFreeholdGarage, sellGarage, payGaragePbb, installGarageAddon } = useGameStore.getState();
  const [name, setName] = useState('');
  const [confirm, setConfirm] = useState<{ title: string; text: React.ReactNode; run: () => ActionResult } | null>(null);
  const isPt = entity === 'pt';
  const full = garages.length >= MAX_GARAGES[entity];

  const act = (res: ActionResult) => {
    if (!res.ok) showToast('err', t(res.error ?? ''));
    return res.ok;
  };

  const owned = (g: OwnedGarage) => {
    const used = countGarageCars(fleet, g.id);
    const spec = GARAGE_ARCHETYPES[g.archetype];
    return (
      <div key={g.id} className={card} data-active={g.ownership === 'owned'}>
        <div className="stub-head">
          <GarageArt kind={g.archetype} tone={getGarageTone(g)} className="mb-2 h-24 w-full" fallback={<Building2 className={art} />} />
          <div className="flex items-start justify-between gap-2">
            <p className="stub-title text-sm font-bold text-slate-100"><GarageName garage={g} /></p>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">{g.ownership === 'owned' ? 'SHM/HGB' : t('Leased')}</span>
          </div>
          <p className="text-xs text-slate-400">{t(spec.label)} · <NoTranslate>{getCityOrNeutral(g.cityId).name}</NoTranslate>{g.renamed && g.street && <> · <NoTranslate>{g.street}</NoTranslate></>}</p>
        </div>
        <div className="stub-mono space-y-1 text-xs text-slate-300">
          <p>{t('Slots used')}: <NoTranslate>{used}/{g.capacity}</NoTranslate></p>
          {g.ownership === 'leased' ? (
            <p>{t('Rent')}: <NoTranslate>{formatIDR(g.monthlyRent)}</NoTranslate> / {t('month')}</p>
          ) : (
            <p>{t('Value')}: <NoTranslate>{formatIDR(g.propertyValue)}</NoTranslate> · PBB-P2 <NoTranslate>{formatIDR(getGaragePbb(g))}</NoTranslate> / {t('year')}</p>
          )}
          <ul className="list-disc pl-4 text-slate-400">{spec.perks.map((p) => <li key={p}>{t(p)}</li>)}</ul>
        </div>
        {g.evicted && <p className="mt-2 text-xs font-semibold text-rose-300">{t('Evicted: the cars are outside. The rent is taken as soon as you have the cash.')}</p>}
        {!g.evicted && Boolean(g.missedRentDays) && <p className="mt-2 text-xs font-semibold text-amber-300">{t('Rent is overdue.')}</p>}

        {g.ownership === 'owned' && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(Object.keys(GARAGE_ADDONS) as GarageAddon[]).map((key) => {
              const addon = GARAGE_ADDONS[key];
              return g.addons[key] ? (
                <span key={key} title={t(addon.effect)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-xs font-semibold text-emerald-300">
                  <Check className="h-3 w-3" /> {t(addon.label)}
                </span>
              ) : (
                <button key={key} title={t(addon.effect)} className={plain} disabled={cash < addon.price} onClick={() => act(installGarageAddon(g.id, key))}>
                  {t(addon.label)} <NoTranslate>{formatIDR(addon.price)}</NoTranslate>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {g.pbbOverdue && (
            <button className={primary} onClick={() => act(payGaragePbb(g.id))}>
              {t('Pay PBB-P2')} <NoTranslate>{formatIDR(getGaragePbb(g))}</NoTranslate>
            </button>
          )}
          {g.ownership === 'leased' && isPt && (
            <button
              className={primary}
              disabled={g.evicted || cash < getFreeholdQuote(g.archetype, g.cityId).price - (g.deposit ?? 0)}
              onClick={() => act(buyFreeholdGarage(g.id))}
            >
              {t('Buy freehold')} <NoTranslate>{formatIDR(getFreeholdQuote(g.archetype, g.cityId).price)}</NoTranslate>
            </button>
          )}
          <button
            className={plain}
            onClick={() =>
              setConfirm({
                title: g.ownership === 'owned' ? 'Sell this property?' : 'End this lease?',
                text: (
                  <p>
                    <GarageName garage={g} />: {t('you get back')}{' '}
                    <NoTranslate>{formatIDR(g.ownership === 'owned' ? g.propertyValue * GARAGE_SELL_SHARE - (g.pbbOverdue ? getGaragePbb(g) : 0) : g.evicted ? 0 : (g.deposit ?? 0) * GARAGE_DEPOSIT_REFUND_SHARE)}</NoTranslate>.{' '}
                    {t('Its cars move to free slots elsewhere, or outside.')}
                  </p>
                ),
                run: () => (g.ownership === 'owned' ? sellGarage(g.id) : terminateGarageLease(g.id)),
              })
            }
          >
            {g.ownership === 'owned' ? t('Sell property') : t('End lease')}
          </button>
        </div>
      </div>
    );
  };

  const offer = (archetype: GarageArchetype) => {
    const spec = GARAGE_ARCHETYPES[archetype];
    const rent = getGarageRent(archetype, hqCityId);
    const deposit = rent * GARAGE_DEPOSIT_MONTHS;
    const freehold = getFreeholdQuote(archetype, hqCityId);
    const barred = spec.entities && !spec.entities.includes(entity);
    return (
      <div key={archetype} className={card}>
        <div className="stub-head">
          <GarageArt kind={archetype} tone="leased" className="mb-2 h-24 w-full" fallback={<Building2 className={art} />} />
          <p className="stub-title text-sm font-bold text-slate-100">{t(spec.label)}</p>
          <p className="text-xs text-slate-400"><NoTranslate>{spec.slots}</NoTranslate> {t('slots')}</p>
        </div>
        <div className="stub-mono text-xs text-slate-300">
          <p>{t('Rent')}: <NoTranslate>{formatIDR(rent)}</NoTranslate> / {t('month')}</p>
          <ul className="mt-1 list-disc pl-4 text-slate-400">{spec.perks.map((p) => <li key={p}>{t(p)}</li>)}</ul>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button className={primary} disabled={full || barred || cash < deposit} onClick={() => act(leaseGarage(archetype, name)) && setName('')}>
            {t('Lease · deposit')} <NoTranslate>{formatIDR(deposit)}</NoTranslate>
          </button>
          {isPt && (
            <button className={plain} disabled={full || cash < freehold.price} onClick={() => act(buyFreeholdGarage(archetype, name)) && setName('')}>
              {t('Buy freehold')} <NoTranslate>{formatIDR(freehold.price)}</NoTranslate>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <ModalShell open={open} onClose={onClose} title={t('Property & Garages')} icon={<Building2 className="h-4 w-4 text-sky-400" />} widthClass="max-w-3xl">
      <div className="space-y-4">
        <p className="text-xs text-slate-400">
          {t('Garages held')}: <NoTranslate>{garages.length}/{MAX_GARAGES[entity]}</NoTranslate>.
          {roadsideLevel > 0 ? '' : <> {t('The roadside assistance truck has its own standby bay and takes no slot.')}</>}
        </p>
        {roadsideLevel > 0 && (
          <div className={`${card} flex items-center gap-4`}>
            <GarageArt kind="towing" tone="leased" className="h-16 w-28 shrink-0" fallback={<Truck className="h-8 w-8 shrink-0 text-sky-400" />} />
            <div className="min-w-0 text-xs text-slate-300">
              <p className="stub-title text-sm font-bold text-slate-100">{t('Roadside Assistance standby bay')}</p>
              <p className="mt-0.5">
                {t('In-house level')} <NoTranslate>{roadsideLevel}</NoTranslate> · {t('Tow truck ready, takes no garage slot.')}
              </p>
            </div>
          </div>
        )}
        <div className="grid gap-3 md:grid-cols-2">{garages.map(owned)}</div>
        <div>
          <h3 className="text-sm font-bold text-slate-100">{t('Available property')}</h3>
          {full && <p className="mt-1 text-xs text-amber-300">{t('Your legal entity cannot hold more garages. Upgrade it, or give one up first.')}</p>}
          <input className={`${inputClass} mt-2`} value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder={t('Name for the new garage (optional)')} />
        </div>
        <div className="grid gap-3 md:grid-cols-2">{GARAGE_ARCHETYPE_ORDER.map(offer)}</div>
      </div>
      <ConfirmModal
        open={confirm !== null}
        tone="danger"
        title={confirm?.title ?? ''}
        confirmLabel="Confirm"
        message={confirm?.text ?? ''}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm) act(confirm.run());
          setConfirm(null);
        }}
      />
    </ModalShell>
  );
};
