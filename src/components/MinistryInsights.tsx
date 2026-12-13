import React, { useMemo } from 'react';
import { YouthRecord } from '../types/youth';
import { getEffectiveAge, splitCommaList } from '../utils/youthHelpers';

interface MinistryInsightsProps {
  records: YouthRecord[];
  onEditRecord: (record: YouthRecord) => void;
}

export const MinistryInsights: React.FC<MinistryInsightsProps> = ({ records, onEditRecord }) => {
  const analytics = useMemo(() => {
    const total = records.length;

    // Age cohorts
    let teens = 0; // <18
    let campus = 0; // 18-22
    let youngPro = 0; // 23+

    const stageCounts: Record<string, number> = {};
    const ministryRoster: Record<string, YouthRecord[]> = {};
    const talentRoster: Record<string, YouthRecord[]> = {};
    const topicCounts: Record<string, number> = {};

    const baptismFollowUp: YouthRecord[] = [];
    const medicalAlerts: YouthRecord[] = [];
    const prayerRequests: YouthRecord[] = [];

    records.forEach((r) => {
      const age = getEffectiveAge(r);
      if (age !== null) {
        if (age < 18) teens++;
        else if (age <= 22) campus++;
        else youngPro++;
      }

      const stage = r.lifeStage || 'Unspecified';
      stageCounts[stage] = (stageCounts[stage] || 0) + 1;

      splitCommaList(r.ministries).forEach((m) => {
        if (m.toLowerCase() === 'none yet') return;
        if (!ministryRoster[m]) ministryRoster[m] = [];
        ministryRoster[m].push(r);
      });

      splitCommaList(r.talents).forEach((t) => {
        if (!talentRoster[t]) talentRoster[t] = [];
        talentRoster[t].push(r);
      });

      splitCommaList(r.topics).forEach((topic) => {
        topicCounts[topic] = (topicCounts[topic] || 0) + 1;
      });

      if (r.baptizedStatus === 'Interested in learning more' || r.baptizedStatus === 'No') {
        baptismFollowUp.push(r);
      }

      const med = r.medicalNotes.trim();
      if (med && med.toLowerCase() !== 'none' && med.toLowerCase() !== 'n/a') {
        medicalAlerts.push(r);
      }

      const prayer = r.prayerMentorship.trim();
      if (prayer && prayer.toLowerCase() !== 'none' && prayer.toLowerCase() !== 'n/a') {
        prayerRequests.push(r);
      }
    });

    const sortedStages = Object.entries(stageCounts).sort((a, b) => b[1] - a[1]);
    const sortedMinistries = Object.entries(ministryRoster).sort(
      (a, b) => b[1].length - a[1].length
    );
    const sortedTalents = Object.entries(talentRoster).sort((a, b) => b[1].length - a[1].length);
    const sortedTopics = Object.entries(topicCounts).sort((a, b) => b[1] - a[1]);

    return {
      total,
      teens,
      campus,
      youngPro,
      sortedStages,
      sortedMinistries,
      sortedTalents,
      sortedTopics,
      baptismFollowUp,
      medicalAlerts,
      prayerRequests,
    };
  }, [records]);

  const pct = (count: number) =>
    analytics.total > 0 ? Math.round((count / analytics.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Ministry &amp; Pastoral Insights
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Live cohort distributions, volunteer gifts, session topic demand, and pastoral care queues.
        </p>
      </div>

      {/* Age Cohorts & Life Stage Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Age Group Breakdown</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Calculated automatically from Date of Birth
            </p>
          </div>
          <div className="space-y-4">
            {[
              { label: 'Teens (Under 18)', count: analytics.teens, color: 'bg-amber-500' },
              { label: 'Campus & TVET (18–22)', count: analytics.campus, color: 'bg-indigo-600' },
              {
                label: 'Young Adults & Professionals (23+)',
                count: analytics.youngPro,
                color: 'bg-emerald-600',
              },
            ].map((cohort) => (
              <div key={cohort.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">{cohort.label}</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {cohort.count} ({pct(cohort.count)}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${cohort.color}`}
                    style={{ width: `${pct(cohort.count)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Life Stage Distribution</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Used for fellowship scheduling and mentorship tracks
            </p>
          </div>
          <div className="space-y-3">
            {analytics.sortedStages.length === 0 ? (
              <p className="text-sm text-slate-500">No life stage data available yet.</p>
            ) : (
              analytics.sortedStages.map(([stage, count]) => (
                <div key={stage} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">{stage}</span>
                    <span className="font-mono text-xs text-slate-600 tabular-nums">
                      {count} ({pct(count)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-700"
                      style={{ width: `${pct(count)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Ministries & Requested Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Ministry &amp; Department Roster
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Active youth serving across church departments
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {analytics.sortedMinistries.length === 0 ? (
              <p className="text-sm text-slate-500 py-2">No ministries recorded yet.</p>
            ) : (
              analytics.sortedMinistries.map(([ministry, members]) => (
                <div key={ministry} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{ministry}</span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {members.length} {members.length === 1 ? 'member' : 'members'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {members.map((m) => m.fullName).join(' · ')}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Youth Session Topic Demand
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Most requested themes for upcoming youth gatherings
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {analytics.sortedTopics.length === 0 ? (
              <p className="text-sm text-slate-500 py-2">No session topics submitted yet.</p>
            ) : (
              analytics.sortedTopics.slice(0, 10).map(([topic, count]) => (
                <div
                  key={topic}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <span className="text-sm text-slate-800">{topic}</span>
                  <span className="font-mono text-xs font-semibold text-indigo-700 tabular-nums shrink-0">
                    {count}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Pastoral Care, Baptism Follow-Up & Camp Medical Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Baptism Follow-Up</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Interested in learning more or not yet baptized
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {analytics.baptismFollowUp.length === 0 ? (
              <p className="text-sm text-slate-500">All registered members are baptized.</p>
            ) : (
              analytics.baptismFollowUp.map((m) => (
                <div key={m.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-2">
                  <div>
                    <button
                      type="button"
                      onClick={() => onEditRecord(m)}
                      className="text-sm font-semibold text-slate-900 hover:text-indigo-700 text-left cursor-pointer"
                    >
                      {m.fullName}
                    </button>
                    <p className="text-xs text-slate-500">
                      {m.baptizedStatus} · {m.whatsappPhone}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Prayer &amp; Mentorship Queue
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Confidential leadership follow-up</p>
          </div>
          <div className="divide-y divide-slate-200">
            {analytics.prayerRequests.length === 0 ? (
              <p className="text-sm text-slate-500">No prayer or mentorship notes submitted.</p>
            ) : (
              analytics.prayerRequests.map((m) => (
                <div key={m.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onEditRecord(m)}
                      className="text-sm font-semibold text-slate-900 hover:text-indigo-700 text-left cursor-pointer"
                    >
                      {m.fullName}
                    </button>
                    <span className="text-xs text-slate-500">{m.contactMethod || 'WhatsApp'}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{m.prayerMentorship}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Medical &amp; Allergy Notes
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Camp, outing &amp; emergency guardian checklist
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {analytics.medicalAlerts.length === 0 ? (
              <p className="text-sm text-slate-500">No medical alerts reported.</p>
            ) : (
              analytics.medicalAlerts.map((m) => (
                <div key={m.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onEditRecord(m)}
                      className="text-sm font-semibold text-slate-900 hover:text-indigo-700 text-left cursor-pointer"
                    >
                      {m.fullName}
                    </button>
                    <span className="text-xs font-medium text-rose-700">{m.medicalNotes}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Guardian: {m.guardianName || '—'} · {m.guardianPhone || '—'}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Talents & Skills Directory */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            Talents &amp; Skills Directory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Find youth gifted in worship, media, leadership, creative arts, and event planning
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {analytics.sortedTalents.map(([talent, members]) => (
            <div key={talent} className="border border-slate-200 rounded-lg p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">{talent}</span>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {members.length}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {members.map((m) => m.fullName).join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
