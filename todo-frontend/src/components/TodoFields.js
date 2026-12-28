import React from 'react';
import TagInput from './TagInput';
import { priorityOptions } from '../priority';

export function TodoReusableFields({ values, set, templateFields = false }) {
  return <>
    <div className="ui-auth-field"><label htmlFor="task-title">Title</label><input id="task-title" className="ui-input" value={values.title} onChange={e => set('title', e.target.value)} required placeholder="Enter todo title" /></div>
    <div className="ui-form-grid">
      <div className="ui-auth-field"><label htmlFor="task-type">Activity Type</label><select id="task-type" className="ui-input" value={values.activityType} onChange={e => set('activityType', e.target.value)}>{(templateFields || !values.activityType) && <option value="">Unspecified</option>}{values.activityType && !['definite', 'regular'].includes(values.activityType) && <option value={values.activityType}>{values.activityType}</option>}<option value="definite">Definite End</option><option value="regular">Regular Activity</option></select></div>
      <div className="ui-auth-field"><label htmlFor="task-priority">Priority</label><select id="task-priority" className="ui-input" value={values.priority} onChange={e => set('priority', e.target.value)}>{(templateFields || !values.priority) && <option value="">No priority</option>}{priorityOptions.map(({ label, value }) => <option key={value} value={value}>{label}</option>)}</select></div>
    </div>
  </>;
}

export default function TodoFields({ values, set, editing = false, busy = false }) {
  return <fieldset className="ui-form-fields" disabled={busy}>
    <TodoReusableFields values={values} set={set} />
    {values.activityType === 'definite' && <label className="ui-checkbox"><input type="checkbox" id={editing ? 'completedUpdateInput' : 'completedInput'} checked={values.completed} onChange={e => set('completed', e.target.checked)} />Completed</label>}
    <div className="ui-form-grid">
      <div className="ui-auth-field"><label htmlFor="task-start">Start Date</label><input id="task-start" readOnly={editing} aria-describedby={editing ? "task-start-note" : undefined} type="datetime-local" className="ui-input" value={values.startDate} onChange={e => set('startDate', e.target.value)} required />{editing && <p id="task-start-note" className="ui-auth-note">Start date is fixed after creation.</p>}</div>
      <div className="ui-auth-field"><label htmlFor="task-reminder">Reminder At (optional)</label><input id="task-reminder" type="datetime-local" className="ui-input" value={values.reminderAt} onChange={e => set('reminderAt', e.target.value)} /></div>
    </div>
    <div className="ui-auth-field"><span className="ui-field-label" id="task-tags-label">Tags</span><TagInput value={values.tags} onChange={tags => set('tags', tags)} apiBase={process.env.REACT_APP_API_BASE_URL} /></div>
  </fieldset>;
}
