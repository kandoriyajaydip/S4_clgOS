import React from 'react';
export default function NotificationCard({ notif }) {
    // Map missing FSD bindings implicitly catching original Django structures
    const catClass = notif.category_class || (notif.category === 'Attendance' ? 'notif-cat-attendance' : 'notif-cat-other');
    return (
        <div className="notif-item">
            <div className="d-flex justify-content-between align-items-start">
                <div>
                    <span className={`notif-category ${catClass}`}>
                        {notif.category_name || notif.category}
                    </span>
                    <div className="notif-title">{notif.title}</div>
                    <a href={notif.link_url || '#'} className="notif-action">{notif.link_text || 'View Action'} &rarr;</a>
                </div>
                <span className="notif-time">{notif.time}</span>
            </div>
        </div>
    );
}