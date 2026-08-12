import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../axiosInstance';

const CATEGORY_CONFIG = {
    'Program Core': { badge: '#dbeafe', badgeText: '#1d4ed8', border: 'rgba(37,99,235,0.3)', icon: 'bi-cpu-fill', accent: '#2563eb' },
    'Professional Elective': { badge: '#ede9fe', badgeText: '#6d28d9', border: 'rgba(124,58,237,0.3)', icon: 'bi-lightbulb-fill', accent: '#7c3aed' },
    'Laboratory Elective': { badge: '#d1fae5', badgeText: '#065f46', border: 'rgba(16,185,129,0.3)', icon: 'bi-flask-fill', accent: '#10b981' },
};
const DEFAULT_CAT = { badge: '#fef3c7', badgeText: '#92400e', border: 'rgba(245,158,11,0.3)', icon: 'bi-book-fill', accent: '#f59e0b' };
function getCfg(cat) { return CATEGORY_CONFIG[cat] || DEFAULT_CAT; }
