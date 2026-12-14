import OriginalLogo from './Logo';
import React, { useEffect, useRef, useId } from 'react';
import { Link } from 'react-router-dom';
import { api, usePlatform } from '../lib/platform';
const icons = {
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  check: 'm5 12 4 4L19 6',
  plus: 'M12 5v14M5 12h14',
  close: 'm6 6 12 12M6 18 18 6',
  shield: 'M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6l-8-3zm-4 9 3 3 5-6',
  terminal: 'm4 6 5 6-5 6m9 0h7',
  activity: 'M3 12h4l3-8 4 16 3-8h4',
  cloud: 'M6 18a4 4 0 0 1-1-8 7 7 0 0 1 13-2 5 5 0 0 1 0 10H6',
  code: 'm8 5-6 7 6 7m8-14 6 7-6 7m-3-15-2 16',
  search: 'M21 21l-5-5m2-6a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
  chart: 'M4 3v17h17M8 16v-5m5 5V6m5 10V9',
  globe: 'M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18m9 9a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  book: 'M12 6C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2zm0 0v15',
  calendar: 'M4 5h16v16H4zM8 2v6m8-6v6M4 10h16m-11 4h2m3 0h2m-7 3h2',
  folder: 'M3 6h6l2 3h10v11H3V6z',
  file: 'M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h5',
  award: 'M15 13l3 8-6-3-6 3 3-8m8-6a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  wallet: 'M20 6H4V3h15v3M3 6h18v15H3V6zm12 5h6v5h-6v-5',
  users: 'M16 21v-3a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v3m13-18a4 4 0 0 1 0 8m7 10v-3a4 4 0 0 0-3-4M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  mail: 'M3 5h18v14H3V5zm0 1 9 7 9-7',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8m-2-5h4l1 3 3-1 2 3-2 3 2 3-2 3-3-1-1 3h-4l-1-3-3 1-2-3 2-3-2-3 2-3 3 1 1-3',
  logout: 'M9 4H4v16h5m6-13 5 5-5 5m-6-5h11',
  bell: 'M6 9a6 6 0 0 1 12 0v7l2 2H4l2-2V9zm4 12h4',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  external: 'M14 3h7v7m0-7L10 14m0-10H3v17h17v-7',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5',
  download: 'M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4',
  lock: 'M5 10h14v11H5V10zm3 0V6a4 4 0 0 1 8 0v4m-4 4v3',
  spark: 'm12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7',
  menu: 'M4 6h16M4 12h16M4 18h16',
  video: 'M3 5h12v14H3V5zm12 5 6-4v12l-6-4',
  flag: 'M4 22V3m0 1c5-5 11 5 16 0v11c-5 5-11-5-16 0',
  edit: 'm15 4 5 5M4 20l5-1L21 7l-5-5L4 14v6',
  link: 'm9 15 6-6m-5-3 2-2a5 5 0 0 1 7 7l-2 2m-3 5-2 2a5 5 0 0 1-7-7l2-2',
  info: 'M12 11v6m0-10v1m9 4a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  target: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8m0-5a9 9 0 1 0 0 18 9 9 0 0 0 0-18'
};
export function Icon({
  name = 'arrow',
  size = 20,
  ...rest
}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}><path d={icons[name] || icons.arrow} /></svg>;
}
export function Logo() { return <Link to="/" aria-label="CAPE Studio homepage"><OriginalLogo /></Link>; }
export function Button({
  children,
  to,
  href,
  variant = 'primary',
  className = '',
  icon,
  loading = false,
  ...props
}) {
  const content = <>{loading ? <span className="spinner small" /> : null}{children}{icon && <Icon name={icon} size={17} />}</>;
  const cls = `btn btn--${['primary','lime'].includes(variant) ? 'primary' : 'secondary'} btn-${variant} ${className}`;
  if (to) return <Link to={to} className={cls} {...props}>{content}</Link>;
  if (href) return <a href={href} className={cls} {...props}>{content}</a>;
  return <button className={cls} {...props} disabled={loading || props.disabled}>{content}</button>;
}
export function Badge({
  status,
  children
}) {
  return <span className={`badge badge-${status || 'neutral'}`}><span />{children || String(status || '').replaceAll('_', ' ')}</span>;
}
export function Empty({
  icon = 'folder',
  title = 'Nothing here yet',
  children,
  action
}) {
  return <div className="empty-state"><span className="empty-icon"><Icon name={icon} size={26} /></span><h3>{title}</h3><p>{children}</p>{action}</div>;
}
export function SectionTitle({
  eyebrow,
  title,
  children,
  action
}) {
  return <div className="section-title"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2>{children && <p>{children}</p>}</div>{action}</div>;
}
export function PageHeading({
  eyebrow,
  title,
  description,
  action
}) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}
export function Field({
  label,
  hint,
  children,
  className = ''
}) {
  const generatedId = useId();
  const id = children?.props?.id || generatedId;
  return <div className={`field ${className}`}><label className="field-label" htmlFor={id}>{label}</label>{React.isValidElement(children) ? React.cloneElement(children, {
      id,
      ...(hint ? {
        'aria-describedby': id + '-hint'
      } : {})
    }) : children}{hint && <small id={id + '-hint'}>{hint}</small>}</div>;
}
export function Modal({
  title,
  children,
  onClose,
  wide = false
}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const handle = e => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener('cancel', handle);
    return () => {
      dialog.removeEventListener('cancel', handle);
      dialog.close();
    };
  }, []);
  return <dialog ref={ref} className={`modal ${wide ? 'modal-wide' : ''}`} onClick={e => {
    if (e.target === ref.current) onClose();
  }} aria-labelledby="modal-title"><div className="modal-heading"><h2 id="modal-title">{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close dialog"><Icon name="close" /></button></div><div className="modal-body">{children}</div></dialog>;
}
export function Stat({
  label,
  value,
  detail,
  icon,
  accent = false
}) {
  return <div className={`stat-card ${accent ? 'stat-accent' : ''}`}><div className="stat-label">{label}<span><Icon name={icon || 'chart'} size={18} /></span></div><strong>{value}</strong><small>{detail}</small></div>;
}
export function Alert({
  children,
  type = 'info',
  title
}) {
  return <div className={`alert alert-${type}`}><Icon name={type === 'warning' ? 'flag' : 'info'} size={19} /><div>{title && <strong>{title}</strong>}{children}</div></div>;
}
export function Loading() {
  return <div className="loading-screen"><div className="spinner" /><p>Opening your workspace...</p></div>;
}
export function Files({
  ids = []
}) {
  const {
    state
  } = usePlatform();
  return <div className="file-links">{ids.map(id => {
      const f = state?.files?.find(x => x.id === id);
      return <a href={`/api/files/${id}`} key={id}><Icon name="file" size={15} />{f?.name || 'Attachment'}<Icon name="download" size={13} /></a>;
    })}</div>;
}
export function UploadField({
  value = [],
  onChange
}) {
  const {
    reload,
    notify
  } = usePlatform();
  const input = useRef();
  const [busy, setBusy] = React.useState(false);
  async function upload(files) {
    if (value.length + files.length > 5) {
      notify('Attach up to five files.', 'error');
      return;
    }
    setBusy(true);
    try {
      const ids = [];
      for (const file of files) {
        if (file.size > 8 * 1024 * 1024) throw new Error('Each file must be smaller than 8 MB.');
        const item = await api(`/api/files?name=${encodeURIComponent(file.name)}`, {
          method: 'POST',
          body: file
        });
        ids.push(item.id);
      }
      await reload();
      onChange([...value, ...ids]);
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }
  return <div className="field"><span>Supporting files <small className="muted">(optional)</small></span><div className="upload-zone"><Icon name="upload" size={22} /><div><strong>{busy ? 'Uploading...' : 'Add evidence, not just an update.'}</strong><p>PDF, images, text or CSV. Up to 5 files, 8 MB each.</p></div><input ref={input} type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.txt,.md,.csv" aria-label="Upload supporting evidence" disabled={busy} onChange={e => upload([...e.target.files])} /></div><Files ids={value} />{value.length > 0 && <button type="button" className="text-btn" onClick={() => onChange([])}>Remove attachments from this submission</button>}</div>;
}
export function Tabs({
  items,
  value,
  onChange
}) {
  return <div className="tabs" role="tablist">{items.map(item => <button key={item.id} role="tab" aria-selected={value === item.id} className={value === item.id ? 'active' : ''} onClick={() => onChange(item.id)}>{item.label}{item.count !== undefined && <span>{item.count}</span>}</button>)}</div>;
}
export function Evidence({
  record
}) {
  return <><div className="prose preserve">{record.completed || record.response || record.body}</div>{record.learned && <><h4>What they learned</h4><p className="preserve">{record.learned}</p></>}{record.blockers && <Alert type="warning" title="Blocker">{record.blockers}</Alert>}{record.nextGoals && <><h4>Next week's goals</h4><p className="preserve">{record.nextGoals}</p></>}{[...(record.links || []), ...(record.link ? [record.link] : [])].map(url => <a key={url} className="evidence-link" href={url} target="_blank" rel="noopener noreferrer"><Icon name="link" size={16} />{url}<Icon name="external" size={14} /></a>)}<Files ids={record.files} /></>;
}
