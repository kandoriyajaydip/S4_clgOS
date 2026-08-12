import React, { useState, useEffect, useMemo, useRef, useContext } from 'react';
import axiosInstance from '../../axiosInstance';
import { AuthContext } from '../../context/AuthContext';

export default function OrgHierarchyChart() {
    const { user } = useContext(AuthContext);
    const [nodes, setNodes] = useState([]);
    const [rolePrivileges, setRolePrivileges] = useState([]);
    const [workflows, setWorkflows] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [fetchError, setFetchError] = useState(null);

    const [selectedDivision, setSelectedDivision] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [activeNode, setActiveNode] = useState(null);
    const [viewMode, setViewMode] = useState('privileges'); // 'privileges' | 'tree' | 'matrix' | 'flow' | 'workflows'
    const [expandedTiers, setExpandedTiers] = useState({ 1: true, 2: true, 3: true, 4: true, 5: true });

    // Spotlight Engine Ref for Dashboard-Grade Physics
    const spotlightRef = useRef(null);

    const isAdmin = Boolean(user?.is_superuser || user?.is_staff || user?.role?.toLowerCase() === 'admin');

    // Admin CRUD Modal State for Governance Nodes
    const [showNodeModal, setShowNodeModal] = useState(false);
    const [nodeForm, setNodeForm] = useState({
        id: null,
        node_id: '',
        title: '',
        leader: '',
        role: '',
        division: 'Executive Directorate',
        tier: 2,
        tier_name: 'Tier 2: Directorate & Leadership',
        badge: 'Executive',
        badge_color: 'bg-primary text-white',
        icon: 'bi-person-workspace',
        tier_color: '#0284c7',
        description: '',
        responsibilities: '',
        privileges: '',
        location: '',
        email: '',
        phone: '',
        reports_to_id: ''
    });

    // Admin Modal for Editing Role Privileges
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [roleForm, setRoleForm] = useState({
        id: null,
        role: '',
        category: 'Administration',
        badge: 'Admin Access',
        badge_class: 'bg-danger text-white',
        icon: 'bi-shield-lock-fill',
        color: '#ef4444',
        target_users: '',
        can_add: '',
        can_change: '',
        can_remove: '',
        special_privilege: ''
    });

    const [isSaving, setIsSaving] = useState(false);

    // Fetch all governance data directly from backend database APIs
    const fetchGovernanceData = async () => {
        setIsLoading(true);
        setFetchError(null);
        try {
            const [nodesRes, rolesRes, workflowsRes] = await Promise.allSettled([
                axiosInstance.get('/api/campus/governance/nodes/'),
                axiosInstance.get('/api/campus/governance/roles/'),
                axiosInstance.get('/api/campus/governance/workflows/')
            ]);

            const fetchedNodes = nodesRes.status === 'fulfilled' && Array.isArray(nodesRes.value.data) ? nodesRes.value.data : [];
            const fetchedRoles = rolesRes.status === 'fulfilled' && Array.isArray(rolesRes.value.data) ? rolesRes.value.data : [];
            const fetchedWorkflows = workflowsRes.status === 'fulfilled' && Array.isArray(workflowsRes.value.data) ? workflowsRes.value.data : [];

            setNodes(fetchedNodes);
            setRolePrivileges(fetchedRoles);
            setWorkflows(fetchedWorkflows);

            if (fetchedNodes.length > 0) {
                setActiveNode(fetchedNodes[0]);
            }
        } catch (err) {
            console.error("Failed to fetch governance database data:", err);
            setFetchError("Unable to load governance data from the database. Please verify your connection.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchGovernanceData();
    }, []);

    // Dashboard Physics Engine: Spotlight & Cursor Glow Tracking
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.erp-card, .governance-node-card, .quick-action-btn, .privilege-card').forEach(node => {
                const rect = node.getBoundingClientRect();
                node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // Distinct division categories computed dynamically from DB nodes
    const divisions = useMemo(() => {
        const divSet = new Set(nodes.map(n => n.division).filter(Boolean));
        const divArray = [
            { key: 'ALL', label: 'All Governance', icon: 'bi-grid-fill' }
        ];

        const iconMap = {
            'Governance & Trust': 'bi-bank',
            'Executive Directorate': 'bi-person-workspace',
            'Academic Departments': 'bi-laptop',
            'Statutory & Quality Cells': 'bi-shield-check',
            'Student Governance': 'bi-people'
        };

        divSet.forEach(div => {
            divArray.push({
                key: div,
                label: div,
                icon: iconMap[div] || 'bi-diagram-3'
            });
        });

        return divArray;
    }, [nodes]);

    // Filter nodes based on division filter and search query
    const filteredNodes = useMemo(() => {
        return nodes.filter(node => {
            const matchesDiv = selectedDivision === 'ALL' || node.division === selectedDivision;
            const query = searchTerm.toLowerCase();
            const matchesSearch = searchTerm === '' ||
                (node.title && node.title.toLowerCase().includes(query)) ||
                (node.leader && node.leader.toLowerCase().includes(query)) ||
                (node.division && node.division.toLowerCase().includes(query)) ||
                (node.description && node.description.toLowerCase().includes(query)) ||
                (node.privileges && node.privileges.toLowerCase().includes(query));
            return matchesDiv && matchesSearch;
        });
    }, [nodes, selectedDivision, searchTerm]);

    const toggleTier = (tier) => {
        setExpandedTiers(prev => ({ ...prev, [tier]: !prev[tier] }));
    };

    const expandAll = () => {
        setExpandedTiers({ 1: true, 2: true, 3: true, 4: true, 5: true });
    };

    const collapseAll = () => {
        setExpandedTiers({ 1: false, 2: false, 3: false, 4: false, 5: false });
    };

    const nodesByTier = useMemo(() => {
        const grouped = { 1: [], 2: [], 3: [], 4: [], 5: [] };
        filteredNodes.forEach(node => {
            const t = node.tier || 1;
            if (grouped[t]) {
                grouped[t].push(node);
            }
        });
        return grouped;
    }, [filteredNodes]);

    // Dynamic Flowchart Levels generated from database nodes
    const dynamicFlowLevels = useMemo(() => {
        const tierLabels = {
            1: 'Tier 1: Apex Authority & Trust',
            2: 'Tier 2: Executive Directorate & Leadership',
            3: 'Tier 3: Academic Departmental Leadership (HODs)',
            4: 'Tier 4: Statutory, Quality & Functional Cells',
            5: 'Tier 5: Student Representative Democracy'
        };

        const tierIcons = {
            1: 'bi-bank',
            2: 'bi-person-workspace',
            3: 'bi-laptop',
            4: 'bi-shield-check',
            5: 'bi-people'
        };

        const tierColors = {
            1: '#4f46e5',
            2: '#0284c7',
            3: '#059669',
            4: '#d97706',
            5: '#7c3aed'
        };

        const levels = [];
        [1, 2, 3, 4, 5].forEach(tierNum => {
            const tierNodesList = nodes.filter(n => n.tier === tierNum);
            if (tierNodesList.length > 0) {
                const primaryLeader = tierNodesList.map(n => n.leader).filter(Boolean).slice(0, 3).join(', ');
                const primaryTitle = tierNodesList.map(n => n.title).slice(0, 2).join(' • ') + (tierNodesList.length > 2 ? ` (+${tierNodesList.length - 2} more)` : '');
                const samplePrivilege = tierNodesList[0]?.privileges || 'Statutory authority & governance operations';

                levels.push({
                    tier: tierNum,
                    level: tierLabels[tierNum] || `Tier ${tierNum}`,
                    name: primaryTitle,
                    sub: `Lead Officers: ${primaryLeader || 'Institutional Body'}`,
                    color: tierColors[tierNum] || tierNodesList[0]?.tier_color || '#4f46e5',
                    icon: tierIcons[tierNum] || tierNodesList[0]?.icon || 'bi-diagram-3',
                    priv: samplePrivilege,
                    nodeCount: tierNodesList.length,
                    nodes: tierNodesList
                });
            }
        });
        return levels;
    }, [nodes]);

    const getTierMeta = (tier) => {
        switch (tier) {
            case 1:
                return { label: 'Tier 1: Apex Governing Body & Trust', desc: 'Supreme Statutory & Strategic Governance', bg: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', badge: 'Apex Trust' };
            case 2:
                return { label: 'Tier 2: Executive Directorate & Academic Deans', desc: 'Campus Leadership, Operations & Policy Execution', bg: 'linear-gradient(135deg, #0c4a6e 0%, #0369a1 100%)', badge: 'Directorate' };
            case 3:
                return { label: 'Tier 3: Academic Departmental Leadership (HODs)', desc: 'Engineering Disciplines, Curricula & Lab Infrastructure', bg: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)', badge: 'Academic HODs' };
            case 4:
                return { label: 'Tier 4: Statutory, Quality & Functional Cells', desc: 'IQAC, NBA/NAAC, T&P Placements, Anti-Ragging & Exams', bg: 'linear-gradient(135deg, #78350f 0%, #b45309 100%)', badge: 'Statutory Cells' };
            case 5:
                return { label: 'Tier 5: Student Democratic Body & Societies', desc: 'Student Representative Council & Technical Society Governance', bg: 'linear-gradient(135deg, #4c1d95 0%, #6d28d9 100%)', badge: 'Student Body' };
            default:
                return { label: `Tier ${tier}`, desc: '', bg: '#333', badge: `Tier ${tier}` };
        }
    };

    // Open Modal to Add a Node
    const openAddNode = () => {
        setNodeForm({
            id: null,
            node_id: `NODE_${Date.now()}`,
            title: '',
            leader: '',
            role: '',
            division: 'Executive Directorate',
            tier: 2,
            tier_name: 'Tier 2: Directorate & Leadership',
            badge: 'Directorate',
            badge_color: 'bg-primary text-white',
            icon: 'bi-person-workspace',
            tier_color: '#0284c7',
            description: '',
            responsibilities: '',
            privileges: 'Admin Privileges: Full operational mandate',
            location: 'Main Administrative Block',
            email: '',
            phone: '',
            reports_to_id: ''
        });
        setShowNodeModal(true);
    };

    // Open Modal to Edit an Existing Node
    const openEditNode = (node) => {
        setNodeForm({
            id: node.id,
            node_id: node.node_id || '',
            title: node.title || '',
            leader: node.leader || '',
            role: node.role || '',
            division: node.division || 'Executive Directorate',
            tier: node.tier || 2,
            tier_name: node.tier_name || 'Tier 2',
            badge: node.badge || '',
            badge_color: node.badge_color || 'bg-primary text-white',
            icon: node.icon || 'bi-diagram-3',
            tier_color: node.tier_color || '#0284c7',
            description: node.description || '',
            responsibilities: Array.isArray(node.responsibilities) ? node.responsibilities.join('\n') : (node.responsibilities || ''),
            privileges: node.privileges || '',
            location: node.location || '',
            email: node.email || '',
            phone: node.phone || '',
            reports_to_id: node.reports_to_id || ''
        });
        setShowNodeModal(true);
    };

    // Save Governance Node
    const handleSaveNode = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const payload = {
                ...nodeForm,
                responsibilities: nodeForm.responsibilities
                    ? nodeForm.responsibilities.split('\n').map(r => r.trim()).filter(Boolean)
                    : []
            };

            if (nodeForm.id) {
                const resp = await axiosInstance.put(`/api/campus/governance/nodes/${nodeForm.id}/`, payload);
                setNodes(prev => prev.map(n => n.id === nodeForm.id ? resp.data : n));
                if (activeNode?.id === nodeForm.id) setActiveNode(resp.data);
                alert("Governance node updated successfully!");
            } else {
                const resp = await axiosInstance.post('/api/campus/governance/nodes/', payload);
                setNodes(prev => [...prev, resp.data]);
                setActiveNode(resp.data);
                alert("New Governance entity registered successfully!");
            }
            setShowNodeModal(false);
        } catch (err) {
            console.error("Failed to save governance node:", err);
            alert("Error saving governance node. Please ensure all required fields are filled or check admin permissions.");
        } finally {
            setIsSaving(false);
        }
    };

    // Delete Governance Node
    const handleDeleteNode = async (nodeId, nodeTitle) => {
        if (window.confirm(`Are you sure you want to remove the governance node "${nodeTitle}"?`)) {
            try {
                await axiosInstance.delete(`/api/campus/governance/nodes/${nodeId}/`);
                setNodes(prev => prev.filter(n => n.id !== nodeId));
                if (activeNode?.id === nodeId) {
                    setActiveNode(nodes.find(n => n.id !== nodeId) || null);
                }
                alert(`Governance node "${nodeTitle}" has been removed.`);
            } catch (err) {
                console.error("Failed to delete node:", err);
                alert("Error deleting node. Check admin permissions.");
            }
        }
    };

    // Open Modal to Edit Role Privileges
    const openEditRole = (roleItem) => {
        setRoleForm({
            id: roleItem.id,
            role: roleItem.role || '',
            category: roleItem.category || '',
            badge: roleItem.badge || '',
            badge_class: roleItem.badge_class || 'bg-primary text-white',
            icon: roleItem.icon || 'bi-person-badge',
            color: roleItem.color || '#4f46e5',
            target_users: roleItem.target_users || '',
            can_add: Array.isArray(roleItem.can_add) ? roleItem.can_add.join('\n') : (roleItem.can_add || ''),
            can_change: Array.isArray(roleItem.can_change) ? roleItem.can_change.join('\n') : (roleItem.can_change || ''),
            can_remove: Array.isArray(roleItem.can_remove) ? roleItem.can_remove.join('\n') : (roleItem.can_remove || ''),
            special_privilege: roleItem.special_privilege || ''
        });
        setShowRoleModal(true);
    };

    // Save Role Privilege Changes
    const handleSaveRole = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const payload = {
                ...roleForm,
                can_add: roleForm.can_add.split('\n').map(s => s.trim()).filter(Boolean),
                can_change: roleForm.can_change.split('\n').map(s => s.trim()).filter(Boolean),
                can_remove: roleForm.can_remove.split('\n').map(s => s.trim()).filter(Boolean)
            };

            if (roleForm.id) {
                const resp = await axiosInstance.put(`/api/campus/governance/roles/${roleForm.id}/`, payload);
                setRolePrivileges(prev => prev.map(r => r.id === roleForm.id ? resp.data : r));
                alert("Role privileges updated successfully!");
            } else {
                const resp = await axiosInstance.post('/api/campus/governance/roles/', payload);
                setRolePrivileges(prev => [...prev, resp.data]);
                alert("New Role Privilege configured successfully!");
            }
            setShowRoleModal(false);
        } catch (err) {
            console.error("Failed to save role privileges:", err);
            alert("Error saving role privileges. Check admin permissions.");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="erp-card shadow-sm border-0 rounded-4 overflow-hidden mb-4 p-5 text-center bg-white animate__animated animate__fadeIn">
                <div className="spinner-border text-primary mx-auto mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
                    <span className="visually-hidden">Loading Governance Database...</span>
                </div>
                <h5 className="fw-bold text-dark mb-1">Loading Institutional Governance Database</h5>
                <p className="text-muted small mb-0">Fetching live organizational structure, statutory cells, and role privileges matrix...</p>
            </div>
        );
    }

    if (fetchError) {
        return (
            <div className="erp-card shadow-sm border-0 rounded-4 overflow-hidden mb-4 p-5 text-center bg-white animate__animated animate__fadeIn">
                <i className="bi bi-exclamation-triangle-fill text-danger display-4 mb-3"></i>
                <h5 className="fw-bold text-dark mb-2">Governance Data Retrieval Error</h5>
                <p className="text-secondary small mb-4">{fetchError}</p>
                <button onClick={fetchGovernanceData} className="btn btn-primary btn-sm rounded-pill px-4 mx-auto shadow-sm">
                    <i className="bi bi-arrow-clockwise me-1"></i> Retry Loading
                </button>
            </div>
        );
    }

    return (
        <div className="governance-container position-relative animate__animated animate__fadeIn" style={{ zIndex: 1 }}>
            {/* Global Spotlight Matrix Layer (Dashboard Physics) */}
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>

            {/* Dashboard-Grade Unified Styling Engine */}
            <style dangerouslySetInnerHTML={{
                __html: `
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 140px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.12), transparent 80%);
                    transition: background 0.08s ease;
                }
                @property --card-angle {
                    syntax: "<angle>";
                    initial-value: 0deg;
                    inherits: false;
                }
                @keyframes profileBorderTrace {
                    0% { --card-angle: 0deg; }
                    100% { --card-angle: 360deg; }
                }
                .erp-card, .governance-node-card, .privilege-card { 
                    background: 
                        linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(241, 245, 249, 0.6)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.9) 0%, rgba(109, 140, 190, 0.25) 30%, rgba(255, 255, 255, 0.9) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 20px !important;
                    backdrop-filter: blur(20px) !important;
                    -webkit-backdrop-filter: blur(20px) !important;
                    box-shadow: 
                        inset 0 1px 2px rgba(255, 255, 255, 0.95),
                        inset 0 -1px 3px rgba(109, 140, 190, 0.1),
                        0 8px 30px rgba(109, 140, 190, 0.06) !important;
                    transition: all 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                    position: relative;
                    overflow: hidden;
                    z-index: 1;
                }
                .erp-card:hover, .governance-node-card:hover, .privilege-card:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.02);
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 1),
                        0 18px 45px rgba(109, 140, 190, 0.22) !important;
                    transform: translateY(-4px) scale(1.015);
                    z-index: 5;
                }
                .erp-card::before, .governance-node-card::before, .privilege-card::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(37, 99, 235, 0.15), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.2s ease;
                    z-index: 0;
                }
                .erp-card:hover::before, .governance-node-card:hover::before, .privilege-card:hover::before {
                    opacity: 1;
                }
                .erp-card > *, .governance-node-card > *, .privilege-card > * { z-index: 1; position: relative; }
                
                .quick-nav-pill {
                    transition: all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
                    backdrop-filter: blur(10px);
                }
                .quick-nav-pill:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                }
                
                .node-selected-glow {
                    box-shadow: 0 0 0 2px #2563eb, 0 12px 30px rgba(37, 99, 235, 0.22) !important;
                    border-color: #2563eb !important;
                }

                .flow-connector-line {
                    position: absolute;
                    left: 28px;
                    top: 36px;
                    bottom: -20px;
                    width: 3px;
                    background: linear-gradient(to bottom, #2563eb, #9333ea);
                    opacity: 0.35;
                    z-index: 0;
                }

                .fw-bold, .fw-semibold, .fw-medium { color: #0f172a; }
                .text-muted { color: #475569 !important; }
            `}} />

            {/* Component Master Container */}
            <div className="card shadow-sm border-0 rounded-4 overflow-hidden mb-4 bg-white" style={{ position: "relative", zIndex: 1 }}>
                
                {/* Header with Glassmorphic Gradient & Control Bar */}
                <div className="p-4 border-0 text-white" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)" }}>
                    <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3">
                        <div>
                            <div className="d-inline-flex align-items-center gap-2 bg-primary bg-opacity-25 text-white px-3 py-1 rounded-pill mb-2 border border-primary border-opacity-25 backdrop-blur">
                                <i className="bi bi-diagram-3-fill text-warning"></i>
                                <span className="small fw-semibold">Interactive Institutional Governance Architecture</span>
                            </div>
                            <h4 className="fw-bold mb-1 text-white">Organisational Structure & Role Privileges Matrix</h4>
                            <p className="text-light opacity-75 small mb-0">
                                Dynamic reporting hierarchy, statutory mandates, and granular CRUD permissions sourced live from the database.
                            </p>
                        </div>

                        {/* View Switcher & Expand/Collapse */}
                        <div className="d-flex flex-wrap align-items-center gap-2">
                            <div className="btn-group bg-white bg-opacity-10 p-1 rounded-pill border border-white border-opacity-15 backdrop-blur" role="group">
                                <button
                                    type="button"
                                    className={`btn btn-sm rounded-pill px-3 fw-bold quick-nav-pill ${viewMode === 'privileges' ? 'btn-warning text-dark shadow-sm' : 'btn-link text-white text-decoration-none'}`}
                                    onClick={() => setViewMode('privileges')}
                                >
                                    <i className="bi bi-key-fill me-1"></i> Role Privileges
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-sm rounded-pill px-3 fw-bold quick-nav-pill ${viewMode === 'tree' ? 'btn-primary shadow-sm' : 'btn-link text-white text-decoration-none'}`}
                                    onClick={() => setViewMode('tree')}
                                >
                                    <i className="bi bi-diagram-3 me-1"></i> Tier Tree
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-sm rounded-pill px-3 fw-bold quick-nav-pill ${viewMode === 'matrix' ? 'btn-primary shadow-sm' : 'btn-link text-white text-decoration-none'}`}
                                    onClick={() => setViewMode('matrix')}
                                >
                                    <i className="bi bi-grid-3x3-gap-fill me-1"></i> Matrix Grid
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-sm rounded-pill px-3 fw-bold quick-nav-pill ${viewMode === 'flow' ? 'btn-primary shadow-sm' : 'btn-link text-white text-decoration-none'}`}
                                    onClick={() => setViewMode('flow')}
                                >
                                    <i className="bi bi-bezier2 me-1"></i> Flowchart
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-sm rounded-pill px-3 fw-bold quick-nav-pill ${viewMode === 'workflows' ? 'btn-primary shadow-sm' : 'btn-link text-white text-decoration-none'}`}
                                    onClick={() => setViewMode('workflows')}
                                >
                                    <i className="bi bi-arrow-repeat me-1"></i> Statutory Workflows
                                </button>
                            </div>

                            {/* Admin Add Node Button */}
                            {isAdmin && (
                                <button
                                    onClick={openAddNode}
                                    className="btn btn-success btn-sm rounded-pill px-3 fw-bold quick-nav-pill shadow-sm"
                                    title="Add new governance entity"
                                >
                                    <i className="bi bi-plus-lg me-1"></i> Add Node
                                </button>
                            )}

                            {viewMode !== 'privileges' && viewMode !== 'workflows' && (
                                <div className="d-flex gap-1">
                                    <button
                                        onClick={expandAll}
                                        className="btn btn-outline-light btn-sm rounded-pill px-2 py-1 small quick-nav-pill"
                                        title="Expand all tiers"
                                    >
                                        <i className="bi bi-arrows-expand me-1"></i> Expand
                                    </button>
                                    <button
                                        onClick={collapseAll}
                                        className="btn btn-outline-light btn-sm rounded-pill px-2 py-1 small quick-nav-pill"
                                        title="Collapse all tiers"
                                    >
                                        <i className="bi bi-arrows-collapse me-1"></i> Collapse
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Filter and Search Bar (shown for Tree, Matrix, and Flow views) */}
                    {viewMode !== 'privileges' && viewMode !== 'workflows' && (
                        <div className="mt-4 pt-3 border-top border-white border-opacity-10 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                            {/* Division Pills */}
                            <div className="d-flex flex-wrap gap-2">
                                {divisions.map(div => (
                                    <button
                                        key={div.key}
                                        onClick={() => setSelectedDivision(div.key)}
                                        className={`btn btn-sm rounded-pill fw-semibold px-3 d-flex align-items-center gap-1 quick-nav-pill ${selectedDivision === div.key ? 'btn-light text-dark shadow-sm fw-bold' : 'btn-outline-light text-light'}`}
                                    >
                                        <i className={`bi ${div.icon}`}></i>
                                        <span>{div.label}</span>
                                    </button>
                                ))}
                            </div>

                            {/* Search Input */}
                            <div className="position-relative" style={{ minWidth: "260px" }}>
                                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                                <input
                                    type="text"
                                    className="form-control form-control-sm rounded-pill ps-5 bg-white bg-opacity-10 text-white border border-white border-opacity-25 shadow-none"
                                    placeholder="Search officer, role, privilege..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ color: '#fff' }}
                                />
                                {searchTerm && (
                                    <button
                                        onClick={() => setSearchTerm('')}
                                        className="btn btn-link btn-sm text-light position-absolute top-50 end-0 translate-middle-y me-2 p-0 text-decoration-none"
                                    >
                                        <i className="bi bi-x-circle-fill"></i>
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Main Interactive Hierarchy Canvas Area */}
                <div className="p-4" style={{ backgroundColor: "#f8fafc" }}>
                    
                    {/* 1. ROLE PRIVILEGES & ACCESS MATRIX VIEW */}
                    {viewMode === 'privileges' ? (
                        <div>
                            <div className="erp-card p-4 mb-4 d-flex align-items-center justify-content-between gap-3 bg-white border-start border-primary border-4 shadow-sm">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="bg-primary bg-opacity-10 p-3 rounded-circle text-primary flex-shrink-0">
                                        <i className="bi bi-shield-lock-fill fs-3"></i>
                                    </div>
                                    <div>
                                        <h6 className="fw-bold text-dark mb-1">Granular Role Privileges & Capabilities Architecture</h6>
                                        <p className="text-muted small mb-0">
                                            The College OS operates on a strict Role-Based Access Control (RBAC) security model. Each role is assigned specific create (+Add), modify (✎ Change), delete (✕ Remove), and quorum voting authorities across modules. All role definitions below are fetched dynamically from the database.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="row g-4">
                                {rolePrivileges.map((item, idx) => (
                                    <div key={item.id || idx} className="col-lg-6">
                                        <div className="privilege-card h-100 p-4 d-flex flex-column"
                                            style={{ borderTop: `4px solid ${item.color || '#4f46e5'}` }}>
                                            {/* Role Header */}
                                            <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                                                <div className="d-flex align-items-center gap-3">
                                                    <div
                                                        className="rounded-3 d-flex align-items-center justify-content-center text-white flex-shrink-0 shadow-sm"
                                                        style={{ width: '48px', height: '48px', backgroundColor: item.color || '#4f46e5' }}
                                                    >
                                                        <i className={`bi ${item.icon || 'bi-person-badge'} fs-4`}></i>
                                                    </div>
                                                    <div>
                                                        <h5 className="fw-bold text-dark mb-0">{item.role}</h5>
                                                        <small className="text-muted fw-medium">{item.category}</small>
                                                    </div>
                                                </div>
                                                <div className="d-flex align-items-center gap-2">
                                                    <span className={`badge ${item.badge_class || item.badgeClass || 'bg-primary text-white'} rounded-pill px-3 py-1 small`}>
                                                        {item.badge}
                                                    </span>
                                                    {isAdmin && (
                                                        <button
                                                            onClick={() => openEditRole(item)}
                                                            className="btn btn-outline-secondary btn-sm p-1 px-2 rounded-circle"
                                                            title="Edit Role Privileges"
                                                        >
                                                            <i className="bi bi-pencil"></i>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="bg-white bg-opacity-70 p-2 px-3 rounded-3 small text-secondary mb-3 border border-light">
                                                <i className="bi bi-people me-1 text-primary"></i> <strong>Assigned To:</strong> {item.target_users || item.targetUsers}
                                            </div>

                                            {/* CRUD Privilege Panels */}
                                            <div className="d-flex flex-column gap-3 mb-3 flex-grow-1">
                                                {/* CAN ADD */}
                                                <div className="p-3 rounded-3 bg-success bg-opacity-10 border border-success border-opacity-25">
                                                    <span className="fw-bold text-success small d-flex align-items-center gap-1 mb-2">
                                                        <i className="bi bi-plus-circle-fill"></i> Can Add / Create (+):
                                                    </span>
                                                    <ul className="list-unstyled mb-0 d-flex flex-column gap-1 small text-secondary">
                                                        {(item.can_add || item.canAdd || []).map((act, i) => (
                                                            <li key={i} className="d-flex align-items-center gap-2">
                                                                <i className="bi bi-check2 text-success fw-bold"></i>
                                                                <span>{act}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                {/* CAN CHANGE */}
                                                <div className="p-3 rounded-3 bg-warning bg-opacity-10 border border-warning border-opacity-25">
                                                    <span className="fw-bold text-dark small d-flex align-items-center gap-1 mb-2">
                                                        <i className="bi bi-pencil-square text-warning"></i> Can Change / Edit (✎):
                                                    </span>
                                                    <ul className="list-unstyled mb-0 d-flex flex-column gap-1 small text-secondary">
                                                        {(item.can_change || item.canChange || []).map((act, i) => (
                                                            <li key={i} className="d-flex align-items-center gap-2">
                                                                <i className="bi bi-pencil text-warning"></i>
                                                                <span>{act}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                {/* CAN REMOVE */}
                                                <div className="p-3 rounded-3 bg-danger bg-opacity-10 border border-danger border-opacity-25">
                                                    <span className="fw-bold text-danger small d-flex align-items-center gap-1 mb-2">
                                                        <i className="bi bi-trash3-fill"></i> Can Remove / Delete (✕):
                                                    </span>
                                                    <ul className="list-unstyled mb-0 d-flex flex-column gap-1 small text-secondary">
                                                        {(item.can_remove || item.canRemove || []).map((act, i) => (
                                                            <li key={i} className="d-flex align-items-center gap-2">
                                                                <i className="bi bi-x-circle text-danger"></i>
                                                                <span>{act}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>

                                            {/* Special Privilege Highlight */}
                                            <div className="mt-auto pt-3 border-top">
                                                <div className="d-flex align-items-start gap-2 small">
                                                    <i className="bi bi-stars text-warning fs-5"></i>
                                                    <span className="text-dark"><strong>Key Privilege:</strong> {item.special_privilege || item.specialPrivilege}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : viewMode === 'workflows' ? (
                        /* 2. STATUTORY WORKFLOWS VIEW */
                        <div>
                            <div className="erp-card p-4 mb-4 d-flex align-items-center gap-3 bg-white border-start border-primary border-4 shadow-sm">
                                <div className="bg-primary bg-opacity-10 p-3 rounded-circle text-primary flex-shrink-0">
                                    <i className="bi bi-arrow-repeat fs-3"></i>
                                </div>
                                <div>
                                    <h6 className="fw-bold text-dark mb-1">Institutional Statutory Governance Workflows</h6>
                                    <p className="text-muted small mb-0">
                                        Official multi-stage approval lifecycles for syllabus updates, club activities, anti-ragging compliance, and decentralized quorum voting.
                                    </p>
                                </div>
                            </div>

                            <div className="row g-4">
                                {workflows.map((wf, idx) => (
                                    <div key={wf.id || idx} className="col-12 col-xl-6">
                                        <div className="erp-card h-100 p-4">
                                            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                                                <div className="d-flex align-items-center gap-2">
                                                    <div className="p-2 rounded-3 bg-primary bg-opacity-10 text-primary fs-4">
                                                        <i className={`bi ${wf.icon || 'bi-gear'}`}></i>
                                                    </div>
                                                    <h6 className="fw-bold text-dark mb-0">{wf.title}</h6>
                                                </div>
                                                <span className={`badge ${wf.badge_color || 'bg-primary'} rounded-pill px-3 py-1 small`}>
                                                    {wf.badge}
                                                </span>
                                            </div>
                                            <p className="text-muted small mb-4">{wf.description}</p>

                                            {/* Workflow Steps */}
                                            <div className="d-flex flex-column gap-3">
                                                {(wf.steps || []).map((step, sIdx) => (
                                                    <div key={sIdx} className="d-flex align-items-start gap-3 p-3 rounded-3 bg-white bg-opacity-70 border border-light shadow-sm">
                                                        <div
                                                            className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0 shadow-sm"
                                                            style={{ width: '32px', height: '32px', backgroundColor: step.color || '#4f46e5', fontSize: '0.85rem' }}
                                                        >
                                                            {step.step || sIdx + 1}
                                                        </div>
                                                        <div className="flex-grow-1 min-w-0">
                                                            <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                                                                <h6 className="fw-bold text-dark mb-0 small">{step.title}</h6>
                                                                <span className="badge bg-secondary bg-opacity-10 text-dark small">{step.role}</span>
                                                            </div>
                                                            <p className="text-muted small mb-0">{step.desc}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        /* 3. TIER TREE, MATRIX GRID & FLOWCHART VIEWS */
                        <div className="row g-4">
                            {/* Main Canvas Area */}
                            <div className={activeNode ? "col-xl-8 col-lg-7" : "col-12"}>
                                {filteredNodes.length === 0 ? (
                                    <div className="erp-card text-center p-5 bg-white shadow-sm">
                                        <i className="bi bi-search display-5 text-muted mb-3 d-block"></i>
                                        <h5 className="fw-bold text-dark">No Matching Governance Nodes Found</h5>
                                        <p className="text-muted small mb-3">Try searching with a different keyword or switch to "All Governance".</p>
                                        <button
                                            onClick={() => { setSelectedDivision('ALL'); setSearchTerm(''); }}
                                            className="btn btn-primary btn-sm rounded-pill px-4 mx-auto shadow-sm"
                                        >
                                            Reset Filters
                                        </button>
                                    </div>
                                ) : viewMode === 'tree' ? (
                                    /* TIER TREE VIEW */
                                    <div className="d-flex flex-column gap-4">
                                        {[1, 2, 3, 4, 5].map(tier => {
                                            const tierNodes = nodesByTier[tier];
                                            if (!tierNodes || tierNodes.length === 0) return null;
                                            const meta = getTierMeta(tier);
                                            const isExpanded = expandedTiers[tier];

                                            return (
                                                <div key={tier} className="erp-card shadow-sm overflow-hidden bg-white p-0">
                                                    {/* Tier Banner / Accordion Header */}
                                                    <div
                                                        onClick={() => toggleTier(tier)}
                                                        className="p-3 px-4 d-flex justify-content-between align-items-center cursor-pointer text-white transition-all hover-opacity"
                                                        style={{ background: meta.bg, cursor: 'pointer' }}
                                                    >
                                                        <div className="d-flex align-items-center gap-3">
                                                            <span className="badge bg-white bg-opacity-25 text-white fw-bold px-3 py-1 rounded-pill backdrop-blur">
                                                                {meta.badge}
                                                            </span>
                                                            <div>
                                                                <h6 className="fw-bold mb-0 text-white">{meta.label}</h6>
                                                                <small className="text-white-50">{meta.desc} • {tierNodes.length} Key Entity{tierNodes.length > 1 ? 'ies' : ''}</small>
                                                            </div>
                                                        </div>
                                                        <div className="d-flex align-items-center gap-2">
                                                            <i className={`bi ${isExpanded ? 'bi-chevron-up' : 'bi-chevron-down'} fs-5 text-white`}></i>
                                                        </div>
                                                    </div>

                                                    {/* Tier Node Cards Grid */}
                                                    {isExpanded && (
                                                        <div className="p-3 p-md-4" style={{ backgroundColor: "#f8fafc" }}>
                                                            <div className="row g-3">
                                                                 {tierNodes.map(node => {
                                                                    const isSelected = activeNode?.node_id === node.node_id || activeNode?.id === node.id;
                                                                    const tierColor = node.tier_color || node.tierColor || '#0284c7';
                                                                    const badgeColor = node.badge_color || node.badgeColor || 'bg-primary text-white';

                                                                    return (
                                                                        <div
                                                                            key={node.node_id || node.id}
                                                                            className={tier === 1 || tier === 2 ? "col-12 col-md-6" : "col-12 col-md-6 col-xxl-4"}
                                                                        >
                                                                            <div
                                                                                onClick={() => setActiveNode(node)}
                                                                                className={`governance-node-card h-100 p-3 d-flex flex-column cursor-pointer ${isSelected ? 'node-selected-glow' : ''}`}
                                                                                style={{
                                                                                    cursor: 'pointer',
                                                                                    borderLeft: `4px solid ${tierColor} !important`
                                                                                }}
                                                                            >
                                                                                <div className="d-flex align-items-start gap-3 mb-2">
                                                                                    <div
                                                                                        className="rounded-3 d-flex align-items-center justify-content-center text-white flex-shrink-0 shadow-sm"
                                                                                        style={{ width: '42px', height: '42px', backgroundColor: tierColor }}
                                                                                    >
                                                                                        <i className={`bi ${node.icon || 'bi-diagram-3'} fs-5`}></i>
                                                                                    </div>
                                                                                    <div className="flex-grow-1 min-w-0">
                                                                                        <div className="d-flex align-items-center justify-content-between gap-1 mb-1">
                                                                                            <span className={`badge ${badgeColor} text-uppercase px-2 py-0`} style={{ fontSize: '0.65rem' }}>
                                                                                                {node.badge}
                                                                                            </span>
                                                                                            <div className="d-flex align-items-center gap-1">
                                                                                                {isAdmin && (
                                                                                                    <>
                                                                                                        <button
                                                                                                            onClick={(e) => { e.stopPropagation(); openEditNode(node); }}
                                                                                                            className="btn btn-outline-secondary btn-sm p-0 px-1 border-0"
                                                                                                            title="Edit Node"
                                                                                                        >
                                                                                                            <i className="bi bi-pencil" style={{ fontSize: '0.75rem' }}></i>
                                                                                                        </button>
                                                                                                        <button
                                                                                                            onClick={(e) => { e.stopPropagation(); handleDeleteNode(node.id, node.title); }}
                                                                                                            className="btn btn-outline-danger btn-sm p-0 px-1 border-0"
                                                                                                            title="Delete Node"
                                                                                                        >
                                                                                                            <i className="bi bi-trash3" style={{ fontSize: '0.75rem' }}></i>
                                                                                                        </button>
                                                                                                    </>
                                                                                                )}
                                                                                                {isSelected && (
                                                                                                    <span className="badge bg-primary text-white small">Active</span>
                                                                                                )}
                                                                                            </div>
                                                                                        </div>
                                                                                        <h6 className="fw-bold text-dark mb-1 text-truncate" title={node.title}>
                                                                                            {node.title}
                                                                                        </h6>
                                                                                        <p className="text-secondary small mb-0 fw-semibold text-truncate" title={node.leader}>
                                                                                            <i className="bi bi-person me-1 text-muted"></i>{node.leader}
                                                                                        </p>
                                                                                    </div>
                                                                                </div>

                                                                                <p className="text-muted small mt-2 mb-2 line-clamp-2" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                                                    {node.description}
                                                                                </p>

                                                                                {node.privileges && (
                                                                                    <div className="bg-white bg-opacity-70 p-2 rounded-3 small text-dark mb-3 border-start border-primary border-3 shadow-2xs">
                                                                                        <i className="bi bi-shield-check text-primary me-1"></i>
                                                                                        <span className="small"><strong>Privilege:</strong> {node.privileges.split(':')[1] || node.privileges}</span>
                                                                                    </div>
                                                                                )}

                                                                                <div className="mt-auto pt-2 border-top d-flex justify-content-between align-items-center">
                                                                                    <small className="text-muted">
                                                                                        <i className="bi bi-geo-alt me-1"></i>{(node.location || '').split(',')[0]}
                                                                                    </small>
                                                                                    <span className="text-primary fw-bold small">
                                                                                        Inspect <i className="bi bi-arrow-right-short"></i>
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : viewMode === 'matrix' ? (
                                    /* MATRIX GRID VIEW */
                                    <div className="row g-3">
                                        {filteredNodes.map(node => {
                                            const isSelected = activeNode?.node_id === node.node_id || activeNode?.id === node.id;
                                            const tierColor = node.tier_color || node.tierColor || '#0284c7';
                                            const badgeColor = node.badge_color || node.badgeColor || 'bg-primary text-white';

                                            return (
                                                <div key={node.node_id || node.id} className="col-12 col-md-6 col-xl-6">
                                                    <div
                                                        onClick={() => setActiveNode(node)}
                                                        className={`governance-node-card h-100 p-4 d-flex flex-column cursor-pointer ${isSelected ? 'node-selected-glow' : ''}`}
                                                        style={{
                                                            cursor: 'pointer',
                                                            borderLeft: `4px solid ${tierColor} !important`
                                                        }}
                                                    >
                                                        <div className="d-flex align-items-start gap-3 mb-3">
                                                            <div
                                                                className="rounded-circle d-flex align-items-center justify-content-center text-white flex-shrink-0 shadow-sm"
                                                                style={{ width: '48px', height: '48px', backgroundColor: tierColor }}
                                                            >
                                                                <i className={`bi ${node.icon || 'bi-diagram-3'} fs-4`}></i>
                                                            </div>
                                                            <div className="flex-grow-1">
                                                                <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <span className="badge bg-secondary bg-opacity-10 text-dark small">{node.tier_name || node.tierName}</span>
                                                                        <span className={`badge ${badgeColor} small`}>{node.badge}</span>
                                                                    </div>
                                                                    {isAdmin && (
                                                                        <div className="btn-group">
                                                                            <button
                                                                                onClick={(e) => { e.stopPropagation(); openEditNode(node); }}
                                                                                className="btn btn-outline-secondary btn-sm p-1 px-2 rounded-start-3"
                                                                                title="Edit Node"
                                                                            >
                                                                                <i className="bi bi-pencil"></i>
                                                                            </button>
                                                                            <button
                                                                                onClick={(e) => { e.stopPropagation(); handleDeleteNode(node.id, node.title); }}
                                                                                className="btn btn-outline-danger btn-sm p-1 px-2 rounded-end-3"
                                                                                title="Delete Node"
                                                                            >
                                                                                <i className="bi bi-trash3"></i>
                                                                            </button>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <h5 className="fw-bold text-dark mb-1">{node.title}</h5>
                                                                <div className="text-primary fw-semibold small mb-2">{node.leader}</div>
                                                            </div>
                                                        </div>

                                                        <p className="text-muted small leading-relaxed mb-3">
                                                            {node.description}
                                                        </p>

                                                        {node.privileges && (
                                                            <div className="bg-white bg-opacity-70 p-2 rounded-3 small text-dark mb-3 border-start border-warning border-3 shadow-2xs">
                                                                <i className="bi bi-key-fill text-warning me-1"></i>
                                                                <span className="small"><strong>Privilege:</strong> {node.privileges}</span>
                                                            </div>
                                                        )}

                                                        {Array.isArray(node.responsibilities) && node.responsibilities.length > 0 && (
                                                            <div className="bg-white bg-opacity-70 p-2 rounded-3 small mb-3 border border-light">
                                                                <span className="fw-bold text-dark d-block mb-1"><i className="bi bi-check2-circle me-1 text-success"></i>Key Mandate:</span>
                                                                <span className="text-muted">{node.responsibilities[0]}</span>
                                                            </div>
                                                        )}

                                                        <div className="mt-auto pt-2 border-top d-flex justify-content-between align-items-center">
                                                            <span className="small text-muted"><i className="bi bi-geo-alt me-1"></i>{node.location}</span>
                                                            <button className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-bold quick-nav-pill">
                                                                Inspect
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    /* FLOWCHART VIEW (100% Sourced from DB Nodes) */
                                    <div className="erp-card p-4">
                                        <div className="d-flex align-items-center justify-content-between mb-4">
                                            <h6 className="fw-bold text-dark mb-0">
                                                <i className="bi bi-bezier2 me-2 text-primary"></i>Sequential Reporting & Governance Hierarchy
                                            </h6>
                                            <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-pill small fw-bold">
                                                Live Database Cascade
                                            </span>
                                        </div>
                                        <div className="d-flex flex-column gap-3 position-relative">
                                            {dynamicFlowLevels.map((step, idx) => (
                                                <div
                                                    key={idx}
                                                    onClick={() => step.nodes && step.nodes.length > 0 && setActiveNode(step.nodes[0])}
                                                    className="governance-node-card p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 cursor-pointer"
                                                    style={{ cursor: 'pointer', borderLeft: `4px solid ${step.color} !important` }}
                                                >
                                                    <div className="d-flex align-items-center gap-3">
                                                        <div
                                                            className="rounded-circle d-flex align-items-center justify-content-center text-white flex-shrink-0 fw-bold shadow-sm"
                                                            style={{ width: '45px', height: '45px', backgroundColor: step.color }}
                                                        >
                                                            <i className={`bi ${step.icon} fs-5`}></i>
                                                        </div>
                                                        <div>
                                                            <span className="badge bg-secondary bg-opacity-10 text-dark small mb-1">{step.level}</span>
                                                            <h6 className="fw-bold text-dark mb-0">{step.name}</h6>
                                                            <small className="text-muted">{step.sub}</small>
                                                        </div>
                                                    </div>
                                                    <div className="bg-white bg-opacity-70 p-2 rounded-3 border border-light small text-dark">
                                                        <i className="bi bi-shield-lock me-1 text-primary"></i><strong>Privileges:</strong> {step.priv}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Dedicated Interactive Node Detail Inspector Drawer */}
                            {activeNode && (
                                <div className="col-xl-4 col-lg-5">
                                    <div className="erp-card p-0 sticky-top shadow-sm overflow-hidden" style={{ top: '20px' }}>
                                        {/* Inspector Header with Dynamic Gradient */}
                                        <div
                                            className="p-4 text-white position-relative"
                                            style={{
                                                background: `linear-gradient(135deg, ${activeNode.tier_color || activeNode.tierColor || '#0284c7'} 0%, #0f172a 100%)`
                                            }}
                                        >
                                            <div className="d-flex align-items-center justify-content-between mb-2">
                                                <span className="badge bg-white bg-opacity-25 text-white small text-uppercase backdrop-blur">
                                                    {activeNode.tier_name || activeNode.tierName || `Tier ${activeNode.tier}`}
                                                </span>
                                                <div className="d-flex align-items-center gap-2">
                                                    <span className="badge bg-warning text-dark fw-bold small">
                                                        {activeNode.badge}
                                                    </span>
                                                    {isAdmin && (
                                                        <button
                                                            onClick={() => openEditNode(activeNode)}
                                                            className="btn btn-light btn-sm rounded-circle p-1 px-2"
                                                            title="Edit Entity"
                                                        >
                                                            <i className="bi bi-pencil text-dark"></i>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                            <h5 className="fw-bold mb-1 text-white">{activeNode.title}</h5>
                                            <p className="text-white-50 small mb-0">
                                                <i className="bi bi-person-fill me-1"></i>{activeNode.leader}
                                            </p>
                                        </div>

                                        {/* Inspector Body Details */}
                                        <div className="p-4">
                                            {activeNode.privileges && (
                                                <div className="p-3 rounded-3 bg-warning bg-opacity-10 border border-warning border-opacity-25 mb-4">
                                                    <h6 className="fw-bold text-dark small mb-1">
                                                        <i className="bi bi-key-fill text-warning me-1"></i>Assigned Role Privileges
                                                    </h6>
                                                    <p className="small text-secondary mb-0">{activeNode.privileges}</p>
                                                </div>
                                            )}

                                            <h6 className="fw-bold text-dark mb-2">
                                                <i className="bi bi-info-circle text-primary me-2"></i>Entity Mandate & Overview
                                            </h6>
                                            <p className="text-muted small leading-relaxed mb-4">
                                                {activeNode.description}
                                            </p>

                                            {Array.isArray(activeNode.responsibilities) && activeNode.responsibilities.length > 0 && (
                                                <>
                                                    <h6 className="fw-bold text-dark mb-3">
                                                        <i className="bi bi-list-check text-success me-2"></i>Core Statutory Responsibilities
                                                    </h6>
                                                    <ul className="list-unstyled mb-4 d-flex flex-column gap-2">
                                                        {activeNode.responsibilities.map((resp, i) => (
                                                            <li key={i} className="d-flex align-items-start gap-2 small text-secondary">
                                                                <i className="bi bi-check-circle-fill text-success mt-1 flex-shrink-0" style={{ fontSize: '0.85rem' }}></i>
                                                                <span>{resp}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </>
                                            )}

                                            <div className="bg-white bg-opacity-70 p-3 rounded-4 border border-light mb-4 shadow-2xs">
                                                <h6 className="fw-bold text-dark small mb-3">
                                                    <i className="bi bi-geo-alt-fill text-danger me-2"></i>Administrative Coordinates
                                                </h6>
                                                <div className="d-flex flex-column gap-2 small">
                                                    {activeNode.location && (
                                                        <div className="d-flex align-items-center gap-2 text-secondary">
                                                            <i className="bi bi-building text-muted"></i>
                                                            <span><strong>Office:</strong> {activeNode.location}</span>
                                                        </div>
                                                    )}
                                                    {activeNode.email && (
                                                        <div className="d-flex align-items-center gap-2 text-secondary">
                                                            <i className="bi bi-envelope-at text-muted"></i>
                                                            <span><strong>Email:</strong> <a href={`mailto:${activeNode.email}`} className="text-primary text-decoration-none">{activeNode.email}</a></span>
                                                        </div>
                                                    )}
                                                    {activeNode.phone && (
                                                        <div className="d-flex align-items-center gap-2 text-secondary">
                                                            <i className="bi bi-telephone text-muted"></i>
                                                            <span><strong>Contact:</strong> {activeNode.phone}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="d-grid gap-2">
                                                {activeNode.email && (
                                                    <a
                                                        href={`mailto:${activeNode.email}`}
                                                        className="btn btn-primary btn-sm rounded-pill fw-bold shadow-sm quick-nav-pill"
                                                    >
                                                        <i className="bi bi-envelope me-1"></i> Send Official Inquiry
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* ADMIN MODAL: Add / Edit Governance Node */}
            {showNodeModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(10px)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                            <div className="modal-header bg-primary text-white p-4 border-0" style={{ background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)" }}>
                                <div>
                                    <h5 className="modal-title fw-bold">
                                        <i className="bi bi-diagram-3-fill me-2"></i>
                                        {nodeForm.id ? 'Edit Governance Entity' : 'Register Governance Entity'}
                                    </h5>
                                    <p className="text-white-50 small mb-0">Configure tier authority, statutory mandates, reporting lines, and officer credentials.</p>
                                </div>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setShowNodeModal(false)}
                                ></button>
                            </div>
                            <form onSubmit={handleSaveNode}>
                                <div className="modal-body p-4" style={{ backgroundColor: "#f8fafc" }}>
                                    <div className="row g-3">
                                        <div className="col-md-8">
                                            <label className="form-label fw-bold small text-dark">Entity / Council Title</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Academic Council & Board of Studies"
                                                value={nodeForm.title}
                                                onChange={(e) => setNodeForm({ ...nodeForm, title: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Entity Unique Code</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. ACADEMIC_COUNCIL"
                                                value={nodeForm.node_id}
                                                onChange={(e) => setNodeForm({ ...nodeForm, node_id: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Designated Leader / Officer</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Dean of Academics"
                                                value={nodeForm.leader}
                                                onChange={(e) => setNodeForm({ ...nodeForm, leader: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Division / Category</label>
                                            <select
                                                className="form-select rounded-3"
                                                value={nodeForm.division}
                                                onChange={(e) => setNodeForm({ ...nodeForm, division: e.target.value })}
                                            >
                                                <option value="Governance & Trust">Governance & Trust</option>
                                                <option value="Executive Directorate">Executive Directorate</option>
                                                <option value="Academic Departments">Academic Departments</option>
                                                <option value="Statutory & Quality Cells">Statutory & Quality Cells</option>
                                                <option value="Student Governance">Student Governance</option>
                                            </select>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Hierarchy Tier (1-5)</label>
                                            <select
                                                className="form-select rounded-3"
                                                value={nodeForm.tier}
                                                onChange={(e) => {
                                                    const t = parseInt(e.target.value);
                                                    const meta = getTierMeta(t);
                                                    setNodeForm({ ...nodeForm, tier: t, tier_name: meta.label, badge: meta.badge });
                                                }}
                                            >
                                                <option value={1}>Tier 1: Apex Governing Body & Trust</option>
                                                <option value={2}>Tier 2: Executive Directorate & Deans</option>
                                                <option value={3}>Tier 3: Academic Department HODs</option>
                                                <option value={4}>Tier 4: Statutory & Functional Cells</option>
                                                <option value={5}>Tier 5: Student Body & Societies</option>
                                            </select>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Official Email</label>
                                            <input
                                                type="email"
                                                className="form-control rounded-3"
                                                placeholder="council@ljiet.edu.in"
                                                value={nodeForm.email}
                                                onChange={(e) => setNodeForm({ ...nodeForm, email: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Office / Coordinates</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Block A, Room 102"
                                                value={nodeForm.location}
                                                onChange={(e) => setNodeForm({ ...nodeForm, location: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Operational Privileges & Authority</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Full CRUD: Syllabus, Faculty Allocation, Quorum Voting"
                                                value={nodeForm.privileges}
                                                onChange={(e) => setNodeForm({ ...nodeForm, privileges: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Entity Overview & Mandate</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="2"
                                                value={nodeForm.description}
                                                onChange={(e) => setNodeForm({ ...nodeForm, description: e.target.value })}
                                                required
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Key Statutory Responsibilities (One per line)</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="3"
                                                placeholder="Curriculum formulation&#10;Academic calendar signoff&#10;Faculty appraisal oversight"
                                                value={nodeForm.responsibilities}
                                                onChange={(e) => setNodeForm({ ...nodeForm, responsibilities: e.target.value })}
                                            ></textarea>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer bg-white p-3 border-top">
                                    <button
                                        type="button"
                                        className="btn btn-secondary rounded-pill px-4"
                                        onClick={() => setShowNodeModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm"
                                        disabled={isSaving}
                                    >
                                        {isSaving ? 'Saving...' : nodeForm.id ? 'Update Entity' : 'Register Entity'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* ADMIN MODAL: Edit Role Privileges */}
            {showRoleModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(10px)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                            <div className="modal-header bg-dark text-white p-4 border-0" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)" }}>
                                <div>
                                    <h5 className="modal-title fw-bold text-white">
                                        <i className="bi bi-key-fill text-warning me-2"></i>
                                        Edit Role Privileges: {roleForm.role}
                                    </h5>
                                    <p className="text-white-50 small mb-0">Assign create (+Add), edit (✎ Change), and delete (✕ Remove) capabilities.</p>
                                </div>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setShowRoleModal(false)}
                                ></button>
                            </div>
                            <form onSubmit={handleSaveRole}>
                                <div className="modal-body p-4" style={{ backgroundColor: "#f8fafc" }}>
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Role Name</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                value={roleForm.role}
                                                onChange={(e) => setRoleForm({ ...roleForm, role: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Category</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                value={roleForm.category}
                                                onChange={(e) => setRoleForm({ ...roleForm, category: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Target Users / Constituents</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                value={roleForm.target_users}
                                                onChange={(e) => setRoleForm({ ...roleForm, target_users: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-success">Can Add / Create Items (+)</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="3"
                                                placeholder="Enter one add capability per line"
                                                value={roleForm.can_add}
                                                onChange={(e) => setRoleForm({ ...roleForm, can_add: e.target.value })}
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-warning">Can Change / Edit Items (✎)</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="3"
                                                placeholder="Enter one change capability per line"
                                                value={roleForm.can_change}
                                                onChange={(e) => setRoleForm({ ...roleForm, can_change: e.target.value })}
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-danger">Can Remove / Delete Items (✕)</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="3"
                                                placeholder="Enter one remove capability per line"
                                                value={roleForm.can_remove}
                                                onChange={(e) => setRoleForm({ ...roleForm, can_remove: e.target.value })}
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Special Privilege Highlight</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                value={roleForm.special_privilege}
                                                onChange={(e) => setRoleForm({ ...roleForm, special_privilege: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer bg-white p-3 border-top">
                                    <button
                                        type="button"
                                        className="btn btn-secondary rounded-pill px-4"
                                        onClick={() => setShowRoleModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm"
                                        disabled={isSaving}
                                    >
                                        {isSaving ? 'Saving...' : 'Save Privileges'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
