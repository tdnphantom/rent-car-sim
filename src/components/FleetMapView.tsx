import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NoTranslate } from './NoTranslate';
import { useT } from '../i18n/useT';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  MapPin,
  Navigation,
  PauseCircle,
  Radio,
  Siren,
  Truck,
} from 'lucide-react';
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import {
  describeRentalPhase,
  estimateLegArrivalHour,
  getInreyenSpeedMult,
  getCatalogItem,
  getLegTotalKm,
  getCityOrNeutral,
  getMarketModifiers,
  ROADSIDE_TIERS,
} from '../engine/simulation';
import { useBudget } from '../store/useBudget';
import { useGameStore } from '../store/useGameStore';
import type { OwnedVehicle, TripEventOption } from '../types/game';
import { getRoutePath, getSeaPort, splitAtPort, splitPathAtRatio } from '../utils/routes';
import { formatClockTime, formatDuration, formatEta } from '../utils/time';

const formatIDR = (amount: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);

/** Short effect chips for an event option, e.g. "−Rp 150.000", "+4h", "−2 rep" */
const describeEffects = (o: TripEventOption): Array<{ text: string; tone: 'good' | 'bad' | 'neutral' }> => {
  const chips: Array<{ text: string; tone: 'good' | 'bad' | 'neutral' }> = [];
  if (o.cashDelta !== 0)
    chips.push({ text: `${o.cashDelta > 0 ? '+' : '−'}${formatIDR(Math.abs(o.cashDelta))}`, tone: o.cashDelta > 0 ? 'good' : 'bad' });
  if (o.payoutDelta !== 0)
    chips.push({ text: `+${formatIDR(o.payoutDelta)} payout`, tone: 'good' });
  if (o.extraHours !== 0) chips.push({ text: `+${o.extraHours}h trip`, tone: o.payoutDelta > 0 ? 'neutral' : 'bad' });
  if (o.extraKm !== 0) chips.push({ text: `+${o.extraKm} km`, tone: 'neutral' });
  if (o.reputationDelta !== 0)
    chips.push({ text: `${o.reputationDelta > 0 ? '+' : '−'}${Math.abs(o.reputationDelta)} rep`, tone: o.reputationDelta > 0 ? 'good' : 'bad' });
  if (o.conditionDelta !== 0)
    chips.push({ text: `${o.conditionDelta > 0 ? '+' : '−'}${Math.abs(o.conditionDelta)}% cond`, tone: o.conditionDelta > 0 ? 'good' : 'bad' });
  if (chips.length === 0) chips.push({ text: 'No cost', tone: 'neutral' });
  return chips;
};

const CHIP_TONE = {
  good: 'bg-emerald-500/15 text-emerald-300',
  bad: 'bg-rose-500/15 text-rose-300',
  neutral: 'bg-slate-700/60 text-slate-300',
} as const;

/** Pans and zooms the map onto a vehicle when its pinpoint button is pressed */
const FlyToTarget: React.FC<{ coords: [number, number] | null; nonce: number }> = ({ coords, nonce }) => {
  const map = useMap();
  useEffect(() => {
    if (coords) map.flyTo(coords, Math.max(map.getZoom(), 12), { duration: 0.8 });
    // only re-fly when the button is pressed again, not on every tick
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nonce, map]);
  return null;
};

type MarkerTone = 'moving' | 'parked' | 'alert';

const MARKER_COLORS: Record<MarkerTone, { bg: string; border: string; dot: string }> = {
  moving: { bg: '#0284c7', border: '#bae6fd', dot: '●' },
  parked: { bg: '#334155', border: '#94a3b8', dot: 'P' },
  alert: { bg: '#dc2626', border: '#fecaca', dot: '!' },
};

/** Icons are cached so the marker DOM isn't rebuilt on every 10-minute tick */
const markerIconCache = new Map<string, L.DivIcon>();

/** Custom HTML badge for a vehicle on the map: plate and live speed, with the model name underneath */
const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] as string);

const createVehicleMarkerIcon = (
  plateNumber: string,
  modelName: string,
  tone: MarkerTone,
  speedLabel: string
): L.DivIcon => {
  const key = `${plateNumber}|${modelName}|${tone}|${speedLabel}`;
  const cached = markerIconCache.get(key);
  if (cached) return cached;
  if (markerIconCache.size > 400) markerIconCache.clear();

  const c = MARKER_COLORS[tone];
  const icon = L.divIcon({
    className: 'custom-gps-marker',
    html: `
      <div translate="no" class="notranslate" style="
        display: inline-flex;
        flex-direction: column;
        align-items: stretch;
        gap: 1px;
        padding: 3px 8px 4px;
        border-radius: 12px;
        white-space: nowrap;
        color: #f8fafc;
        background: ${c.bg};
        border: 2px solid ${c.border};
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.45);
        transform: translate(-50%, -50%);
        line-height: 1.15;
      ">
        <div style="
          display: flex;
          align-items: center;
          gap: 5px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 11px;
          font-weight: 700;
        ">
          <span>${c.dot}</span>
          <span>${escapeHtml(plateNumber)}</span>
          <span style="padding-left:5px;border-left:1px solid ${c.border};font-weight:600;opacity:.95">${escapeHtml(speedLabel)}</span>
        </div>
        <div translate="no" class="notranslate" style="
          font-family: system-ui, 'Segoe UI', Roboto, sans-serif;
          font-size: 9.5px;
          font-weight: 500;
          opacity: 0.78;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 150px;
        ">${escapeHtml(modelName)}</div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
  markerIconCache.set(key, icon);
  return icon;
};

export const FleetMapView: React.FC = () => {
  const t = useT();
  const fleet = useGameStore((s) => s.fleet);
  const now = useGameStore((s) => s.totalHoursElapsed);
  const marketEvents = useGameStore((s) => s.marketEvents);
  const upgrades = useGameStore((s) => s.upgrades);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const hqCity = getCityOrNeutral(hqCityId);
  const activityLog = useGameStore((s) => s.activityLog);
  const trafficMult = useMemo(() => getMarketModifiers(marketEvents).trafficMult, [marketEvents]);
  const cash = useBudget();
  const speed = useGameStore((s) => s.speed);
  const autoPauseOnEvents = useGameStore((s) => s.autoPauseOnEvents);
  const setAutoPauseOnEvents = useGameStore((s) => s.setAutoPauseOnEvents);
  const resolveTripEvent = useGameStore((s) => s.resolveTripEvent);
  const setSpeed = useGameStore((s) => s.setSpeed);
  const clearVehicleAlert = useGameStore((s) => s.clearVehicleAlert);
  const [eventError, setEventError] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ uid: string; nonce: number } | null>(null);
  const mapBoxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focus) return;
    const id = window.setTimeout(() => setFocus(null), 6000);
    return () => window.clearTimeout(id);
  }, [focus]);

  const language = useGameStore((s) => s.language);
  const activeTrips = useMemo(() => {
    return fleet
      .filter(
        (v): v is OwnedVehicle & { activeRental: NonNullable<OwnedVehicle['activeRental']> } =>
          v.status === 'rented' && Boolean(v.activeRental)
      )
      .map((vehicle) => {
        const rental = vehicle.activeRental;
        const spec = getCatalogItem(vehicle.catalogId);
        const isStopped = Boolean(rental.pendingEvent) || (rental.stoppedHoursLeft ?? 0) > 0;
        const speedKmh = isStopped ? 0 : Math.round(rental.currentSpeedKmh ?? 0);

        // Where on the road is the car? Depends on the trip stage.
        const outboundPath = getRoutePath(rental.originCoords, rental.destinationCoords);
        let currentCoords: [number, number];
        let completedPath: Array<[number, number]>;
        let remainingPath: Array<[number, number]>;
        if (rental.phase === 'outbound' || rental.phase === 'return') {
          const path =
            rental.phase === 'outbound'
              ? outboundPath
              : getRoutePath(rental.destinationCoords, rental.originCoords);
          const ratio = (rental.legKmDone ?? 0) / Math.max(0.1, getLegTotalKm(rental));
          const split = splitPathAtRatio(path, ratio);
          currentCoords = split.position;
          completedPath = split.completed;
          remainingPath = split.remaining;
        } else {
          // With the customer at the destination; show the way home as a planned route
          currentCoords = rental.destinationCoords;
          completedPath = [];
          remainingPath = [...outboundPath].reverse();
        }

        // Remote sites with no road: the road runs to the port, then a dashed sea/air arc
        const sea = getSeaPort(rental.originCoords, rental.destinationCoords);
        const goingOut = rental.phase === 'outbound';
        const roadFirst = sea ? goingOut === sea.siteIsEnd : true;
        const partsOf = (sub: Array<[number, number]>, startsAtPathStart: boolean) => {
          if (!sea || sub.length < 2) return { road: sub, sea: [] as Array<[number, number]> };
          if (sub.some((p) => p[0] === sea.port[0] && p[1] === sea.port[1])) return splitAtPort(sub, sea.port, roadFirst);
          const isRoad = startsAtPathStart === roadFirst;
          return isRoad ? { road: sub, sea: [] as Array<[number, number]> } : { road: [] as Array<[number, number]>, sea: sub };
        };
        const completedParts = partsOf(completedPath, true);
        const remainingParts = partsOf(remainingPath, rental.phase === 'on_hire');

        const start = rental.startHour ?? now - (rental.totalHours - rental.remainingHours);
        const end = rental.endsAtHour ?? now + rental.remainingHours;
        const progressRatio = (now - start) / Math.max(0.1, end - start);
        const legEta = estimateLegArrivalHour(rental, now, trafficMult, getInreyenSpeedMult(vehicle));

        const tone: MarkerTone =
          isStopped || rental.alertMessage ? 'alert' : speedKmh > 0 ? 'moving' : 'parked';
        const speedLabel = isStopped ? t('STOP') : speedKmh > 0 ? `${speedKmh} km/h` : t('Parked');

        return {
          vehicle,
          rental,
          spec,
          progressRatio,
          progressPct: Math.min(100, Math.max(0, Math.round(progressRatio * 100))),
          currentCoords,
          completedPath,
          remainingPath,
          completedParts,
          remainingParts,
          speedKmh,
          speedLabel,
          tone,
          isStopped,
          legEta,
          statusText: t(describeRentalPhase(rental)),
        };
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fleet, now, trafficMult, language]);

  const activeAlerts = activeTrips.filter((t) => Boolean(t.rental.alertMessage));
  const pendingEvents = activeTrips.filter((t) => Boolean(t.rental.pendingEvent));

  const handleChoose = (vehicleUid: string, optionId: 'a' | 'b') => {
    const res = resolveTripEvent(vehicleUid, optionId);
    if (!res.ok) {
      setEventError(res.error ?? 'Could not apply that choice.');
      return;
    }
    setEventError(null);
    // Resume once the last decision is made, if the clock was paused for it
    const remaining = useGameStore
      .getState()
      .fleet.some((v) => Boolean(v.activeRental?.pendingEvent));
    if (!remaining && speed === 0 && autoPauseOnEvents) setSpeed(1);
  };


  return (
    <div data-tour="map-view" className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
            <Radio className="h-5 w-5 text-sky-400" />
            {t('Live GPS Fleet Telemetry')}
          </h2>
          <p className="text-xs text-slate-400">
            {t('Real-time OpenStreetMap tracking for dispatched rentals and route alerts.')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-slate-300 hover:border-slate-700"
            title={t('Pause the clock when a trip event needs a decision')}
          >
            <PauseCircle className="h-3.5 w-3.5 text-amber-400" />
            {t('Auto-pause on events')}
            <button
              type="button"
              role="switch"
              aria-checked={autoPauseOnEvents}
              onClick={() => setAutoPauseOnEvents(!autoPauseOnEvents)}
              className={`relative h-4 w-7 rounded-full transition ${
                autoPauseOnEvents ? 'bg-sky-600' : 'bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${
                  autoPauseOnEvents ? 'left-3.5' : 'left-0.5'
                }`}
              />
            </button>
          </label>
          <span className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-slate-300">
            {t('Active Units:')}{' '}<strong className="text-sky-400">{activeTrips.length}</strong>
          </span>
          <span
            className={`rounded-lg border px-3 py-1.5 ${
              activeAlerts.length > 0
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                : 'border-slate-800 bg-slate-900 text-slate-400'
            }`}
          >
            {t('GPS Alerts:')}{' '}<strong>{activeAlerts.length}</strong>
          </span>
        </div>
      </div>

      {/* Main Split: Map Canvas + Telemetry Sidebar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* MAP CONTAINER */}
        <div ref={mapBoxRef} className="stub-flat overflow-hidden rounded-xl border border-slate-800 bg-slate-900 lg:col-span-8">
          <div className="h-[55dvh] min-h-[320px] w-full lg:h-[480px]">
            <MapContainer
              key={hqCity.id}
              center={hqCity.coords}
              zoom={10}
              scrollWheelZoom={true}
              className="h-full w-full z-0"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · routes: <a href="https://project-osrm.org">OSRM</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <FlyToTarget
                coords={activeTrips.find((x) => x.vehicle.uid === focus?.uid)?.currentCoords ?? null}
                nonce={focus?.nonce ?? 0}
              />
              {activeTrips.map(({ vehicle, rental, spec, progressPct, currentCoords, completedParts, remainingParts, speedLabel, tone, statusText, legEta }) => {
                const hasAlert = tone === 'alert';

                return (
                  <React.Fragment key={vehicle.uid}>
                    {/* Completed leg (solid on the road, dashed over the sea) */}
                    {completedParts.road.length > 1 && (
                      <Polyline
                        positions={completedParts.road}
                        pathOptions={{ color: hasAlert ? '#ef4444' : '#0ea5e9', weight: 4, opacity: 0.9 }}
                      />
                    )}
                    {completedParts.sea.length > 1 && (
                      <Polyline
                        positions={completedParts.sea}
                        pathOptions={{ color: hasAlert ? '#ef4444' : '#38bdf8', weight: 3.5, dashArray: '2, 9', lineCap: 'round', opacity: 0.95 }}
                      />
                    )}

                    {/* Remaining leg (dashed grey; dotted over the sea) */}
                    {remainingParts.road.length > 1 && (
                      <Polyline
                        positions={remainingParts.road}
                        pathOptions={{ color: '#64748b', weight: 2.5, dashArray: '6, 8', opacity: rental.phase === 'on_hire' ? 0.35 : 0.75 }}
                      />
                    )}
                    {remainingParts.sea.length > 1 && (
                      <Polyline
                        positions={remainingParts.sea}
                        pathOptions={{ color: '#38bdf8', weight: 2.5, dashArray: '2, 9', lineCap: 'round', opacity: rental.phase === 'on_hire' ? 0.35 : 0.8 }}
                      />
                    )}

                    {/* Origin Pin */}
                    <CircleMarker
                      center={rental.originCoords}
                      radius={5}
                      pathOptions={{
                        color: '#10b981',
                        fillColor: '#10b981',
                        fillOpacity: 0.9,
                      }}
                    >
                      <Tooltip direction="top">{t('Origin:')}{' '}{rental.destinationLabel.split('→')[0]?.trim()}</Tooltip>
                    </CircleMarker>

                    {/* Destination Pin */}
                    <CircleMarker
                      center={rental.destinationCoords}
                      radius={5}
                      pathOptions={{
                        color: '#f59e0b',
                        fillColor: '#f59e0b',
                        fillOpacity: 0.9,
                      }}
                    >
                      <Tooltip direction="top">
                        {t('Destination:')}{' '}{rental.destinationLabel.split('→')[1]?.trim() ?? rental.destinationLabel}
                      </Tooltip>
                    </CircleMarker>

                    {focus?.uid === vehicle.uid && (
                      <CircleMarker
                        center={currentCoords}
                        radius={30}
                        pathOptions={{ color: '#fbbf24', weight: 4, fillColor: '#fbbf24', fillOpacity: 0.15 }}
                        interactive={false}
                      />
                    )}

                    {/* Live Moving Vehicle Marker */}
                    <Marker
                      position={currentCoords}
                      icon={createVehicleMarkerIcon(vehicle.plateNumber, spec?.model ?? '', tone, speedLabel)}
                    >
                      <Popup>
                        <div className="min-w-[190px] space-y-1 text-xs text-slate-800">
                          <p className="font-bold text-slate-900">
                            <NoTranslate>{spec ? `${spec.brand} ${spec.model}` : vehicle.plateNumber}</NoTranslate>
                          </p>
                          <p className="font-mono text-[11px] text-slate-600">
                            {t('Plate:')}{' '}<NoTranslate>{vehicle.plateNumber}</NoTranslate>
                          </p>
                          <p>
                            <strong>{t('Client:')}</strong> <NoTranslate>{rental.customerName}</NoTranslate>
                          </p>
                          <p>
                            <strong>{t('Route:')}</strong> {t(rental.destinationLabel)}
                          </p>
                          <p>
                            <strong>{t('Status:')}</strong> {statusText} · {speedLabel}
                          </p>
                          {legEta !== undefined && (
                            <p>
                              <strong>{t('ETA:')}</strong> {formatEta(legEta, now)}{' '}{t('WIB')}
                            </p>
                          )}
                          <p>
                            <strong>{t('Rental:')}</strong> {progressPct}% · {formatDuration(rental.remainingHours)}{' '}{t('left ·')}{' '}
                            {Math.round(rental.distanceCoveredKm)}{' '}{t('km driven')}
                          </p>
                          <p>
                            <strong>{t('Fuel / Cond:')}</strong> {Math.round(vehicle.fuelLevel)}% /{' '}
                            {Math.round(vehicle.condition)}%
                          </p>
                          {rental.alertMessage && (
                            <p className="mt-1 rounded bg-rose-100 p-1.5 font-semibold text-rose-700">
                              {t(rental.alertMessage)}
                            </p>
                          )}
                          {rental.pendingEvent && (
                            <p className="mt-1 rounded bg-amber-100 p-1.5 font-semibold text-amber-800">
                              {t(rental.pendingEvent.title)}{t(': decision needed (see panel)')}
                            </p>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  </React.Fragment>
                );
              })}
            </MapContainer>
          </div>
        </div>

        {/* TELEMETRY & GPS ALERTS PANEL */}
        <aside className="space-y-3 lg:col-span-4">
          {/* Interactive Trip Events */}
          {pendingEvents.length > 0 && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4 shadow-lg shadow-amber-950/20">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                <Siren className="h-4 w-4 animate-pulse text-amber-400" />
                {t('Decisions Needed (')}{pendingEvents.length})
              </h3>
              {eventError && (
                <p className="mt-2 rounded bg-rose-500/15 px-2 py-1 text-xs text-rose-300">{t(eventError)}</p>
              )}

              <div className="mt-3 space-y-3">
                {pendingEvents.map(({ vehicle, rental }) => {
                  const evt = rental.pendingEvent!;
                  return (
                    <div key={evt.id} className="rounded-lg border border-slate-700 bg-slate-950/70 p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-100">{t(evt.title)}</span>
                        <span className="font-mono text-[11px] text-amber-300"><NoTranslate>{vehicle.plateNumber}</NoTranslate></span>
                      </div>
                      <p className="mt-1 text-slate-300">{t(evt.message)}</p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {t('Vehicle is stopped. Auto-chooses “')}{t(evt.options[1].label)}” {t('in')}{' '}
                        {formatDuration(evt.autoResolveInHours)}.
                      </p>

                      <div className="mt-2.5 grid gap-2">
                        {evt.options.map((opt) => {
                          const unaffordable = opt.cashDelta < 0 && cash < -opt.cashDelta;
                          return (
                            <button
                              key={opt.id}
                              onClick={() => handleChoose(vehicle.uid, opt.id)}
                              disabled={unaffordable}
                              className={`rounded-lg border p-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                opt.id === 'a'
                                  ? 'border-sky-600/50 bg-sky-950/40 hover:border-sky-500 hover:bg-sky-900/40'
                                  : 'border-slate-700 bg-slate-900 hover:border-slate-600 hover:bg-slate-800'
                              }`}
                            >
                              <span className="block font-semibold text-slate-100">{t(opt.label)}</span>
                              <span className="mt-0.5 block text-[11px] text-slate-400">{t(opt.description)}</span>
                              <span className="mt-1.5 flex flex-wrap gap-1">
                                {describeEffects(opt).map((c) => (
                                  <span key={c.text} className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${CHIP_TONE[c.tone]}`}>
                                    {t(c.text)}
                                  </span>
                                ))}
                                {unaffordable && (
                                  <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                                    {t('Not enough cash')}
                                  </span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active GPS Alerts Box */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              {t('Active GPS Warnings (')}{activeAlerts.length})
            </h3>

            {activeAlerts.length === 0 ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                {t('All dispatched vehicles operating within normal parameters.')}
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {activeAlerts.map(({ vehicle, rental, spec }) => (
                  <div
                    key={vehicle.uid}
                    className="rounded-lg border border-rose-500/30 bg-rose-950/30 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-rose-200">
                      <span>
                        <NoTranslate>{spec?.brand}</NoTranslate> <NoTranslate>{spec?.model}</NoTranslate> (<NoTranslate>{vehicle.plateNumber}</NoTranslate>)
                      </span>
                      <button
                        onClick={() => clearVehicleAlert(vehicle.uid)}
                        className="rounded bg-rose-500/20 px-2 py-0.5 text-[11px] text-rose-200 hover:bg-rose-500/30"
                      >
                        {t('Dismiss')}
                      </button>
                    </div>
                    <p className="mt-1 text-rose-300">{t(rental.alertMessage ?? '')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* En-Route Vehicle List */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Navigation className="h-4 w-4 text-sky-400" />
              {t('En-Route Units (')}{activeTrips.length})
            </h3>

            {activeTrips.length === 0 ? (
              <div className="mt-3 rounded-lg border border-dashed border-slate-800 p-4 text-center text-xs text-slate-400">
                <MapPin className="mx-auto mb-1 h-5 w-5 text-slate-600" />
                {t('No vehicles currently on the road. Dispatch a booking from the Garage tab.')}
              </div>
            ) : (
              <div className="mt-3 max-h-[290px] space-y-3 overflow-y-auto pr-1">
                {(() => {
                  type Trip = (typeof activeTrips)[number];
                  const renderTrip = ({ vehicle, rental, spec, progressPct, speedKmh, isStopped, statusText, legEta }: Trip) => (
                  <div
                    key={vehicle.uid}
                    className={`rounded-lg border bg-slate-950/60 p-3 text-xs ${rental.vip ? 'border-amber-500/50' : rental.isCharityMission ? 'border-emerald-500/50' : 'border-slate-800'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex min-w-0 items-center gap-1.5 font-semibold text-slate-100">
                        <span className="truncate">
                          <NoTranslate>{spec?.brand}</NoTranslate> <NoTranslate>{spec?.model}</NoTranslate>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setFocus({ uid: vehicle.uid, nonce: Date.now() });
                            mapBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                          }}
                          title={t('Show on map')}
                          aria-label={t('Show on map')}
                          className={`shrink-0 rounded p-0.5 transition hover:bg-slate-800 ${focus?.uid === vehicle.uid ? 'text-amber-300' : 'text-sky-400 hover:text-sky-300'}`}
                        >
                          <MapPin className="h-3.5 w-3.5" />
                        </button>
                      </span>
                      <span className="font-mono text-[11px] text-amber-300">
                        <NoTranslate>{vehicle.plateNumber}</NoTranslate>
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-slate-400">{t(rental.destinationLabel)}</p>

                    {/* Live speedometer */}
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="truncate text-slate-300">{statusText}</span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                          isStopped
                            ? 'bg-rose-500/20 text-rose-300'
                            : speedKmh > 0
                              ? 'bg-sky-500/15 text-sky-300'
                              : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isStopped ? t('STOPPED') : speedKmh > 0 ? `${speedKmh} km/h` : t('PARKED')}
                      </span>
                    </div>
                    {speedKmh > 0 && (
                      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-800" title={t('Speed (0–100 km/h)')}>
                        <div
                          className={`h-full transition-all ${speedKmh < 25 ? 'bg-rose-400' : speedKmh < 55 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                          style={{ width: `${Math.min(100, speedKmh)}%` }}
                        />
                      </div>
                    )}

                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full transition-all ${
                          rental.alertMessage ? 'bg-rose-500' : 'bg-sky-400'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="mt-1.5 flex justify-between text-[11px] text-slate-400">
                      <span>{t('Rental')}{' '}{progressPct}% · {formatDuration(rental.remainingHours)}{' '}{t('left')}</span>
                      <span>{legEta !== undefined ? `${t('ETA')} ${formatEta(legEta, now)}` : ''}</span>
                    </div>
                  </div>
                  );
                  const vipTrips = activeTrips.filter((x) => Boolean(x.rental.vip));
                  const charityTrips = activeTrips.filter((x) => !x.rental.vip && Boolean(x.rental.isCharityMission));
                  const regularTrips = activeTrips.filter((x) => !x.rental.vip && !x.rental.isCharityMission);
                  const groups = [
                    { key: 'vip', label: t('VIP trips'), cls: 'text-amber-300', list: vipTrips },
                    { key: 'charity', label: t('Charity missions'), cls: 'text-emerald-300', list: charityTrips },
                    { key: 'regular', label: t('Regular rentals'), cls: 'text-slate-400', list: regularTrips },
                  ].filter((g) => g.list.length > 0);
                  return groups.map((g) => (
                    <div key={g.key} className="space-y-2.5">
                      <p className={`flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider ${g.cls}`}>
                        <span>{g.label} ({g.list.length})</span>
                        <span className="h-px flex-1 bg-slate-800" />
                      </p>
                      {g.list.map(renderTrip)}
                    </div>
                  ));
                })()}
              </div>
            )}
          </div>

          {/* In-house roadside assistance: HQ utility vehicles */}
          {(upgrades.roadsideAssistanceLevel ?? 0) > 0 && (() => {
            const tier = ROADSIDE_TIERS[upgrades.roadsideAssistanceLevel as 1 | 2 | 3];
            const dispatches = upgrades.activeUtilityDispatches ?? [];
            const free = Math.max(0, tier.maxUnits - dispatches.length);
            return (
              <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
                <h3 className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-100">
                  <span className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-sky-400" />
                    {t('HQ roadside units')}
                  </span>
                  <span className="text-xs font-normal text-slate-400">
                    {free} of {tier.maxUnits}{' '}{t('free')}
                  </span>
                </h3>
                <div className="mt-2 flex gap-1.5" aria-hidden="true">
                  {Array.from({ length: tier.maxUnits }, (_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 flex-1 rounded-full ${i < dispatches.length ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    />
                  ))}
                </div>
                {dispatches.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    {t('All units at HQ. Breakdowns are fixed on the spot for Rp 75.000, without stopping the clock.')}
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {dispatches.map((d) => {
                      const target = fleet.find((v) => v.uid === d.targetVehicleUid);
                      return (
                        <li key={d.id} className="flex items-center justify-between rounded-lg bg-slate-950/60 px-2.5 py-1.5 text-xs">
                          <span className="text-slate-200">{t('Helping')}{' '}{target?.plateNumber ?? t('a car')}</span>
                          <span className="text-amber-300">{t('back in')}{' '}{formatDuration(d.remainingHours)}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })()}

          {/* What automation did recently */}
          {activityLog.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Bot className="h-3.5 w-3.5" />
                {t('Automation log')}
              </h3>
              <ul className="mt-2 space-y-1.5">
                {activityLog.slice(0, 5).map((a) => (
                  <li key={a.id} className="text-[11px] leading-relaxed text-slate-400">
                    <span className="mr-1.5 font-mono text-slate-600">{formatClockTime(a.hour)}</span>
                    {t(a.text)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
