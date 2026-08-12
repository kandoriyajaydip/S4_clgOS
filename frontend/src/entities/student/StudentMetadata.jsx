import React from 'react';
export default function StudentMetadata({ data }) {
    if (!data) return null;
    return (
        <div className="cmd-header">
            <div className="cmd-greeting">{data.greeting},</div>
            <div className="cmd-name">{data.welcome_name}</div>
            <div className="cmd-meta">
                <span>{data.branch || 'Department Not Set'}</span>
                &bull; <span>{data.sy || 'Semester Not Set'}</span>
                &bull; <span>{data.division || 'Division Not Set'}</span>
                &bull; <span>Roll {data.roll_number || 'Not Set'}</span>
            </div>
        </div>
    );
}