import React, { useEffect, useRef, useState } from 'react';
import Icon from '../../../common/Icon';
import StatusBadge from '../../../common/StatusBadge';
import PriorityBadge from '../../../common/PriorityBadge';

// Report details panel: slides in from the right. White sections with a
// gray-200 border, small labels, our own status and priority badges.

const API = 'https://api.votecam.org';
const mediaUrl = (m) => (m.url ? (m.url.startsWith('http') ? m.url : `${API}${m.url}`) : m.src);
const titleCase = (s = '') => String(s).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const fmtSize = (bytes) => (bytes ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : null);
const fmtTime = (t) => {
  if (!t || Number.isNaN(t) || !Number.isFinite(t)) return '0:00';
  return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
};
const fmtDateTime = (d) =>
  new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const Section = ({ title, count, children }) => (
  <section className="rounded-sm border border-gray-200 bg-white">
    <div className="flex items-center justify-between border-b border-gray-200 px-4 py-2.5">
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      {count != null && <span className="text-xs text-gray-500">{count}</span>}
    </div>
    <div className="p-4">{children}</div>
  </section>
);

const Field = ({ label, children, wide }) => (
  <div className={wide ? 'sm:col-span-2' : ''}>
    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
    <dd className="mt-1 text-sm text-gray-900">{children}</dd>
  </div>
);

// Voice note: play button, seek bar and time, nothing else.
const VoiceNote = ({ media, index }) => {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const a = ref.current;
    if (!a) return undefined;
    const onTime = () => setTime(a.currentTime);
    const onMeta = () => setDuration(a.duration);
    const onEnd = () => setPlaying(false);
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('loadedmetadata', onMeta);
    a.addEventListener('ended', onEnd);
    return () => {
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('loadedmetadata', onMeta);
      a.removeEventListener('ended', onEnd);
    };
  }, []);

  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    if (playing) a.pause(); else a.play();
    setPlaying(!playing);
  };
  const seek = (e) => {
    const a = ref.current;
    if (!a || !duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    a.currentTime = ((e.clientX - r.left) / r.width) * duration;
  };

  return (
    <div className="flex items-center gap-3 rounded-sm border border-gray-200 px-3 py-2.5">
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause' : 'Play'}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
      >
        <Icon name={playing ? 'pause' : 'play'} className={`h-4 w-4 ${playing ? '' : 'ml-0.5'}`} />
      </button>
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex items-center justify-between text-xs text-gray-500">
          <span className="font-medium text-gray-700">Voice note {index + 1}</span>
          <span className="tabular-nums">{fmtTime(time)} / {fmtTime(duration)}</span>
        </div>
        <div className="h-1.5 cursor-pointer rounded-full bg-gray-100" onClick={seek}>
          <div className="h-1.5 rounded-full bg-emerald-600" style={{ width: `${duration ? (time / duration) * 100 : 0}%` }} />
        </div>
      </div>
      <audio ref={ref} src={mediaUrl(media)} preload="metadata" />
    </div>
  );
};

const ViewReportModal = ({ isOpen, onClose, report }) => {
  const [visible, setVisible] = useState(false);
  const [openImage, setOpenImage] = useState(null);

  useEffect(() => {
    setVisible(isOpen);
    if (!isOpen) setOpenImage(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const media = report?.media || [];
  const images = media.filter((m) => m.type === 'image');
  const videos = media.filter((m) => m.type === 'video');
  const audio = media.filter((m) => m.type === 'audio');
  const reporter = report?.reporter?.name || report?.reporter?.fullDetails?.name || 'Anonymous';
  const submitted = report?.createdAt ? fmtDateTime(report.createdAt) : report?.date ? `${report.date} ${report.time || ''}` : '–';
  const coords = report?.coordinates;

  return (
    <div className="relative z-[100]">
      <div
        className={`fixed inset-0 bg-gray-900/30 transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
        style={{ zIndex: 100 }}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Report details"
        className={`fixed right-0 top-0 flex h-full w-full max-w-xl flex-col border-l border-gray-200 bg-white transition-transform duration-300 ease-in-out ${
          visible ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ zIndex: 101 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Report details</p>
            {report?.referenceNumber && <p className="text-sm text-gray-700">#{report.referenceNumber}</p>}
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-gray-200 text-gray-500 hover:bg-gray-50"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {!report ? (
            <div className="py-12 text-center">
              <Icon name="file-text" className="mx-auto h-10 w-10 text-gray-300" />
              <p className="mt-2 text-sm font-medium text-gray-900">No report selected</p>
            </div>
          ) : (
            <>
              {/* Title, type, badges */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{report.title || 'Untitled incident'}</h2>
                <p className="mt-0.5 text-sm text-gray-500">{report.type ? titleCase(report.type) : 'Unknown type'}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <StatusBadge status={report.status} />
                  <PriorityBadge priority={report.priority} />
                </div>
              </div>

              <Section title="Description">
                <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">
                  {report.description || 'No description provided for this incident.'}
                </p>
              </Section>

              <Section title="Information">
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Submitted by">
                    {reporter}
                    {report.reporter?.isAnonymous && <span className="ml-1 text-gray-500">(anonymous)</span>}
                  </Field>
                  <Field label="Submitted">{submitted}</Field>
                  <Field label="Report type">{report.type ? titleCase(report.type) : '–'}</Field>
                  <Field label="Report ID">#{report.referenceNumber || report.id || report._id || '–'}</Field>
                  {report.location && report.location !== 'Unknown Location' && (
                    <Field label="Location" wide>
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="map-pin" className="h-4 w-4 text-gray-400" />
                        {report.location}
                      </span>
                    </Field>
                  )}
                  {report.tags?.length > 0 && (
                    <Field label="Tags" wide>
                      <div className="flex flex-wrap gap-1.5">
                        {report.tags.map((tag) => (
                          <span key={tag} className="rounded-full border border-gray-200 px-2 py-0.5 text-xs text-gray-700">{tag}</span>
                        ))}
                      </div>
                    </Field>
                  )}
                </dl>
              </Section>

              {coords && (
                <Section title="Map">
                  <div className="-m-4">
                    <iframe
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.01},${coords.lat - 0.01},${coords.lng + 0.01},${coords.lat + 0.01}&layer=mapnik&marker=${coords.lat},${coords.lng}`}
                      className="block h-56 w-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Incident location map"
                    />
                    <div className="flex justify-between border-t border-gray-200 px-4 py-2 text-xs text-gray-500">
                      <span>Lat <span className="font-medium tabular-nums text-gray-800">{coords.lat}</span></span>
                      <span>Lng <span className="font-medium tabular-nums text-gray-800">{coords.lng}</span></span>
                    </div>
                  </div>
                </Section>
              )}

              {report.timeline?.length > 0 && (
                <Section title="Timeline" count={report.timeline.length}>
                  {/* Same flow as the CAA application history: check.png per step,
                      joined by a dashed line, who did it, the action pill, note, time. */}
                  <ol>
                    {report.timeline.map((ev, i) => {
                      const first = i === 0;
                      const last = i === report.timeline.length - 1;
                      return (
                        <li key={ev.id || i} className="flex items-stretch gap-3.5">
                          <div className="flex w-[18px] shrink-0 flex-col items-center">
                            <div className={`h-[3px] w-0 ${first ? '' : 'border-l-2 border-dashed border-slate-300'}`} />
                            <img src="/images/check.png" alt="Done" className="relative z-10 block h-[18px] w-[18px] shrink-0 object-contain" />
                            {!last && <div className="w-0 flex-1 border-l-2 border-dashed border-slate-300" />}
                          </div>
                          <div className={`flex min-w-0 flex-1 flex-col gap-1.5 ${last ? '' : 'pb-6'}`}>
                            <div className="flex min-h-[24px] flex-wrap items-center gap-2">
                              {ev.user?.name && (
                                <span className="text-[15px] font-semibold leading-5 text-[#1E8232]">{ev.user.name}</span>
                              )}
                              <span className="inline-flex h-6 items-center rounded-full border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700">
                                {ev.action ? titleCase(ev.action) : 'Update'}
                              </span>
                              {ev.user?.role && <span className="text-[13px] text-gray-500">{titleCase(ev.user.role)}</span>}
                            </div>
                            <p className="text-sm leading-5 text-gray-700">{ev.description || 'No comment provided'}</p>
                            {ev.timestamp && <p className="text-[13px] leading-[18px] text-gray-500">{fmtDateTime(ev.timestamp)}</p>}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </Section>
              )}

              <Section title="Attached media" count={media.length || null}>
                {media.length === 0 ? (
                  <p className="text-sm text-gray-500">No photos, videos or voice notes were attached.</p>
                ) : (
                  <div className="space-y-5">
                    {images.length > 0 && (
                      <div>
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500">
                          <Icon name="image" className="h-4 w-4" /> Photos ({images.length})
                        </p>
                        {openImage != null && images[openImage] && (
                          <div className="relative mb-3 overflow-hidden rounded-sm border border-gray-200 bg-gray-900">
                            <img src={mediaUrl(images[openImage])} alt={`Photo ${openImage + 1}`} className="max-h-96 w-full object-contain" />
                            <button
                              type="button"
                              onClick={() => setOpenImage(null)}
                              aria-label="Close photo"
                              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-sm border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                            >
                              <Icon name="close" className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                        <div className="grid grid-cols-3 gap-2">
                          {images.map((m, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setOpenImage(openImage === i ? null : i)}
                              className={`overflow-hidden rounded-sm border text-left ${openImage === i ? 'border-emerald-600' : 'border-gray-200'}`}
                            >
                              <img
                                src={mediaUrl(m)}
                                alt={`Photo ${i + 1}`}
                                className="h-24 w-full object-cover"
                                onError={(e) => { e.target.style.visibility = 'hidden'; }}
                              />
                              <span className="block border-t border-gray-200 px-2 py-1 text-xs text-gray-500">
                                Photo {i + 1}{fmtSize(m.size) ? ` · ${fmtSize(m.size)}` : ''}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {videos.length > 0 && (
                      <div>
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500">
                          <Icon name="video" className="h-4 w-4" /> Videos ({videos.length})
                        </p>
                        <div className="space-y-3">
                          {videos.map((m, i) => (
                            <div key={i} className="overflow-hidden rounded-sm border border-gray-200">
                              <video src={mediaUrl(m)} controls preload="metadata" className="block max-h-72 w-full bg-gray-900" />
                              <p className="border-t border-gray-200 px-3 py-1.5 text-xs text-gray-500">
                                Video {i + 1}{fmtSize(m.size) ? ` · ${fmtSize(m.size)}` : ''}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {audio.length > 0 && (
                      <div>
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500">
                          <Icon name="mic" className="h-4 w-4" /> Voice notes ({audio.length})
                        </p>
                        <div className="space-y-2">
                          {audio.map((m, i) => <VoiceNote key={i} media={m} index={i} />)}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
};

export default ViewReportModal;
