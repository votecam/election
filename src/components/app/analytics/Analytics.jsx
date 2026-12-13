import React, { useCallback, useEffect, useState } from 'react';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';
import StatusBadge from '../../common/StatusBadge';
import PriorityBadge from '../../common/PriorityBadge';

// Fixed categorical order (never cycled by rank): blue, orange, aqua, yellow,
// magenta, green, violet, red. A 9th+ slice folds into "Other".
const SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
const OTHER = '#9ca3af';
const BAR = '#059669'; // single-hue magnitude bars (brand emerald-600)

const nf = new Intl.NumberFormat();
const fmt = (n) => nf.format(Number(n) || 0);
const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
const titleCase = (s = '') =>
  String(s).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const monthLabel = (key) =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString(undefined, { month: 'short', timeZone: 'UTC' });
const dayLabel = (key) =>
  new Date(`${key}T00:00:00Z`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });

/* ---------- building blocks ---------- */

const Card = ({ title, subtitle, action, className = '', children }) => (
  <section className={`rounded-sm border border-gray-200 bg-white p-5 ${className}`}>
    {(title || action) && (
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
  </section>
);

const Empty = ({ text = 'No data yet' }) => (
  <div className="flex h-32 items-center justify-center text-sm text-gray-400">{text}</div>
);

const Delta = ({ now, prev }) => {
  if (!prev && !now) return null;
  if (!prev) return <span className="text-xs font-medium text-emerald-600">New this month</span>;
  const change = Math.round(((now - prev) / prev) * 100);
  const up = change >= 0;
  return (
    <span className={`text-xs font-medium ${up ? 'text-emerald-600' : 'text-red-600'}`}>
      {up ? '▲' : '▼'} {Math.abs(change)}% vs previous 30 days
    </span>
  );
};

const Kpi = ({ icon, label, value, children }) => (
  <div className="rounded-sm border border-gray-200 bg-white p-4">
    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-gray-500">
      <Icon name={icon} className="h-4 w-4 text-gray-400" />
      {label}
    </div>
    <div className="mt-2 text-2xl font-semibold text-gray-900">{value}</div>
    <div className="mt-1 min-h-[1rem] text-xs text-gray-500">{children}</div>
  </div>
);

// Horizontal bars: label + value above a thin bar, one hue.
const BarList = ({ items, color = BAR, label = (i) => i.name, total, limit }) => {
  const shown = limit ? items.slice(0, limit) : items;
  const max = Math.max(1, ...items.map((i) => i.count));
  if (!items.length) return <Empty />;
  return (
    <ul className="space-y-3">
      {shown.map((item) => (
        <li key={item.id || item.name} title={`${typeof label(item) === 'string' ? label(item) : item.name}: ${fmt(item.count)}`}>
          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-gray-700">{label(item)}</span>
            <span className="shrink-0 tabular-nums text-gray-900">
              {fmt(item.count)}
              {total ? <span className="ml-1 text-xs text-gray-400">{pct(item.count, total)}%</span> : null}
            </span>
          </div>
          <div className="h-2 rounded-full bg-gray-100">
            <div
              className="h-2 rounded-full"
              style={{ width: `${Math.max(2, (item.count / max) * 100)}%`, backgroundColor: item.color || color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
};

// Vertical columns with a hover tooltip; x labels thinned so they never collide.
const Columns = ({ data, valueKey = 'count', labelOf, every = 1, height = 'h-48', unit = '' }) => {
  const max = Math.max(1, ...data.map((d) => d[valueKey]));
  const total = data.reduce((s, d) => s + d[valueKey], 0);
  if (!data.length) return <Empty />;
  return (
    <div>
      <div className={`relative mt-5 flex ${height} items-end gap-[2px] border-b border-gray-200`}>
        {[0.5, 1].map((f) => (
          <div key={f} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-gray-100" style={{ bottom: `${f * 100}%` }} />
        ))}
        <span className="pointer-events-none absolute -top-1 left-0 -translate-y-full text-[10px] text-gray-400">{fmt(max)}</span>
        {data.map((d, i) => (
          <div key={i} className="group relative flex h-full flex-1 items-end">
            <div
              className="w-full rounded-t-[4px] transition-opacity group-hover:opacity-80"
              style={{ height: d[valueKey] ? `${Math.max(2, (d[valueKey] / max) * 100)}%` : '0%', backgroundColor: BAR }}
            />
            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap rounded-sm bg-gray-900 px-2 py-1 text-xs text-white opacity-0 group-hover:opacity-100">
              {labelOf(d)}: {fmt(d[valueKey])}{unit}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-[2px] text-[10px] text-gray-400">
        {data.map((d, i) => (
          <div key={i} className="flex-1 whitespace-nowrap text-center">
            {i % every === 0 || i === data.length - 1 ? labelOf(d) : ''}
          </div>
        ))}
      </div>
      {total === 0 && <p className="mt-2 text-center text-xs text-gray-400">No activity in this period</p>}
    </div>
  );
};

// Donut drawn with stroke segments, so a single 100% slice still renders.
const Donut = ({ items, centre, centreLabel }) => {
  const total = items.reduce((s, i) => s + i.count, 0);
  if (!total) return <Empty />;
  const slices = items.length > 8
    ? [...items.slice(0, 7), { name: 'Other', count: items.slice(7).reduce((s, i) => s + i.count, 0) }]
    : items;
  const r = 15.915; // circumference = 100
  const gap = slices.length > 1 ? 0.6 : 0;
  let offset = 0;
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90">
          <circle cx="21" cy="21" r={r} fill="none" stroke="#f3f4f6" strokeWidth="6" />
          {slices.map((s, i) => {
            const len = (s.count / total) * 100;
            const seg = (
              <circle
                key={s.name}
                cx="21" cy="21" r={r} fill="none"
                stroke={s.name === 'Other' ? OTHER : SERIES[i]}
                strokeWidth="6"
                strokeDasharray={`${Math.max(0, len - gap)} ${100 - Math.max(0, len - gap)}`}
                strokeDashoffset={-offset}
              >
                <title>{`${s.name}: ${fmt(s.count)} (${pct(s.count, total)}%)`}</title>
              </circle>
            );
            offset += len;
            return seg;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-semibold text-gray-900">{fmt(centre ?? total)}</span>
          <span className="text-xs text-gray-500">{centreLabel}</span>
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-2">
        {slices.map((s, i) => (
          <li key={s.name} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: s.name === 'Other' ? OTHER : SERIES[i] }} />
            <span className="min-w-0 flex-1 truncate text-gray-700" title={s.name}>{titleCase(s.name)}</span>
            <span className="shrink-0 tabular-nums text-gray-900">{fmt(s.count)}</span>
            <span className="w-9 shrink-0 text-right text-xs text-gray-400">{pct(s.count, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const Stars = ({ rating }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${rating} stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Icon key={n} name="star" className={`h-3.5 w-3.5 ${n <= rating ? 'text-amber-400' : 'text-gray-200'}`} />
    ))}
  </span>
);

/* ---------- skeleton ---------- */

const Bone = ({ className = "", style }) => <div style={style} className={`animate-pulse rounded-sm bg-gray-100 ${className}`} />;

const AnalyticsSkeleton = () => (
  <div className="space-y-6" aria-busy="true" aria-label="Loading analytics">
    <div className="flex justify-between"><Bone className="h-5 w-48" /><Bone className="h-9 w-24" /></div>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="rounded-sm border border-gray-200 bg-white p-4">
          <Bone className="h-3 w-24" /><Bone className="mt-3 h-7 w-20" /><Bone className="mt-2 h-3 w-32" />
        </div>
      ))}
    </div>
    {[0, 1, 2].map((row) => (
      <div key={row} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-sm border border-gray-200 bg-white p-5 lg:col-span-2">
          <Bone className="h-4 w-40" />
          <div className="mt-6 flex h-48 items-end gap-1">
            {Array.from({ length: 24 }).map((_, i) => (
              <Bone key={i} className="flex-1" style={{ height: `${20 + ((i * 37) % 70)}%` }} />
            ))}
          </div>
        </div>
        <div className="rounded-sm border border-gray-200 bg-white p-5">
          <Bone className="h-4 w-32" />
          <div className="mt-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (<div key={i}><Bone className="h-3 w-full" /><Bone className="mt-1.5 h-2 w-3/4" /></div>))}
          </div>
        </div>
      </div>
    ))}
  </div>
);

/* ---------- data ---------- */

// Older API without /analytics/overview: build what we can from the
// three per-chart endpoints so the page still shows candidates and centres.
const fallbackOverview = async () => {
  const [party, position, region] = await Promise.allSettled([
    apiService.analytics.getCandidatesByParty(),
    apiService.analytics.getCandidatesByPosition(),
    apiService.analytics.getCentresByRegion(),
  ]);
  const byParty = party.status === 'fulfilled' ? party.value.data.filter((p) => p.count > 0) : [];
  const byPosition = position.status === 'fulfilled'
    ? position.value.data.map((p) => ({ name: p.position, count: p.count })) : [];
  const regions = region.status === 'fulfilled' ? region.value.data : { regions: [], total: 0 };
  return {
    partial: true,
    candidates: {
      total: byPosition.reduce((s, p) => s + p.count, 0),
      byParty, byPosition, byElectionType: [],
    },
    centres: {
      total: regions.total || 0,
      byRegion: (regions.regions || []).map((r) => ({ name: r.region, count: r.count })),
      accessibility: [],
    },
  };
};

const PARTY_STEP = 5;

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [partyLimit, setPartyLimit] = useState(PARTY_STEP);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.analytics.getOverview();
      setData(res.data);
    } catch {
      try {
        setData(await fallbackOverview());
      } catch (e) {
        setError(e.message || 'Could not load analytics.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading && !data) return <div className="mx-auto w-full max-w-7xl"><AnalyticsSkeleton /></div>;

  if (error) {
    return (
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex items-center justify-between rounded-sm border border-red-200 bg-white p-4 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={load} className="rounded-sm border border-gray-200 px-3 py-1.5 text-gray-700 hover:bg-gray-50">Try again</button>
        </div>
      </div>
    );
  }

  const { citizens, incidents, candidates, centres, feedback, notifications, admins } = data;
  const parties = candidates?.byParty || [];

  return (
    <div className={`mx-auto w-full max-w-7xl space-y-6 ${loading ? 'opacity-60' : ''}`}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          {data.generatedAt
            ? `Updated ${new Date(data.generatedAt).toLocaleString()}`
            : 'Showing candidates and centres only'}
        </p>
        <button
          onClick={load}
          disabled={loading}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <Icon name="refresh" className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Headline numbers */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {citizens && (
          <Kpi icon="users" label="Citizens" value={fmt(citizens.total)}>
            <Delta now={citizens.new30} prev={citizens.prev30} />
          </Kpi>
        )}
        {citizens && (
          <Kpi icon="shield-check" label="Verified" value={`${pct(citizens.verified, citizens.total)}%`}>
            {fmt(citizens.verified)} verified · {fmt(citizens.activeLast30)} signed in (30d)
          </Kpi>
        )}
        {incidents && (
          <Kpi icon="warning" label="Incident reports" value={fmt(incidents.total)}>
            <Delta now={incidents.new30} prev={incidents.prev30} />
          </Kpi>
        )}
        {incidents && (
          <Kpi icon="clock" label="Open incidents" value={fmt(incidents.open)}>
            {incidents.criticalOpen > 0
              ? <span className="font-medium text-red-600">{fmt(incidents.criticalOpen)} critical waiting</span>
              : 'No critical reports waiting'}
          </Kpi>
        )}
        {incidents && (
          <Kpi icon="check-circle" label="Resolution rate" value={`${incidents.resolutionRate}%`}>
            {incidents.avgResolutionHours ? `Avg ${incidents.avgResolutionHours} h to resolve` : 'Of closed reports'}
          </Kpi>
        )}
        <Kpi icon="flag" label="Candidates" value={fmt(candidates?.total)}>
          {fmt(parties.length)} parties · {fmt(candidates?.byPosition?.length)} positions
        </Kpi>
        <Kpi icon="map-pin" label="Polling centres" value={fmt(centres?.total)}>
          {centres?.withGps != null
            ? `${pct(centres.withGps, centres.total)}% on the map`
            : `${fmt(centres?.byRegion?.length)} regions`}
        </Kpi>
        {feedback && (
          <Kpi icon="star" label="App rating" value={feedback.average ? `${feedback.average} / 5` : '–'}>
            {fmt(feedback.total)} reviews · {fmt(feedback.new30)} this month
          </Kpi>
        )}
      </div>

      {/* Incidents */}
      {incidents && (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card
              className="lg:col-span-2"
              title="Incident reports, last 30 days"
              subtitle={`${fmt(incidents.new30)} reports · ${fmt(incidents.last7)} in the last 7 days`}
            >
              <Columns data={incidents.daily} labelOf={(d) => dayLabel(d.day)} every={5} />
            </Card>
            <Card title="By status" subtitle="Where every report stands">
              <BarList
                items={incidents.byStatus}
                total={incidents.total}
                label={(i) => <StatusBadge status={i.name} />}
              />
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card title="By incident type">
              <BarList items={incidents.byType} total={incidents.total} label={(i) => titleCase(i.name)} />
            </Card>
            <Card title="By priority">
              <BarList
                items={['critical', 'high', 'medium', 'low']
                  .map((p) => incidents.byPriority.find((x) => x.name === p) || { name: p, count: 0 })}
                total={incidents.total}
                label={(i) => <PriorityBadge priority={i.name} />}
              />
            </Card>
            <Card title="Top locations" subtitle="Where most reports come from">
              <BarList items={incidents.topLocations} label={(i) => i.name} />
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Kpi icon="image" label="Reports with media" value={`${pct(incidents.withMedia, incidents.total)}%`}>
              {fmt(incidents.withMedia)} with photo, video or audio
            </Kpi>
            <Kpi icon="eye-off" label="Anonymous reports" value={`${pct(incidents.anonymous, incidents.total)}%`}>
              {fmt(incidents.anonymous)} reporters hid their name
            </Kpi>
            <Kpi icon="x-circle" label="Dismissed" value={fmt(incidents.dismissed)}>
              {pct(incidents.dismissed, incidents.total)}% of all reports
            </Kpi>
          </div>
        </>
      )}

      {/* Citizens */}
      {citizens && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card
            className="lg:col-span-2"
            title="New citizens per month"
            subtitle={`${fmt(citizens.new30)} joined in the last 30 days`}
          >
            <Columns data={citizens.monthly} labelOf={(d) => monthLabel(d.month)} />
          </Card>
          <Card title="Sign-up method">
            <Donut items={citizens.byProvider} centreLabel="Citizens" />
          </Card>
        </div>
      )}

      {/* Candidates */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Candidates by party" subtitle={`${fmt(parties.length)} parties with candidates`}>
          <BarList items={parties} total={candidates?.total} limit={partyLimit} label={(i) => i.name} />
          {parties.length > PARTY_STEP && (
            <div className="mt-4 flex justify-center">
              <button
                onClick={() => setPartyLimit((n) => (n >= parties.length ? PARTY_STEP : n + PARTY_STEP))}
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                {partyLimit >= parties.length ? 'Show Less' : 'Load More'}
                <Icon name={partyLimit >= parties.length ? 'chevron-up' : 'chevron-down'} className="h-4 w-4" />
              </button>
            </div>
          )}
        </Card>
        <Card title="Candidates by position">
          <Donut items={candidates?.byPosition || []} centreLabel="Candidates" />
        </Card>
        <Card title="By election type">
          <BarList items={candidates?.byElectionType || []} total={candidates?.total} label={(i) => titleCase(i.name)} />
        </Card>
      </div>

      {/* Centres + feedback */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Polling centres by region" subtitle={`${fmt(centres?.total)} centres`}>
          <BarList items={centres?.byRegion || []} total={centres?.total} label={(i) => i.name} />
        </Card>
        <Card title="Accessibility at centres" subtitle="Centres offering each feature">
          <BarList items={centres?.accessibility || []} total={centres?.total} label={(i) => titleCase(i.name)} />
        </Card>
        {feedback ? (
          <Card title="App ratings" subtitle={`${fmt(feedback.total)} reviews`}>
            <BarList
              items={feedback.byRating.map((r) => ({ name: String(r.rating), count: r.count, color: '#f2a600' }))}
              total={feedback.total}
              label={(i) => <Stars rating={Number(i.name)} />}
            />
          </Card>
        ) : <div className="hidden lg:block" />}
      </div>

      {/* Reach */}
      {notifications && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Kpi icon="megaphone" label="Notifications sent" value={fmt(notifications.total)}>
            {fmt(notifications.new30)} in the last 30 days
          </Kpi>
          <Kpi icon="phone" label="Devices reachable" value={fmt(notifications.devices)}>
            Phones registered for push alerts
          </Kpi>
          <Kpi icon="user-shield" label="Administrators" value={fmt(admins?.total)}>
            {fmt(admins?.enabled)} enabled
          </Kpi>
        </div>
      )}
    </div>
  );
};

export default Analytics;
