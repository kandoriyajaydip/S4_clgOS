import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import axiosInstance from '../axiosInstance';

export default function AiChat({
    material: propMaterial
}) {
    const params = useParams();
    const location = useLocation();

    // Deduce functional AI Mode dynamically based on the Native React Routes
    let aiMode = 'default_rag';
    if (location.pathname.includes('/ai_assistant')) aiMode = 'assistant';
    else if (location.pathname.includes('/ai_study')) aiMode = 'study';
    else if (location.pathname.includes('/ai_summarizer')) aiMode = 'summarizer';
    else if (location.pathname.includes('/ai_questions')) aiMode = 'questions';

    // State bindings
    const [resolvedId, setResolvedId] = useState(propMaterial?.id || params.materialId || null);
    const [materialTitle, setMaterialTitle] = useState(propMaterial?.title || (params.materialId ? `Active Context #${params.materialId}` : "Cross-Platform Knowledge Base"));

    useEffect(() => {
        // Enforce strict unlinking across client-side AI transitions
        if (['summarizer', 'questions'].includes(aiMode)) {
            if (!propMaterial?.id && !params.materialId) {
                setResolvedId(null);
                setIsMaterialLinked(false);
            }
        } else {
            setResolvedId(null);
            setIsMaterialLinked(true);
        }
    }, [aiMode, propMaterial?.id, params.materialId]);

    // Subject Form for Mode 3 and mode 4
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedUnit, setSelectedUnit] = useState('');

    // Check if the current mode necessitates a PDF lookup step
    const requiresMaterial = ['summarizer', 'questions'].includes(aiMode);
    const [isMaterialLinked, setIsMaterialLinked] = useState(!requiresMaterial || resolvedId !== null);

    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);
    const threadRef = useRef(null);
    const spotlightRef = useRef(null);

    // Bootstrap Initial System Hooks
    useEffect(() => {
        let introText = `<p class="mb-1 text-dark fw-bold" style="font-size: 0.95rem;">Hello! I am your AI study assistant. I have fully indexed <strong>${materialTitle}</strong>.</p><p class="mb-0 text-secondary fw-bolder">You can ask me to explain chapters, generate precise MCQs, summarize the core syllabus, or translate topics. How can I help you today?</p>`;

        if (aiMode === 'assistant') {
            introText = `<p class="mb-1 text-dark fw-bold" style="font-size: 0.95rem;">Hello! I am the ClgOS Campus Assistant.</p><p class="mb-0 text-secondary fw-bolder">I have direct secure access to your Internal Marks and Attendance records. Ask me anything about your university analytics!</p>`;
        } else if (aiMode === 'study') {
            introText = `<p class="mb-1 text-dark fw-bold" style="font-size: 0.95rem;">Hello! I am your AI Study Helper.</p><p class="mb-0 text-secondary fw-bolder">Need homework help, code debugging, or textbook explanations? I'm an omnipotent web-scale tutor. Ask away!</p>`;
        } else if (aiMode === 'summarizer') {
            introText = `<p class="mb-1 text-dark fw-bold" style="font-size: 0.95rem;">System Locked onto: <strong>${materialTitle}</strong></p><p class="mb-0 text-secondary fw-bolder">I am ready. Simply type "Summarize this PDF" or ask for explicit chapter breakdowns.</p>`;
        } else if (aiMode === 'questions') {
            introText = `<p class="mb-1 text-dark fw-bold" style="font-size: 0.95rem;">System Locked onto: <strong>${materialTitle}</strong></p><p class="mb-0 text-secondary fw-bolder">I am ready. Ask me to generate any length of MCQs, Short Answers, or Long Answers from this document.</p>`;
        }

        setMessages([
            { role: 'ai', content: introText }
        ]);

        if (!window.marked) {
            const script = document.createElement('script');
            script.src = "https://cdn.jsdelivr.net/npm/marked/marked.min.js";
            document.head.appendChild(script);
        }
        if (!window.MathJax) {
            window.MathJax = {
                tex: { inlineMath: [['$', '$'], ['\\(', '\\)']], displayMath: [['$$', '$$'], ['\\[', '\\]']] }
            };
            const mjScript = document.createElement('script');
            mjScript.src = "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js";
            mjScript.async = true;
            document.head.appendChild(mjScript);
        }

        // Mouse Tracker Physics
        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.cdse-glass-notice').forEach(node => {
                const rect = node.getBoundingClientRect();
                node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };
        document.addEventListener('mousemove', handleMouseMove);
        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, [aiMode, materialTitle]);

    useEffect(() => {
        if (threadRef.current) {
            threadRef.current.scrollTop = threadRef.current.scrollHeight;
        }
        if (window.MathJax && window.MathJax.typesetPromise) {
            window.MathJax.typesetPromise().catch(err => console.error(err));
        }
    }, [messages, isLoading, errorMsg]);

    const triggerSubmit = async (queryArg) => {
        const query = (queryArg || inputValue).trim();
        if (!query || isLoading) return;

        if (requiresMaterial && !resolvedId) {
            setErrorMsg("Target material ID is missing. The AI needs a context reference to scan.");
            return;
        }

        setInputValue("");
        setErrorMsg(null);
        setMessages(prev => [...prev, { role: 'user', content: query }]);
        setIsLoading(true);

        try {
            let apiUrl = `/studyhub/student/ai-chat/${resolvedId || 0}/`;
            let payload = { query: query };

            if (aiMode === 'assistant') {
                apiUrl = '/studyhub/api/ai_assistant/';
            } else if (aiMode === 'study') {
                apiUrl = '/studyhub/api/ai_study/';
            } else if (aiMode === 'summarizer') {
                apiUrl = '/studyhub/api/ai_summarizer/';
                payload = { query: query, material_id: resolvedId };
            } else if (aiMode === 'questions') {
                apiUrl = '/studyhub/api/ai_questions/';
                payload = { query: query, material_id: resolvedId };
            }

            const res = await axiosInstance.post(apiUrl, payload);
            const data = res.data;

            if (data.status === "SUCCESS") {
                let parsedHtml = data.response;
                if (window.marked) {
                    try {
                        parsedHtml = window.marked.parse(data.response);
                    } catch (err) {
                        parsedHtml = `<pre style="white-space: pre-wrap;">${data.response}</pre>`;
                    }
                }
                setMessages(prev => [...prev, { role: 'ai', content: parsedHtml }]);
            } else {
                throw new Error(data.error || "RAG engine encountered a massive context failure.");
            }
        } catch (err) {
            const serverMsg = err.response?.data?.error || err.message;
            setErrorMsg(`RAG Pipeline Error: ${serverMsg}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePromptClick = (title, subtitle) => triggerSubmit(`${title}: ${subtitle}`);
    const handleSubmit = (e) => { e.preventDefault(); triggerSubmit(); };

    const handleFetchMaterial = async (e) => {
        e.preventDefault();
        setErrorMsg(null);
        setIsLoading(true);
        try {
            const res = await axiosInstance.get(`/studyhub/api/fetch_material/?subject=${encodeURIComponent(selectedSubject)}&unit=${encodeURIComponent(selectedUnit)}`);
            if (res.data.status === 'SUCCESS') {
                setResolvedId(res.data.material_id);
                setMaterialTitle(res.data.title);
                setIsMaterialLinked(true);
            } else {
                setErrorMsg(res.data.error || "Material fetch failed natively.");
            }
        } catch (err) {
            setErrorMsg("Critical failure querying the StudyHub routing matrix.");
        } finally {
            setIsLoading(false);
        }
    };

    // Floating Engineering Characters Array
    const floatSymbols = ['{', '}', '%', '+', '-', '/', '*', 'const', '∫', '∑', '(', ')', '=', '!=', '&&', '||', '∆', 'π', 'θ', 'λ'];

    if (!isMaterialLinked) {
        return (
            <div className="container-fluid p-0 m-0 position-relative animate__animated animate__fadeIn d-flex justify-content-center align-items-center" style={{ height: "100vh", backgroundColor: "#f8fafc" }}>
                <div className="bg-white p-5 rounded-4 shadow-sm border" style={{ maxWidth: "500px", width: "100%" }}>
                    <h4 className="fw-bolder text-dark text-center mb-4"><i className="bi bi-robot text-primary me-2"></i>Link Study Material</h4>
                    <p className="text-secondary text-center fw-medium mb-4">Please specify the exact subject and unit logic branch to inject securely into the {aiMode === 'summarizer' ? 'Summarization' : 'Question Generator'} AI core.</p>

                    {errorMsg && <div className="alert alert-danger fw-bold small p-3 rounded-3">{errorMsg}</div>}

                    <form onSubmit={handleFetchMaterial}>
                        <div className="mb-3">
                            <label className="form-label fw-bold small text-secondary">Select Subject</label>
                            <select className="form-select bg-light" required value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                                <option value="">-- Choose Context --</option>
                                <option value="TOC">Theory of Computation (TOC)</option>
                                <option value="DM">Discrete Mathematics (DM)</option>
                                <option value="COA">Computer Organization & Arch (COA)</option>
                                <option value="Python">Python-II</option>
                                <option value="FSD-II">FSD-II</option>
                            </select>
                        </div>
                        <div className="mb-4">
                            <label className="form-label fw-bold small text-secondary">Unit Chapter</label>
                            <select className="form-select bg-light" required value={selectedUnit} onChange={e => setSelectedUnit(e.target.value)}>
                                <option value="">-- Targeted Scope --</option>
                                <option value="Unit 1">Unit 1</option>
                                <option value="Unit 2">Unit 2</option>
                                <option value="Unit 3">Unit 3</option>
                                <option value="Unit 4">Unit 4</option>
                                <option value="Unit 5">Unit 5</option>
                            </select>
                        </div>
                        <button type="submit" disabled={isLoading} className="btn btn-primary w-100 fw-bold rounded-3">
                            {isLoading ? "Retrieving Vector Maps..." : "Engage Protocol System"}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid p-0 m-0 position-relative animate__animated animate__fadeIn" style={{ height: "100vh", overflow: "hidden" }}>

            {/* HUD Glass Rendering Core */}
            <style dangerouslySetInnerHTML={{
                __html: `
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 100px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.2), transparent 80%);
                    transition: background 0.1s ease;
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
                .cdse-glass-notice { 
                    background: 
                        linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(240, 245, 250, 0.6)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.8) 0%, rgba(var(--theme-rgb, 13, 110, 253), 0.35) 30%, rgba(255, 255, 255, 0.8) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 20px !important;
                    backdrop-filter: blur(20px) !important;
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 0.9),
                        0 8px 30px rgba(var(--theme-rgb, 13, 110, 253), 0.05) !important;
                    transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.25s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                    position: relative;
                    z-index: 1;
                }
                .cdse-glass-notice:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    box-shadow: 0 15px 40px rgba(var(--theme-rgb, 13, 110, 253), 0.12) !important;
                    transform: translateY(-4px) scale(1.02) !important;
                    z-index: 10 !important;
                }
                .cdse-glass-notice::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(var(--theme-rgb, 13, 110, 253), 0.1), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.25s ease;
                    z-index: 0;
                }
                .cdse-glass-notice:hover::before { opacity: 1; }
                .cdse-glass-notice > * { z-index: 1; position: relative; }

                @keyframes floatUpMath {
                    0% { transform: translateY(110vh) rotate(0deg); opacity: 0; }
                    10% { opacity: 0.35; }
                    90% { opacity: 0.35; }
                    100% { transform: translateY(-10vh) rotate(360deg); opacity: 0; }
                }
                .floating-symbol {
                    position: absolute;
                    color: rgba(13, 110, 253, 0.5);
                    font-weight: bold;
                    pointer-events: none;
                    user-select: none;
                    z-index: 0;
                    opacity: 0;
                }
            `}} />

            {/* Background Master Tracker Phase M */}
            <div className="dashboard-spotlight-layer position-absolute w-100 h-100" ref={spotlightRef} style={{ top: 0, left: 0, zIndex: 0, overflow: 'hidden' }}>
                {floatSymbols.map((sym, i) => (
                    <span key={i} className="floating-symbol" style={{
                        left: (Math.random() * 95) + "%",
                        animation: "floatUpMath " + (15 + Math.random() * 25) + "s linear infinite",
                        animationDelay: "-" + (Math.random() * 25) + "s",
                        fontSize: (1 + Math.random() * 2.5) + "rem",
                        filter: 'blur(1px)'
                    }}>{sym}</span>
                ))}
            </div>

            {/* Layout Wrappers */}
            <div className="d-flex flex-column position-relative h-100" style={{ zIndex: 1 }}>
                {/* AI Chat Header */}
                <nav className="navbar navbar-light bg-white bg-opacity-75 border-bottom shadow-sm py-3 px-4 d-flex justify-content-between" style={{ backdropFilter: 'blur(20px)' }}>
                    <div className="d-flex align-items-center">
                        <Link to="/studyhub" className="btn btn-light rounded-circle shadow-sm me-3 border"
                            style={{ width: "40px", height: "40px", paddingTop: "5px" }}>
                            <i className="bi bi-arrow-left text-dark"></i>
                        </Link>
                        <div>
                            <h5 className="fw-bolder text-dark mb-0 d-flex align-items-center">
                                <i className="bi bi-robot text-primary me-2"></i>
                                {aiMode === 'assistant' && "ClgOS Campus Assistant"}
                                {aiMode === 'study' && "ClgOS Study Helper"}
                                {aiMode === 'summarizer' && "ClgOS PDF Summarizer"}
                                {aiMode === 'questions' && "ClgOS Exam Generator"}
                                {aiMode === 'default_rag' && "ClgOS RAG Chatbot"}
                                <span className="badge bg-warning text-dark ms-2 fw-bolder" style={{ fontSize: "0.65rem" }}>BETA</span>
                            </h5>
                            <p className="text-secondary fw-bolder small mb-0 mt-1 text-truncate" style={{ maxWidth: "400px" }}>
                                {aiMode === 'assistant' ? "Context: Active Student Analytics Matrix" :
                                    aiMode === 'study' ? "Context: Global Web Architecture" :
                                        `Context: ${materialTitle}`}
                            </p>
                        </div>
                    </div>
                    <div className="d-flex align-items-center">
                        <button className="btn btn-outline-primary fw-bolder rounded-pill px-4 shadow-sm bg-white">
                            <i className="bi bi-clock-history me-1"></i>History
                        </button>
                    </div>
                </nav>

                <div className="row flex-grow-1 mx-0" style={{ minHeight: 0 }}>
                    {/* Main Conversation Thread */}
                    <div className="col-lg-8 p-0 border-end d-flex flex-column h-100 bg-transparent">

                        <div className="messages-container p-4 d-flex flex-column gap-4 flex-grow-1 overflow-auto" id="chat-thread" ref={threadRef}>
                            {messages.map((msg, index) => (
                                msg.role === 'ai' ? (
                                    <div key={index} className="d-flex gap-3 w-100 mb-2 mt-2 pe-5 animate__animated animate__fadeInUp animate__faster">
                                        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                                            style={{ width: "40px", height: "40px" }}>
                                            <i className="bi bi-robot"></i>
                                        </div>
                                        <div className="bg-white p-4 rounded-4 rounded-top-0 shadow-sm border text-dark d-flex flex-column w-100"
                                            style={{ fontSize: "0.95rem", boxShadow: "0 8px 30px rgba(0,0,0,0.05)" }} dangerouslySetInnerHTML={{ __html: msg.content }} />
                                    </div>
                                ) : (
                                    <div key={index} className="d-flex justify-content-end gap-3 w-100 mb-2 animate__animated animate__fadeInUp animate__faster">
                                        <div className="bg-primary text-white p-3 rounded-4 rounded-top-end-0 shadow-sm d-inline-block" style={{ maxWidth: "75%", background: "linear-gradient(135deg, var(--bs-primary) 0%, #3a7bd5 100%)" }}>
                                            <p className="mb-0 text-white fw-bold" style={{ fontSize: "0.95rem" }}>{msg.content}</p>
                                        </div>
                                        <div className="bg-dark text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                                            style={{ width: "40px", height: "40px" }}>
                                            <i className="bi bi-person"></i>
                                        </div>
                                    </div>
                                )
                            ))}

                            {/* Loading Stub */}
                            {isLoading && (
                                <div className="d-flex gap-3 w-75 mb-2 mt-4 animate__animated animate__fadeIn">
                                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                                        style={{ width: "40px", height: "40px" }}>
                                        <i className="bi bi-robot"></i>
                                    </div>
                                    <div className="bg-white p-3 rounded-4 rounded-top-0 shadow-sm border d-flex align-items-center">
                                        <div className="spinner-grow spinner-grow-sm text-primary me-2" role="status"></div>
                                        <span className="text-secondary fw-bolder small">Analyzing Document Database Vectors...</span>
                                    </div>
                                </div>
                            )}

                            {/* Error Notification */}
                            {errorMsg && (
                                <div className="d-flex gap-3 w-100 mb-2 mt-4">
                                    <div className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                                        style={{ width: "40px", height: "40px" }}>
                                        <i className="bi bi-exclamation-triangle"></i>
                                    </div>
                                    <div className="bg-white p-3 rounded-4 rounded-top-0 shadow-sm border border-danger">
                                        <p className="mb-0 text-danger fw-bolder small">RAG Pipeline Error: {errorMsg}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Chat Inputs */}
                        <div className="p-4 bg-white bg-opacity-75 border-top flex-shrink-0" style={{ backdropFilter: 'blur(20px)' }}>
                            <form id="ai-chat-form" onSubmit={handleSubmit}>
                                <div className="input-group input-group-lg shadow-sm border rounded-4 bg-white overflow-hidden p-1">
                                    <input type="text" id="chat-input" className="form-control border-0 bg-transparent ps-4 fw-medium text-dark"
                                        placeholder="Ask a question about the document algorithms..." required
                                        value={inputValue} onChange={(e) => setInputValue(e.target.value)} disabled={isLoading} />
                                    <button type="submit" className="btn btn-primary rounded-4 fw-bolder shadow-sm px-5" disabled={isLoading} style={{ background: "linear-gradient(135deg, var(--bs-primary) 0%, #3a7bd5 100%)" }}>
                                        <i className="bi bi-send-fill fs-5"></i>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Prompt Engineering Side Panel */}
                    <div className="col-lg-4 p-4 overflow-auto h-100 bg-transparent">
                        <h6 className="fw-bolder text-dark text-uppercase mb-4" style={{ fontSize: "0.85rem", letterSpacing: "1px" }}>
                            <i className="bi bi-lightning-charge-fill text-warning me-2"></i>Suggested Queries
                        </h6>

                        {/* Injected with Master Optic Engine */}
                        <div className="d-flex flex-column gap-3">
                            {aiMode === 'assistant' && (
                                <>
                                    <button onClick={() => handlePromptClick("Attendance", "What is my total overall attendance? Am I below the threshold?")}
                                        className="btn text-start p-3 text-dark cdse-glass-notice prompt-btn" style={{ '--theme-rgb': '13, 110, 253' }}>
                                        <i className="bi bi-bar-chart-fill text-primary fs-5 mb-2 d-block drop-shadow"></i>
                                        <span className="fw-bolder d-block mb-1">Check Attendance</span>
                                        <span className="small text-secondary fw-bolder">What is my total overall attendance? Am I below the threshold?</span>
                                    </button>
                                    <button onClick={() => handlePromptClick("Internal Marks", "What are my marks in recent T1 and T2 examinations?")}
                                        className="btn text-start p-3 text-dark cdse-glass-notice prompt-btn" style={{ '--theme-rgb': '25, 135, 84' }}>
                                        <i className="bi bi-list-ol text-success fs-5 mb-2 d-block drop-shadow"></i>
                                        <span className="fw-bolder d-block mb-1">Check Internal Marks</span>
                                        <span className="small text-secondary fw-bolder">Retrieve my T1/T2 analytical scorings safely.</span>
                                    </button>
                                </>
                            )}

                            {aiMode === 'summarizer' && (
                                <button onClick={() => handlePromptClick("Summarize PDF", "Generate a rigorous high-level structural breakdown of the entire document.")}
                                    className="btn text-start p-3 text-dark cdse-glass-notice prompt-btn" style={{ '--theme-rgb': '13, 110, 253' }}>
                                    <i className="bi bi-list-columns-reverse text-primary fs-5 mb-2 d-block drop-shadow"></i>
                                    <span className="fw-bolder d-block mb-1">Summarize Core PDF</span>
                                    <span className="small text-secondary fw-bolder">Generate a rigorous high-level structural breakdown of the document.</span>
                                </button>
                            )}

                            {aiMode === 'questions' && (
                                <button onClick={() => handlePromptClick("Generate Questions", "Analyze the syllabus chunks and generate 5 highly probable exam questions.")}
                                    className="btn text-start p-3 text-dark cdse-glass-notice prompt-btn" style={{ '--theme-rgb': '220, 53, 69' }}>
                                    <i className="bi bi-question-square text-danger fs-5 mb-2 d-block drop-shadow"></i>
                                    <span className="fw-bolder d-block mb-1">Predict Exam Papers</span>
                                    <span className="small text-secondary fw-bolder">Analyze chunks sequentially and construct test material seamlessly.</span>
                                </button>
                            )}

                            {aiMode === 'study' && (
                                <button onClick={() => handlePromptClick("Explain like Beginner", "Simplify the core terminology using simple real-world analogies.")}
                                    className="btn text-start p-3 text-dark cdse-glass-notice prompt-btn" style={{ '--theme-rgb': '13, 202, 240' }}>
                                    <i className="bi bi-person-hearts text-info fs-5 mb-2 d-block drop-shadow"></i>
                                    <span className="fw-bolder d-block mb-1">Explain like Beginner</span>
                                    <span className="small text-secondary fw-bolder">Simplify the core terminology using simple real-world analogies.</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
