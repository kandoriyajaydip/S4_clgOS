import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import NotificationCard from '../../shared/ui/NotificationCard';

export default function NotificationsCenter({ initialNotifs }) {
    const [notifs, setNotifs] = useState(initialNotifs || []);
    
    useEffect(() => {
        if (!initialNotifs || initialNotifs.length === 0) {
            api.get('dashboard/notifications/').then(res => {
                if (res.data.notifications) setNotifs(res.data.notifications);
            }).catch(err => console.error("Notification FSD Load Error: ", err));
        } else {
            setNotifs(initialNotifs);
        }
    }, [initialNotifs]);

    return (
        <div>
            <h4 className="section-title">Notification Center</h4>
            <div className="dashboard-card" style={{ padding: '1rem 1.5rem' }}>
                {notifs && notifs.length > 0 ? (
                    notifs.map((n, i) => <NotificationCard key={i} notif={n} />)
                ) : (
                    <div className="py-3 text-center text-muted">No notifications.</div>
                )}
            </div>
        </div>
    );
}