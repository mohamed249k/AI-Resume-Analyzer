// AI Resume Analyzer & Score System
// Main Application Script with PDF Support

// ========== CONSTANTS AND CONFIGURATION ==========
const APP_CONFIG = {
    name: "AI Resume Analyzer",
    version: "2.0.0",
    storageKey: "resumeAnalyzerData",
    defaultWeights: {
        ats: 25,
        keyword: 30,
        structure: 20,
        readability: 15,
        verbs: 10
    }
};

// Role-specific keywords database
const ROLE_KEYWORDS = {
    frontend: [
        "javascript", "react", "typescript", "html", "css", "redux", "vue", "angular",
        "webpack", "jest", "testing", "responsive", "ux", "git", "rest", "api",
        "sass", "bootstrap", "npm", "node", "frontend", "ui", "development",
        "next.js", "tailwind", "web", "application", "front-end", "component"
    ],
    backend: [
        "python", "java", "node", "express", "django", "spring", "sql", "mongodb",
        "postgresql", "docker", "kubernetes", "aws", "azure", "microservices", "api",
        "rest", "graphql", "authentication", "security", "linux", "server", "backend",
        "database", "serverless", "lambda", "nosql", "architecture", "scalability"
    ],
    fullstack: [
        "javascript", "react", "node", "express", "mongodb", "sql", "html", "css",
        "typescript", "docker", "aws", "api", "rest", "git", "agile", "fullstack",
        "frontend", "backend", "devops", "testing", "deployment", "architecture",
        "mern", "mean", "web", "application", "full-stack", "integration"
    ],
    data: [
        "python", "sql", "pandas", "numpy", "machine learning", "statistics", "analysis",
        "tableau", "powerbi", "excel", "r", "visualization", "data", "analytics",
        "hadoop", "spark", "etl", "database", "reporting", "dashboard", "insights",
        "big data", "data science", "analysis", "modeling", "predictive", "business intelligence"
    ],
    uiux: [
        "figma", "sketch", "adobe xd", "prototyping", "wireframing", "user research",
        "usability", "testing", "design system", "ui", "ux", "interaction", "visual",
        "responsive", "mobile", "web", "user experience", "interface", "design", "creative",
        "user interface", "design thinking", "user-centered", "mockup", "prototype"
    ],
    pm: [
        "product", "management", "agile", "scrum", "jira", "roadmap", "strategy",
        "stakeholder", "requirements", "user stories", "backlog", "sprint", "kanban",
        "metrics", "kpi", "analytics", "leadership", "communication", "team", "project",
        "product owner", "business", "vision", "prioritization", "delivery", "coordination"
    ]
};

// Action verbs for scoring
const ACTION_VERBS = [
    "led", "managed", "developed", "created", "implemented", "designed", "built",
    "improved", "optimized", "increased", "reduced", "achieved", "delivered",
    "transformed", "initiated", "established", "launched", "produced", "enhanced",
    "streamlined", "automated", "coordinated", "facilitated", "negotiated",
    "mentored", "trained", "resolved", "solved", "analyzed", "researched",
    "architected", "engineered", "constructed", "formulated", "generated",
    "pioneered", "revolutionized", "spearheaded", "orchestrated", "masterminded"
];

// Section detection patterns
const SECTION_PATTERNS = {
    summary: /^(summary|objective|about|profile|professional summary)$/i,
    skills: /^(skills|technical skills|competencies|expertise|technologies)$/i,
    experience: /^(experience|work experience|employment|professional experience|work history)$/i,
    education: /^(education|academic background|qualifications|certifications)$/i,
    projects: /^(projects|portfolio|key projects|selected projects)$/i
};

// ========== STATE MANAGEMENT ==========
let appState = {
    currentView: "analyzer",
    currentAnalysis: null,
    history: [],
    settings: {
        weights: { ...APP_CONFIG.defaultWeights },
        theme: "dark",
        defaultRole: "frontend",
        autoSave: true,
        autoParsePDF: true
    },
    comparisonData: {
        resumeA: null,
        resumeB: null
    }
};

// ========== DOM ELEMENTS ==========
const elements = {
    // Navigation
    themeToggle: document.getElementById('themeToggle'),
    historyBtn: document.getElementById('historyBtn'),
    compareBtn: document.getElementById('compareBtn'),
    helpBtn: document.getElementById('helpBtn'),
    printBtn: document.getElementById('printBtn'),
    
    // Role selection
    roleSelect: document.getElementById('roleSelect'),
    customRoleInput: document.getElementById('customRoleInput'),
    
    // Sidebar navigation
    navItems: document.querySelectorAll('.nav-item'),
    
    // Views
    views: {
        analyzer: document.getElementById('analyzerView'),
        comparison: document.getElementById('comparisonView'),
        history: document.getElementById('historyView'),
        settings: document.getElementById('settingsView')
    },
    
    // Analyzer elements
    resumeInput: document.getElementById('resumeInput'),
    charCount: document.getElementById('charCount'),
    clearBtn: document.getElementById('clearBtn'),
    previewToggle: document.getElementById('previewToggle'),
    sampleBtn: document.getElementById('sampleBtn'),
    downloadSamplePDF: document.getElementById('downloadSamplePDF'),
    fileUpload: document.getElementById('fileUpload'),
    fileName: document.getElementById('fileName'),
    previewPanel: document.getElementById('previewPanel'),
    sectionPreview: document.getElementById('sectionPreview'),
    
    // Analysis controls
    analyzeBtn: document.getElementById('analyzeBtn'),
    progressRing: document.getElementById('progressRing'),
    
    // Results elements
    resultsSection: document.getElementById('resultsSection'),
    finalScore: document.getElementById('finalScore'),
    scoreSummary: document.getElementById('scoreSummary'),
    atsScore: document.getElementById('atsScore'),
    keywordScore: document.getElementById('keywordScore'),
    structureScore: document.getElementById('structureScore'),
    readabilityScore: document.getElementById('readabilityScore'),
    verbsScore: document.getElementById('verbsScore'),
    
    // Lists and containers
    strengthsList: document.getElementById('strengthsList'),
    weaknessesList: document.getElementById('weaknessesList'),
    missingKeywords: document.getElementById('missingKeywords'),
    sectionDetection: document.getElementById('sectionDetection'),
    recommendationsList: document.getElementById('recommendationsList'),
    
    // Explanation elements
    explainButtons: document.querySelectorAll('.explain-btn'),
    
    // Action buttons
    saveAnalysisBtn: document.getElementById('saveAnalysisBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    copyAdviceBtn: document.getElementById('copyAdviceBtn'),
    
    // Comparison elements
    comparisonInputA: document.getElementById('comparisonInputA'),
    comparisonInputB: document.getElementById('comparisonInputB'),
    swapResumes: document.getElementById('swapResumes'),
    clearComparison: document.getElementById('clearComparison'),
    compareBtnAction: document.getElementById('compareBtnAction'),
    loadFromHistoryCompare: document.getElementById('loadFromHistoryCompare'),
    comparisonResults: document.getElementById('comparisonResults'),
    comparisonDetails: document.getElementById('comparisonDetails'),
    deltaSummary: document.getElementById('deltaSummary'),
    scoresA: document.getElementById('scoresA'),
    scoresB: document.getElementById('scoresB'),
    
    // History elements
    historyList: document.getElementById('historyList'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),
    refreshHistoryBtn: document.getElementById('refreshHistoryBtn'),
    
    // Settings elements
    atsWeight: document.getElementById('atsWeight'),
    keywordWeight: document.getElementById('keywordWeight'),
    structureWeight: document.getElementById('structureWeight'),
    readabilityWeight: document.getElementById('readabilityWeight'),
    verbsWeight: document.getElementById('verbsWeight'),
    atsWeightValue: document.getElementById('atsWeightValue'),
    keywordWeightValue: document.getElementById('keywordWeightValue'),
    structureWeightValue: document.getElementById('structureWeightValue'),
    readabilityWeightValue: document.getElementById('readabilityWeightValue'),
    verbsWeightValue: document.getElementById('verbsWeightValue'),
    totalWeight: document.getElementById('totalWeight'),
    defaultRole: document.getElementById('defaultRole'),
    defaultTheme: document.getElementById('defaultTheme'),
    autoSave: document.getElementById('autoSave'),
    autoParsePDF: document.getElementById('autoParsePDF'),
    exportAllBtn: document.getElementById('exportAllBtn'),
    importDataBtn: document.getElementById('importDataBtn'),
    resetAppBtn: document.getElementById('resetAppBtn'),
    storedCount: document.getElementById('storedCount'),
    storageUsed: document.getElementById('storageUsed'),
    
    // Export/Import
    exportBtn: document.getElementById('exportBtn'),
    importBtn: document.getElementById('importBtn'),
    
    // Toast and Modal
    toast: document.getElementById('toast'),
    helpModal: document.getElementById('helpModal'),
    modalClose: document.querySelector('.modal-close')
};

// ========== INITIALIZATION ==========
function init() {
    loadAppState();
    setupEventListeners();
    setupDragAndDrop();
    updateUI();
    showToast('AI Resume Analyzer loaded successfully! PDF support enabled.', 'success');
}

// ========== EVENT LISTENERS SETUP ==========
function setupEventListeners() {
    // Theme toggle
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    // Navigation
    elements.navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            switchView(item.dataset.view);
        });
    });
    
    // Role selection
    elements.roleSelect.addEventListener('change', handleRoleChange);
    
    // Analyzer inputs
    elements.resumeInput.addEventListener('input', updateCharCount);
    elements.clearBtn.addEventListener('click', clearResumeInput);
    elements.previewToggle.addEventListener('click', togglePreview);
    elements.sampleBtn.addEventListener('click', loadSampleResume);
    elements.downloadSamplePDF.addEventListener('click', downloadSamplePDF);
    elements.fileUpload.addEventListener('change', handleFileUpload);
    
    // Analysis
    elements.analyzeBtn.addEventListener('click', analyzeResume);
    elements.resumeInput.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') analyzeResume();
    });
    
    // Explanation toggles
    elements.explainButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const scoreType = e.currentTarget.dataset.score;
            toggleExplanation(scoreType);
        });
    });
    
    // Action buttons
    elements.saveAnalysisBtn.addEventListener('click', saveCurrentAnalysis);
    elements.exportJsonBtn.addEventListener('click', exportCurrentAnalysis);
    elements.copyAdviceBtn.addEventListener('click', copyAdviceToClipboard);
    elements.printBtn.addEventListener('click', () => window.print());
    
    // Comparison
    elements.compareBtn.addEventListener('click', () => switchView('comparison'));
    elements.swapResumes.addEventListener('click', swapComparisonResumes);
    elements.clearComparison.addEventListener('click', clearComparison);
    elements.compareBtnAction.addEventListener('click', compareResumes);
    elements.loadFromHistoryCompare.addEventListener('click', loadFromHistoryForComparison);
    
    // Comparison file uploads
    document.querySelectorAll('.file-input-small').forEach(input => {
        input.addEventListener('change', handleComparisonFileUpload);
    });
    
    // History
    elements.historyBtn.addEventListener('click', () => switchView('history'));
    elements.clearHistoryBtn.addEventListener('click', clearHistory);
    elements.refreshHistoryBtn.addEventListener('click', refreshHistory);
    
    // Weight sliders
    const weightSliders = ['atsWeight', 'keywordWeight', 'structureWeight', 'readabilityWeight', 'verbsWeight'];
    weightSliders.forEach(sliderId => {
        elements[sliderId].addEventListener('input', updateWeights);
    });
    
    // Settings controls
    elements.defaultRole.addEventListener('change', updateSettings);
    elements.defaultTheme.addEventListener('change', updateSettings);
    elements.autoSave.addEventListener('change', updateSettings);
    elements.autoParsePDF.addEventListener('change', updateSettings);
    elements.exportAllBtn.addEventListener('click', exportAllData);
    elements.importDataBtn.addEventListener('click', importData);
    elements.resetAppBtn.addEventListener('click', resetAppData);
    
    // Export/Import
    elements.exportBtn.addEventListener('click', exportAllData);
    elements.importBtn.addEventListener('click', importData);
    
    // Help
    elements.helpBtn.addEventListener('click', showHelp);
    elements.modalClose.addEventListener('click', hideHelp);
    elements.helpModal.addEventListener('click', (e) => {
        if (e.target === elements.helpModal) hideHelp();
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
}

// ========== PDF FUNCTIONS ==========

// Clean extracted PDF text
function cleanExtractedPDFText(text) {
    if (!text) return '';
    
    let cleaned = text
        .replace(/\n{3,}/g, '\n\n')
        .replace(/\s{2,}/g, ' ')
        .replace(/•/g, '• ')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .trim();
    
    // Reconstruct paragraphs
    const lines = cleaned.split('\n');
    const reconstructed = [];
    let currentParagraph = [];
    
    lines.forEach((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) {
            if (currentParagraph.length > 0) {
                reconstructed.push(currentParagraph.join(' '));
                currentParagraph = [];
            }
        } else if (trimmed.length < 60 && !trimmed.endsWith('.') && !trimmed.endsWith(':')) {
            if (currentParagraph.length > 0) {
                reconstructed.push(currentParagraph.join(' '));
                currentParagraph = [];
            }
            reconstructed.push(trimmed);
        } else {
            currentParagraph.push(trimmed);
        }
    });
    
    if (currentParagraph.length > 0) {
        reconstructed.push(currentParagraph.join(' '));
    }
    
    return reconstructed.join('\n\n');
}

// Extract text from PDF
async function extractTextFromPDF(file) {
    return new Promise((resolve, reject) => {
        if (!file || (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf'))) {
            reject(new Error('Invalid PDF file'));
            return;
        }

        const reader = new FileReader();
        
        reader.onload = async function(event) {
            try {
                showToast('Processing PDF file...', 'info');
                
                const typedarray = new Uint8Array(event.target.result);
                
                // Check if pdfjsLib is available
                if (typeof pdfjsLib === 'undefined') {
                    reject(new Error('PDF library not loaded. Please refresh the page.'));
                    return;
                }
                
                // Load PDF
                const loadingTask = pdfjsLib.getDocument({ data: typedarray });
                const pdf = await loadingTask.promise;
                
                let fullText = '';
                
                // Extract text from each page
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items
                        .map(item => item.str)
                        .join(' ')
                        .replace(/\s+/g, ' ')
                        .trim();
                    
                    fullText += pageText + '\n\n';
                }
                
                // Clean and format the extracted text
                const cleanedText = cleanExtractedPDFText(fullText);
                resolve(cleanedText);
                
            } catch (error) {
                console.error('PDF extraction error:', error);
                reject(new Error('Failed to extract text from PDF: ' + error.message));
            }
        };
        
        reader.onerror = function(error) {
            reject(new Error('Error reading PDF file'));
        };
        
        reader.readAsArrayBuffer(file);
    });
}

// Handle file upload (TXT or PDF)
async function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Validate file type
    const validTypes = ['text/plain', 'application/pdf'];
    const validExtensions = ['.txt', '.pdf'];
    
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    const fileType = file.type;
    
    if (!validTypes.includes(fileType) && !validExtensions.includes(fileExtension)) {
        showToast('Please upload a .txt or .pdf file', 'error');
        return;
    }
    
    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
        showToast('File size too large (max 5MB)', 'error');
        return;
    }
    
    try {
        let extractedText;
        
        if (fileType === 'application/pdf' || fileExtension === '.pdf') {
            // Show processing message
            elements.fileName.innerHTML = `
                <span class="pdf-processing">
                    <i class="fas fa-spinner fa-spin"></i>
                    Processing PDF file...
                </span>
            `;
            
            extractedText = await extractTextFromPDF(file);
            
            elements.fileName.innerHTML = `
                <span class="text-success">
                    <i class="fas fa-check-circle"></i>
                    PDF processed successfully
                    <span class="file-type-badge">PDF</span>
                </span>
            `;
        } else {
            // Plain text file
            extractedText = await file.text();
            
            elements.fileName.innerHTML = `
                <span class="text-success">
                    <i class="fas fa-check-circle"></i>
                    Text file loaded
                    <span class="file-type-badge">TXT</span>
                </span>
            `;
        }
        
        // Set extracted text to textarea
        elements.resumeInput.value = extractedText;
        updateCharCount();
        
        // Show success message
        showToast(`${fileType === 'application/pdf' ? 'PDF' : 'Text'} file uploaded successfully`, 'success');
        
        // Auto-detect sections if preview is enabled
        if (!elements.previewPanel.classList.contains('hidden')) {
            const sections = detectSections(extractedText);
            updateSectionPreview(sections);
        }
        
    } catch (error) {
        console.error('Error reading file:', error);
        showToast('Error: ' + error.message, 'error');
        elements.fileName.textContent = '';
    }
    
    // Reset file input
    event.target.value = '';
}

// Handle comparison file upload
async function handleComparisonFileUpload(event) {
    const file = event.target.files[0];
    const target = event.target.dataset.target; // A or B
    if (!file) return;
    
    // Validate file type
    const validExtensions = ['.txt', '.pdf'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!validExtensions.includes(fileExtension)) {
        showToast('Please upload a .txt or .pdf file', 'error');
        return;
    }
    
    try {
        let extractedText;
        
        if (fileExtension === '.pdf') {
            showToast(`Processing PDF for Resume ${target}...`, 'info');
            extractedText = await extractTextFromPDF(file);
        } else {
            extractedText = await file.text();
        }
        
        // Set text to appropriate textarea
        if (target === 'A') {
            elements.comparisonInputA.value = extractedText;
        } else {
            elements.comparisonInputB.value = extractedText;
        }
        
        showToast(`Resume ${target} loaded from ${fileExtension === '.pdf' ? 'PDF' : 'text'} file`, 'success');
        
    } catch (error) {
        showToast(`Error loading file for Resume ${target}: ${error.message}`, 'error');
    }
    
    event.target.value = '';
}

// Download sample PDF
function downloadSamplePDF() {
    const pdfContent = `SAMPLE RESUME - FRONTEND DEVELOPER

JOHN DOE
Frontend Developer | React Specialist
📍 Cairo, Egypt | 📞 (+20) 123-456-7890 | 📧 john.doe@email.com
🔗 linkedin.com/in/johndoe | 🐙 github.com/johndoe

──────────────────────────────
PROFESSIONAL SUMMARY
──────────────────────────────
Senior Frontend Developer with 5+ years of experience building responsive web applications
using React.js and modern JavaScript. Passionate about creating optimal user experiences
and writing clean, maintainable code. Proven track record of delivering high-performance
solutions for enterprise clients.

──────────────────────────────
TECHNICAL SKILLS
──────────────────────────────
• Programming: JavaScript (ES6+), TypeScript, HTML5, CSS3
• Frameworks: React.js, Next.js, Redux, Vue.js, Node.js
• Styling: CSS Modules, Sass, Styled Components, Tailwind CSS, Bootstrap
• Tools: Git, Webpack, Vite, Docker, Jest, Cypress, ESLint
• Concepts: Responsive Design, PWA, REST APIs, GraphQL, CI/CD, Agile/Scrum

──────────────────────────────
PROFESSIONAL EXPERIENCE
──────────────────────────────
SENIOR FRONTEND DEVELOPER
Tech Solutions Inc. | Cairo, Egypt | Jan 2020 – Present
• Led migration from legacy Angular.js to React.js, improving performance by 45%
• Developed reusable component library used across 15+ company projects
• Implemented advanced state management using Redux Toolkit
• Reduced bundle size by 35% through code splitting and lazy loading
• Mentored 4 junior developers and conducted weekly code reviews

FRONTEND DEVELOPER
Digital Agency | Alexandria, Egypt | Mar 2017 – Dec 2019
• Built responsive websites for 20+ clients using React and Vue.js
• Collaborated with UX/UI designers to implement pixel-perfect designs
• Integrated third-party APIs including Stripe and Google Maps
• Improved Lighthouse scores from 65 to 95+ through performance optimization

──────────────────────────────
EDUCATION
──────────────────────────────
BACHELOR OF COMPUTER SCIENCE
Cairo University | Cairo, Egypt | Sep 2013 – Jun 2017
• GPA: 3.8/4.0 • Dean's List (4 semesters)
• Relevant Coursework: Data Structures, Algorithms, Web Development, UI/UX

──────────────────────────────
PROJECTS
──────────────────────────────
E-COMMERCE PLATFORM (React, Node.js, MongoDB)
• Built full-featured e-commerce platform with cart and payment integration
• Implemented JWT authentication and role-based access control
• Optimized performance achieving 95+ Lighthouse score

TASK MANAGEMENT APP (Vue.js, Firebase)
• Developed real-time collaborative task management application
• Implemented drag-and-drop functionality and real-time updates
• Deployed to production with 1000+ active users

──────────────────────────────
CERTIFICATIONS
──────────────────────────────
• Meta Frontend Developer Professional Certificate (2023)
• AWS Certified Developer – Associate (2022)
• React – The Complete Guide (Udemy, 2021)

──────────────────────────────
LANGUAGES
──────────────────────────────
• Arabic (Native)
• English (Fluent)
• French (Intermediate)

This is a sample PDF resume for testing the AI Resume Analyzer.`;

    // Create a fake PDF download
    const blob = new Blob([pdfContent], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample-resume-frontend.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
    showToast('Sample PDF downloaded. You can upload it to test PDF support.', 'success');
}

// ========== DRAG AND DROP ==========
function setupDragAndDrop() {
    const textarea = elements.resumeInput;
    const container = textarea.parentElement;
    
    container.addEventListener('dragover', (e) => {
        e.preventDefault();
        container.style.backgroundColor = 'rgba(67, 97, 238, 0.05)';
    });
    
    container.addEventListener('dragleave', (e) => {
        e.preventDefault();
        container.style.backgroundColor = '';
    });
    
    container.addEventListener('drop', async (e) => {
        e.preventDefault();
        container.style.backgroundColor = '';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            
            // Create a fake event object
            const fakeEvent = {
                target: {
                    files: [file]
                }
            };
            
            await handleFileUpload(fakeEvent);
        }
    });
}

// ========== CORE FUNCTIONS ==========

// Text preprocessing
function preprocessText(text) {
    if (!text || typeof text !== 'string') return '';
    
    const lines = text.split('\n').map(line => line.trim());
    
    const normalized = text.toLowerCase()
        .replace(/[^\w\s\.\-\•\*]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    
    return {
        original: text,
        normalized,
        lines
    };
}

// Section detection
function detectSections(text) {
    const lines = text.split('\n');
    const sections = {
        summary: { text: '', detected: false },
        skills: { text: '', detected: false },
        experience: { text: '', detected: false },
        education: { text: '', detected: false },
        projects: { text: '', detected: false }
    };
    
    let currentSection = null;
    let sectionContent = [];
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        let isHeader = false;
        for (const [sectionName, pattern] of Object.entries(SECTION_PATTERNS)) {
            if (pattern.test(line)) {
                isHeader = true;
                
                if (currentSection && sectionContent.length > 0) {
                    sections[currentSection].text = sectionContent.join('\n');
                    sections[currentSection].detected = true;
                }
                
                currentSection = sectionName;
                sectionContent = [];
                break;
            }
        }
        
        if (!isHeader && currentSection) {
            sectionContent.push(line);
        }
    }
    
    if (currentSection && sectionContent.length > 0) {
        sections[currentSection].text = sectionContent.join('\n');
        sections[currentSection].detected = true;
    }
    
    return sections;
}

// Update section preview
function updateSectionPreview(sections) {
    elements.sectionPreview.innerHTML = '';
    
    Object.entries(sections).forEach(([sectionName, section]) => {
        if (section.detected) {
            const tag = document.createElement('span');
            tag.className = 'section-tag';
            tag.textContent = sectionName.toUpperCase();
            elements.sectionPreview.appendChild(tag);
        }
    });
}

// Keyword matching
function computeKeywordScore(resumeText, role) {
    const normalizedText = resumeText.toLowerCase();
    const keywords = ROLE_KEYWORDS[role] || [];
    
    if (keywords.length === 0) return { score: 0, matched: [], missing: [] };
    
    const matched = keywords.filter(keyword => 
        normalizedText.includes(keyword.toLowerCase())
    );
    
    const missing = keywords.filter(keyword => 
        !normalizedText.includes(keyword.toLowerCase())
    );
    
    const score = Math.round((matched.length / keywords.length) * 100);
    
    return {
        score: Math.min(score, 100),
        matched,
        missing
    };
}

// ATS Score computation
function computeATSScore(resumeText) {
    const lines = resumeText.split('\n');
    const words = resumeText.split(/\s+/).filter(w => w.length > 0);
    let score = 100;
    const checks = [];
    
    const wordCount = words.length;
    if (wordCount < 100) {
        score -= 20;
        checks.push({ check: 'Minimum word count (100+)', passed: false, details: `Only ${wordCount} words` });
    } else if (wordCount > 1000) {
        score -= 15;
        checks.push({ check: 'Maximum word count (1000)', passed: false, details: `${wordCount} words - too long` });
    } else {
        checks.push({ check: 'Word count optimal', passed: true, details: `${wordCount} words` });
    }
    
    const hasContact = /@.*\.|linkedin\.com|phone|mobile|contact|email/i.test(resumeText);
    if (!hasContact) {
        score -= 15;
        checks.push({ check: 'Contact information', passed: false, details: 'Email or phone not found' });
    } else {
        checks.push({ check: 'Contact information', passed: true, details: 'Present' });
    }
    
    const bulletCount = (resumeText.match(/[•\-\*]\s/g) || []).length;
    if (bulletCount < 3) {
        score -= 10;
        checks.push({ check: 'Bulleted lists', passed: false, details: `Only ${bulletCount} bullet points` });
    } else {
        checks.push({ check: 'Bulleted lists', passed: true, details: `${bulletCount} bullet points` });
    }
    
    const hasEmoji = /[🤔😊🚀⭐❤️🔥🎯💡✨🎉📈📊👨💻👩💻]/u.test(resumeText);
    if (hasEmoji) {
        score -= 10;
        checks.push({ check: 'No emojis', passed: false, details: 'Emojis detected' });
    } else {
        checks.push({ check: 'No emojis', passed: true, details: 'Clean text' });
    }
    
    const hasDates = /\b(20\d{2}|19\d{2})\b/.test(resumeText);
    if (!hasDates) {
        score -= 5;
        checks.push({ check: 'Date formats', passed: false, details: 'No dates found' });
    } else {
        checks.push({ check: 'Date formats', passed: true, details: 'Dates present' });
    }
    
    return {
        score: Math.max(0, Math.min(score, 100)),
        checks,
        details: {
            wordCount,
            hasContact,
            bulletCount,
            hasEmoji,
            hasDates
        }
    };
}

// Structure Score computation
function computeStructureScore(sections) {
    let score = 0;
    const detectedSections = [];
    const missingSections = [];
    
    Object.entries(sections).forEach(([sectionName, section]) => {
        if (section.detected) {
            score += 20;
            detectedSections.push(sectionName);
        } else {
            missingSections.push(sectionName);
        }
    });
    
    if (detectedSections.length >= 3) {
        const orderScore = checkSectionOrder(detectedSections);
        score += orderScore;
    }
    
    return {
        score: Math.min(score, 100),
        detected: detectedSections,
        missing: missingSections,
        details: `Found ${detectedSections.length} out of 5 sections`
    };
}

function checkSectionOrder(sections) {
    const idealOrder = ['summary', 'skills', 'experience', 'education', 'projects'];
    let orderScore = 0;
    
    for (let i = 0; i < sections.length; i++) {
        const currentSection = sections[i];
        const idealIndex = idealOrder.indexOf(currentSection);
        
        if (idealIndex >= 0 && Math.abs(i - idealIndex) <= 2) {
            orderScore += 2;
        }
    }
    
    return Math.min(orderScore, 10);
}

// Readability Score computation
function computeReadabilityScore(text) {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = text.split(/\s+/).filter(w => w.length > 0);
    
    if (sentences.length === 0 || words.length === 0) {
        return { score: 0, details: { avgSentenceLength: 0, avgSyllables: 0, gradeLevel: 'N/A' } };
    }
    
    const avgSentenceLength = words.length / sentences.length;
    
    let syllableCount = 0;
    words.forEach(word => {
        const vowels = word.match(/[aeiouy]{1,2}/gi);
        if (vowels) syllableCount += vowels.length;
    });
    const avgSyllables = syllableCount / words.length;
    
    let fleschScore = 206.835 - (1.015 * avgSentenceLength) - (84.6 * avgSyllables);
    fleschScore = Math.max(0, Math.min(100, fleschScore));
    
    let score = Math.round(fleschScore);
    
    let gradeLevel = 'College';
    if (score >= 70) gradeLevel = 'Easy (7th grade)';
    else if (score >= 60) gradeLevel = 'Standard (8th-9th grade)';
    else if (score >= 50) gradeLevel = 'Fairly difficult (10th-12th grade)';
    else if (score >= 30) gradeLevel = 'Difficult (College)';
    else gradeLevel = 'Very difficult (Graduate)';
    
    return {
        score,
        details: {
            avgSentenceLength: avgSentenceLength.toFixed(1),
            avgSyllables: avgSyllables.toFixed(2),
            gradeLevel
        }
    };
}

// Action Verbs Score computation
function computeActionVerbScore(text) {
    const words = text.toLowerCase().split(/\s+/);
    const totalWords = words.length;
    
    const foundVerbs = ACTION_VERBS.filter(verb => 
        words.some(word => word === verb.toLowerCase())
    );
    
    const verbCount = foundVerbs.length;
    const verbRate = totalWords > 0 ? (verbCount / totalWords) * 100 : 0;
    
    let score = 0;
    if (verbRate > 2) score = 100;
    else if (verbRate > 1.5) score = 80;
    else if (verbRate > 1) score = 60;
    else if (verbRate > 0.5) score = 40;
    else if (verbCount > 0) score = 20;
    
    return {
        score,
        verbCount,
        verbRate: verbRate.toFixed(2),
        foundVerbs,
        details: `${verbCount} action verbs found (${verbRate}% of words)`
    };
}

// Composite Final Score
function composeFinalScore(subscores, weights) {
    const weightedScore = (
        (subscores.ats * weights.ats / 100) +
        (subscores.keyword * weights.keyword / 100) +
        (subscores.structure * weights.structure / 100) +
        (subscores.readability * weights.readability / 100) +
        (subscores.verbs * weights.verbs / 100)
    );
    
    return Math.round(weightedScore);
}

// Generate recommendations
function generateRecommendations(analysis) {
    const recommendations = [];
    const subscores = analysis.scores;
    
    if (subscores.ats < 80) {
        recommendations.push("Add more bullet points for better ATS parsing");
        recommendations.push("Include contact information at the top");
        recommendations.push("Remove any emojis or special characters");
    }
    
    if (subscores.keyword < 70) {
        recommendations.push("Add missing keywords from your target role");
        recommendations.push("Tailor your skills section to match job requirements");
    }
    
    if (subscores.structure < 80) {
        recommendations.push("Ensure you have clear section headers (SUMMARY, SKILLS, etc.)");
        recommendations.push("Add missing sections like Projects or Education");
    }
    
    if (subscores.readability < 70) {
        recommendations.push("Use shorter sentences for better readability");
        recommendations.push("Break long paragraphs into bullet points");
    }
    
    if (subscores.verbs < 60) {
        recommendations.push("Start bullet points with action verbs (developed, led, implemented)");
        recommendations.push("Use more power verbs to demonstrate impact");
    }
    
    // PDF-specific recommendations
    if (analysis.isPDF) {
        recommendations.push("Ensure PDF text is selectable for ATS systems");
        recommendations.push("Avoid using images for text in PDF resumes");
    }
    
    return recommendations.slice(0, 5);
}

// ========== UI UPDATE FUNCTIONS ==========
function updateUI() {
    updateTheme();
    updateWeightDisplays();
    updateHistoryList();
    updateStorageInfo();
}

function updateTheme() {
    document.body.className = `${appState.settings.theme}-theme`;
    const icon = elements.themeToggle.querySelector('i');
    icon.className = appState.settings.theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

function updateWeightDisplays() {
    const weights = appState.settings.weights;
    elements.atsWeightValue.textContent = `${weights.ats}%`;
    elements.keywordWeightValue.textContent = `${weights.keyword}%`;
    elements.structureWeightValue.textContent = `${weights.structure}%`;
    elements.readabilityWeightValue.textContent = `${weights.readability}%`;
    elements.verbsWeightValue.textContent = `${weights.verbs}%`;
    
    const total = weights.ats + weights.keyword + weights.structure + weights.readability + weights.verbs;
    elements.totalWeight.textContent = `${total}%`;
}

function updateCharCount() {
    const count = elements.resumeInput.value.length;
    elements.charCount.textContent = `${count} characters`;
}

function clearResumeInput() {
    elements.resumeInput.value = '';
    elements.fileName.textContent = '';
    updateCharCount();
    hideResults();
    showToast('Resume input cleared', 'info');
}

function togglePreview() {
    const text = elements.resumeInput.value;
    if (!text.trim()) {
        showToast('Please enter resume text first', 'warning');
        return;
    }
    
    const sections = detectSections(text);
    updateSectionPreview(sections);
    
    elements.previewPanel.classList.toggle('hidden');
    elements.previewToggle.innerHTML = elements.previewPanel.classList.contains('hidden') 
        ? '<i class="fas fa-eye"></i> Preview' 
        : '<i class="fas fa-eye-slash"></i> Hide Preview';
}

function loadSampleResume() {
    const sampleResume = `JOHN DOE
Frontend Developer | React Specialist
📍 Cairo, Egypt | 📞 (+20) 123-456-7890 | 📧 john.doe@email.com
🔗 linkedin.com/in/johndoe | 🐙 github.com/johndoe

SUMMARY
Senior Frontend Developer with 5+ years of experience building responsive web applications using React.js and modern JavaScript. Passionate about creating optimal user experiences and writing clean, maintainable code.

SKILLS
• JavaScript (ES6+), TypeScript, HTML5, CSS3
• React.js, Next.js, Redux, Vue.js, Node.js
• CSS Modules, Sass, Styled Components, Tailwind CSS
• Git, Webpack, Vite, Docker, Jest, Cypress
• REST APIs, GraphQL, Responsive Design, PWA
• Agile/Scrum, CI/CD, Testing, Performance Optimization

EXPERIENCE
Senior Frontend Developer | Tech Solutions Inc. | Jan 2020 – Present
• Led migration from legacy Angular.js to React.js, improving performance by 45%
• Developed reusable component library used across 15+ company projects
• Implemented advanced state management using Redux Toolkit
• Reduced bundle size by 35% through code splitting and lazy loading
• Mentored 4 junior developers and conducted weekly code reviews

Frontend Developer | Digital Agency | Mar 2017 – Dec 2019
• Built responsive websites for 20+ clients using React and Vue.js
• Collaborated with UX/UI designers to implement pixel-perfect designs
• Integrated third-party APIs including Stripe and Google Maps
• Improved Lighthouse scores from 65 to 95+ through performance optimization

EDUCATION
Bachelor of Computer Science | Cairo University | Sep 2013 – Jun 2017
• GPA: 3.8/4.0 • Dean's List (4 semesters)
• Relevant Coursework: Data Structures, Algorithms, Web Development, UI/UX Design

PROJECTS
E-commerce Platform | React, Node.js, MongoDB
• Built full-featured e-commerce platform with cart and payment integration
• Implemented JWT authentication and role-based access control
• Optimized performance achieving 95+ Lighthouse score

Task Management App | Vue.js, Firebase
• Developed real-time collaborative task management application
• Implemented drag-and-drop functionality and real-time updates
• Deployed to production with 1000+ active users

CERTIFICATIONS
• Meta Frontend Developer Professional Certificate (2023)
• AWS Certified Developer – Associate (2022)
• React – The Complete Guide (Udemy, 2021)

LANGUAGES
• Arabic (Native)
• English (Fluent)
• French (Intermediate)`;

    elements.resumeInput.value = sampleResume;
    updateCharCount();
    showToast('Sample resume loaded', 'success');
}

// ========== ANALYSIS FUNCTIONS ==========
async function analyzeResume() {
    const resumeText = elements.resumeInput.value.trim();
    if (!resumeText) {
        showToast('Please enter resume text', 'warning');
        return;
    }
    
    const role = elements.roleSelect.value;
    if (role === 'custom') {
        const customRole = elements.customRoleInput.value.trim();
        if (!customRole) {
            showToast('Please enter a custom role', 'warning');
            return;
        }
    }
    
    elements.progressRing.classList.remove('hidden');
    elements.analyzeBtn.disabled = true;
    
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += 20;
        updateProgressRing(progress);
        if (progress >= 100) {
            clearInterval(progressInterval);
            performAnalysis(resumeText, role);
        }
    }, 200);
}

function updateProgressRing(percent) {
    const circle = document.querySelector('.progress-ring-circle');
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percent / 100) * circumference;
    
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = offset;
    
    document.querySelector('.progress-text').textContent = `${percent}%`;
}

function performAnalysis(resumeText, role) {
    const processed = preprocessText(resumeText);
    const sections = detectSections(processed.original);
    
    const keywordResult = computeKeywordScore(processed.normalized, role);
    const atsResult = computeATSScore(processed.original);
    const structureResult = computeStructureScore(sections);
    const readabilityResult = computeReadabilityScore(processed.original);
    const verbsResult = computeActionVerbScore(processed.normalized);
    
    const weights = appState.settings.weights;
    const finalScore = composeFinalScore({
        ats: atsResult.score,
        keyword: keywordResult.score,
        structure: structureResult.score,
        readability: readabilityResult.score,
        verbs: verbsResult.score
    }, weights);
    
    const recommendations = generateRecommendations({
        scores: {
            ats: atsResult.score,
            keyword: keywordResult.score,
            structure: structureResult.score,
            readability: readabilityResult.score,
            verbs: verbsResult.score
        }
    });
    
    const strengths = [];
    const weaknesses = [];
    
    if (keywordResult.score >= 80) strengths.push("Strong keyword match for target role");
    else weaknesses.push("Weak keyword match - add more relevant skills");
    
    if (atsResult.score >= 80) strengths.push("Good ATS compatibility");
    else weaknesses.push("Improve ATS compatibility");
    
    if (structureResult.score >= 80) strengths.push("Well-structured resume");
    else weaknesses.push("Improve resume structure");
    
    if (readabilityResult.score >= 70) strengths.push("Good readability");
    else weaknesses.push("Improve readability with shorter sentences");
    
    if (verbsResult.score >= 70) strengths.push("Strong use of action verbs");
    else weaknesses.push("Use more action verbs");
    
    const analysis = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        role,
        resumeText: resumeText,
        parsedSections: sections,
        scores: {
            final: finalScore,
            ats: atsResult.score,
            keyword: keywordResult.score,
            structure: structureResult.score,
            readability: readabilityResult.score,
            verbs: verbsResult.score
        },
        details: {
            keyword: keywordResult,
            ats: atsResult,
            structure: structureResult,
            readability: readabilityResult,
            verbs: verbsResult
        },
        strengths,
        weaknesses,
        recommendations,
        missingKeywords: keywordResult.missing
    };
    
    appState.currentAnalysis = analysis;
    
    displayResults(analysis);
    
    elements.progressRing.classList.add('hidden');
    elements.analyzeBtn.disabled = false;
    elements.resultsSection.classList.remove('hidden');
    
    if (appState.settings.autoSave) {
        saveCurrentAnalysis();
    }
    
    showToast('Analysis complete!', 'success');
}

function displayResults(analysis) {
    elements.finalScore.textContent = analysis.scores.final;
    elements.atsScore.textContent = analysis.scores.ats;
    elements.keywordScore.textContent = analysis.scores.keyword;
    elements.structureScore.textContent = analysis.scores.structure;
    elements.readabilityScore.textContent = analysis.scores.readability;
    elements.verbsScore.textContent = analysis.scores.verbs;
    
    updateScoreRing(analysis.scores.final);
    updateProgressBars(analysis.scores);
    
    let summary = "Your resume ";
    if (analysis.scores.final >= 80) summary += "is excellent!";
    else if (analysis.scores.final >= 60) summary += "is good but has room for improvement.";
    else summary += "needs significant improvements.";
    elements.scoreSummary.textContent = summary;
    
    elements.strengthsList.innerHTML = '';
    analysis.strengths.forEach(strength => {
        const li = document.createElement('li');
        li.textContent = strength;
        elements.strengthsList.appendChild(li);
    });
    
    elements.weaknessesList.innerHTML = '';
    analysis.weaknesses.forEach(weakness => {
        const li = document.createElement('li');
        li.textContent = weakness;
        elements.weaknessesList.appendChild(li);
    });
    
    elements.missingKeywords.innerHTML = '';
    if (analysis.missingKeywords && analysis.missingKeywords.length > 0) {
        analysis.missingKeywords.forEach(keyword => {
            const tag = document.createElement('span');
            tag.className = 'keyword-tag';
            tag.textContent = keyword;
            tag.title = 'Click to add to resume';
            tag.addEventListener('click', () => addKeywordToResume(keyword));
            elements.missingKeywords.appendChild(tag);
        });
    } else {
        elements.missingKeywords.innerHTML = '<p class="text-success">No missing keywords found!</p>';
    }
    
    elements.sectionDetection.innerHTML = '';
    Object.entries(analysis.parsedSections).forEach(([sectionName, section]) => {
        const div = document.createElement('div');
        div.className = `section-status ${section.detected ? 'present' : 'absent'}`;
        div.innerHTML = `
            <span>${sectionName.toUpperCase()}</span>
            <span>${section.detected ? '✓ Present' : '✗ Missing'}</span>
        `;
        elements.sectionDetection.appendChild(div);
    });
    
    elements.recommendationsList.innerHTML = '';
    analysis.recommendations.forEach(rec => {
        const li = document.createElement('li');
        li.textContent = rec;
        elements.recommendationsList.appendChild(li);
    });
    
    updateExplanations(analysis);
}

function updateScoreRing(score) {
    const circle = document.querySelector('.score-ring-fill');
    const radius = 65;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = offset;
}

function updateProgressBars(scores) {
    const progressBars = document.querySelectorAll('.progress-fill');
    progressBars.forEach(bar => {
        const scoreType = bar.parentElement.parentElement.querySelector('.subscore-header span:first-child').textContent;
        let score;
        
        switch(scoreType) {
            case 'ATS Compatibility': score = scores.ats; break;
            case 'Keyword Match': score = scores.keyword; break;
            case 'Structure': score = scores.structure; break;
            case 'Readability': score = scores.readability; break;
            case 'Action Verbs': score = scores.verbs; break;
            default: score = 0;
        }
        
        bar.style.width = `${score}%`;
        bar.dataset.score = score;
        bar.parentElement.parentElement.querySelector('.subscore-value').textContent = `${score}/100`;
    });
}

function updateExplanations(analysis) {
    const atsChecks = analysis.details.ats.checks.map(check => 
        `${check.passed ? '✓' : '✗'} ${check.check}: ${check.details}`
    ).join('<br>');
    document.getElementById('atsExplanation').innerHTML = `
        <p><strong>ATS Compatibility Score: ${analysis.scores.ats}/100</strong></p>
        <p>Checks performed:</p>
        <small>${atsChecks}</small>
    `;
    
    const matchedCount = analysis.details.keyword.matched.length;
    const totalCount = matchedCount + analysis.details.keyword.missing.length;
    document.getElementById('keywordExplanation').innerHTML = `
        <p><strong>Keyword Match Score: ${analysis.scores.keyword}/100</strong></p>
        <p>Matched ${matchedCount} out of ${totalCount} keywords for ${analysis.role} role.</p>
        <p>Missing: ${analysis.details.keyword.missing.join(', ')}</p>
    `;
    
    const presentSections = analysis.details.structure.detected.map(s => s.toUpperCase()).join(', ');
    const missingSections = analysis.details.structure.missing.map(s => s.toUpperCase()).join(', ');
    document.getElementById('structureExplanation').innerHTML = `
        <p><strong>Structure Score: ${analysis.scores.structure}/100</strong></p>
        <p>Present sections: ${presentSections || 'None'}</p>
        <p>Missing sections: ${missingSections || 'None'}</p>
        <p>${analysis.details.structure.details}</p>
    `;
    
    const readabilityDetails = analysis.details.readability.details;
    document.getElementById('readabilityExplanation').innerHTML = `
        <p><strong>Readability Score: ${analysis.scores.readability}/100</strong></p>
        <p>Average sentence length: ${readabilityDetails.avgSentenceLength} words</p>
        <p>Approximate reading level: ${readabilityDetails.gradeLevel}</p>
    `;
    
    const verbsDetails = analysis.details.verbs;
    document.getElementById('verbsExplanation').innerHTML = `
        <p><strong>Action Verbs Score: ${analysis.scores.verbs}/100</strong></p>
        <p>Found ${verbsDetails.verbCount} action verbs (${verbsDetails.verbRate}% of words)</p>
        <p>Action verbs used: ${verbsDetails.foundVerbs.join(', ') || 'None found'}</p>
    `;
}

function toggleExplanation(scoreType) {
    const explanation = document.getElementById(`${scoreType}Explanation`);
    explanation.classList.toggle('hidden');
}

function addKeywordToResume(keyword) {
    const textarea = elements.resumeInput;
    const currentText = textarea.value;
    
    const lines = currentText.split('\n');
    let skillsLineIndex = -1;
    
    for (let i = 0; i < lines.length; i++) {
        if (/skills/i.test(lines[i])) {
            skillsLineIndex = i;
            break;
        }
    }
    
    if (skillsLineIndex !== -1 && skillsLineIndex + 1 < lines.length) {
        lines[skillsLineIndex + 1] = lines[skillsLineIndex + 1].trim();
        if (!lines[skillsLineIndex + 1].endsWith(',')) {
            lines[skillsLineIndex + 1] += ',';
        }
        lines[skillsLineIndex + 1] += ` ${keyword}`;
        
        textarea.value = lines.join('\n');
        showToast(`Added "${keyword}" to skills section`, 'success');
    } else {
        textarea.value = currentText + `\nSKILLS\n${keyword}`;
        showToast(`Created skills section with "${keyword}"`, 'success');
    }
    
    updateCharCount();
}

function hideResults() {
    elements.resultsSection.classList.add('hidden');
}

// ========== DATA MANAGEMENT ==========
function saveCurrentAnalysis() {
    if (!appState.currentAnalysis) {
        showToast('No analysis to save', 'warning');
        return;
    }
    
    const existingIndex = appState.history.findIndex(
        item => item.id === appState.currentAnalysis.id
    );
    
    if (existingIndex !== -1) {
        appState.history[existingIndex] = appState.currentAnalysis;
    } else {
        appState.history.unshift(appState.currentAnalysis);
    }
    
    saveAppState();
    updateHistoryList();
    showToast('Analysis saved to history', 'success');
}

function exportCurrentAnalysis() {
    if (!appState.currentAnalysis) {
        showToast('No analysis to export', 'warning');
        return;
    }
    
    const dataStr = JSON.stringify(appState.currentAnalysis, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `resume-analysis-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast('Analysis exported as JSON', 'success');
}

function copyAdviceToClipboard() {
    if (!appState.currentAnalysis) {
        showToast('No analysis to copy', 'warning');
        return;
    }
    
    const advice = [
        `Resume Score: ${appState.currentAnalysis.scores.final}/100`,
        '',
        'Strengths:',
        ...appState.currentAnalysis.strengths.map(s => `• ${s}`),
        '',
        'Areas for Improvement:',
        ...appState.currentAnalysis.weaknesses.map(w => `• ${w}`),
        '',
        'Recommendations:',
        ...appState.currentAnalysis.recommendations.map(r => `• ${r}`)
    ].join('\n');
    
    navigator.clipboard.writeText(advice).then(() => {
        showToast('Advice copied to clipboard', 'success');
    }).catch(() => {
        showToast('Failed to copy to clipboard', 'error');
    });
}

// ========== HISTORY MANAGEMENT ==========
function updateHistoryList() {
    const historyList = elements.historyList;
    
    if (appState.history.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-history fa-3x"></i>
                <h3>No Analysis History</h3>
                <p>Analyze resumes to see them appear here.</p>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = '';
    
    appState.history.slice(0, 20).forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-item-header">
                <div>
                    <h4>${item.role.toUpperCase()} Analysis</h4>
                    <small>${new Date(item.timestamp).toLocaleDateString()} • ${item.resumeText.length} chars</small>
                </div>
                <div class="history-item-score">${item.scores.final}</div>
            </div>
            <div class="history-item-details hidden">
                <p>ATS: ${item.scores.ats} | Keywords: ${item.scores.keyword} | Structure: ${item.scores.structure}</p>
                <p>Readability: ${item.scores.readability} | Action Verbs: ${item.scores.verbs}</p>
                <div class="history-actions">
                    <button class="btn-small load-history" data-id="${item.id}">Load</button>
                    <button class="btn-small export-history" data-id="${item.id}">Export</button>
                    <button class="btn-small btn-danger delete-history" data-id="${item.id}">Delete</button>
                </div>
            </div>
        `;
        
        historyItem.querySelector('.history-item-header').addEventListener('click', () => {
            historyItem.querySelector('.history-item-details').classList.toggle('hidden');
        });
        
        historyItem.querySelector('.load-history').addEventListener('click', (e) => {
            e.stopPropagation();
            loadFromHistory(item.id);
        });
        
        historyItem.querySelector('.export-history').addEventListener('click', (e) => {
            e.stopPropagation();
            exportHistoryItem(item.id);
        });
        
        historyItem.querySelector('.delete-history').addEventListener('click', (e) => {
            e.stopPropagation();
            deleteHistoryItem(item.id);
        });
        
        historyList.appendChild(historyItem);
    });
}

function loadFromHistory(id) {
    const item = appState.history.find(item => item.id === id);
    if (!item) {
        showToast('Analysis not found', 'error');
        return;
    }
    
    elements.resumeInput.value = item.resumeText;
    updateCharCount();
    
    elements.roleSelect.value = item.role;
    handleRoleChange();
    
    switchView('analyzer');
    
    setTimeout(() => analyzeResume(), 500);
    
    showToast('Analysis loaded from history', 'success');
}

function exportHistoryItem(id) {
    const item = appState.history.find(item => item.id === id);
    if (!item) {
        showToast('Analysis not found', 'error');
        return;
    }
    
    const dataStr = JSON.stringify(item, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `resume-analysis-${item.id}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast('Analysis exported', 'success');
}

function deleteHistoryItem(id) {
    if (!confirm('Delete this analysis from history?')) return;
    
    appState.history = appState.history.filter(item => item.id !== id);
    saveAppState();
    updateHistoryList();
    showToast('Analysis deleted', 'success');
}

function clearHistory() {
    if (!appState.history.length) {
        showToast('History is already empty', 'warning');
        return;
    }
    
    if (confirm('Clear all analysis history? This cannot be undone.')) {
        appState.history = [];
        saveAppState();
        updateHistoryList();
        showToast('History cleared', 'success');
    }
}

function refreshHistory() {
    updateHistoryList();
    showToast('History refreshed', 'success');
}

// ========== COMPARISON FUNCTIONS ==========
function swapComparisonResumes() {
    const temp = elements.comparisonInputA.value;
    elements.comparisonInputA.value = elements.comparisonInputB.value;
    elements.comparisonInputB.value = temp;
    showToast('Resumes swapped', 'info');
}

function clearComparison() {
    elements.comparisonInputA.value = '';
    elements.comparisonInputB.value = '';
    elements.comparisonResults.classList.add('hidden');
    elements.deltaSummary.innerHTML = `
        <h4>Comparison Summary</h4>
        <p>Load two resumes to compare</p>
    `;
    elements.scoresA.innerHTML = '';
    elements.scoresB.innerHTML = '';
    showToast('Comparison cleared', 'info');
}

function compareResumes() {
    const resumeA = elements.comparisonInputA.value.trim();
    const resumeB = elements.comparisonInputB.value.trim();
    
    if (!resumeA || !resumeB) {
        showToast('Please enter both resumes to compare', 'warning');
        return;
    }
    
    const role = elements.roleSelect.value;
    const processedA = preprocessText(resumeA);
    const processedB = preprocessText(resumeB);
    
    const analysisA = {
        keyword: computeKeywordScore(processedA.normalized, role),
        ats: computeATSScore(resumeA),
        structure: computeStructureScore(detectSections(resumeA)),
        readability: computeReadabilityScore(resumeA),
        verbs: computeActionVerbScore(processedA.normalized)
    };
    
    const analysisB = {
        keyword: computeKeywordScore(processedB.normalized, role),
        ats: computeATSScore(resumeB),
        structure: computeStructureScore(detectSections(resumeB)),
        readability: computeReadabilityScore(resumeB),
        verbs: computeActionVerbScore(processedB.normalized)
    };
    
    const weights = appState.settings.weights;
    const scoreA = composeFinalScore({
        ats: analysisA.ats.score,
        keyword: analysisA.keyword.score,
        structure: analysisA.structure.score,
        readability: analysisA.readability.score,
        verbs: analysisA.verbs.score
    }, weights);
    
    const scoreB = composeFinalScore({
        ats: analysisB.ats.score,
        keyword: analysisB.keyword.score,
        structure: analysisB.structure.score,
        readability: analysisB.readability.score,
        verbs: analysisB.verbs.score
    }, weights);
    
    elements.scoresA.innerHTML = `
        <h4>Resume A Score: ${scoreA}/100</h4>
        <p>ATS: ${analysisA.ats.score} | Keywords: ${analysisA.keyword.score}</p>
        <p>Structure: ${analysisA.structure.score} | Readability: ${analysisA.readability.score}</p>
        <p>Action Verbs: ${analysisA.verbs.score}</p>
    `;
    
    elements.scoresB.innerHTML = `
        <h4>Resume B Score: ${scoreB}/100</h4>
        <p>ATS: ${analysisB.ats.score} | Keywords: ${analysisB.keyword.score}</p>
        <p>Structure: ${analysisB.structure.score} | Readability: ${analysisB.readability.score}</p>
        <p>Action Verbs: ${analysisB.verbs.score}</p>
    `;
    
    const delta = scoreA - scoreB;
    const deltaColor = delta > 0 ? 'text-success' : delta < 0 ? 'text-danger' : '';
    const deltaText = delta > 0 ? 'Resume A is better' : delta < 0 ? 'Resume B is better' : 'Scores are equal';
    
    elements.deltaSummary.innerHTML = `
        <h4>Comparison Summary</h4>
        <p><strong>Score Difference: <span class="${deltaColor}">${delta > 0 ? '+' : ''}${delta} points</span></strong></p>
        <p>${deltaText}</p>
        <p>Resume A: ${scoreA}/100 | Resume B: ${scoreB}/100</p>
    `;
    
    let comparisonHTML = '<div class="comparison-details-grid">';
    
    const missingInA = analysisB.keyword.matched.filter(k => !analysisA.keyword.matched.includes(k));
    const missingInB = analysisA.keyword.matched.filter(k => !analysisB.keyword.matched.includes(k));
    
    comparisonHTML += `
        <div class="comparison-category">
            <h4>Keyword Comparison</h4>
            <p><strong>Resume A:</strong> ${analysisA.keyword.matched.length} keywords matched</p>
            <p><strong>Resume B:</strong> ${analysisB.keyword.matched.length} keywords matched</p>
            ${missingInA.length ? `<p><span class="text-danger">Missing in A:</span> ${missingInA.slice(0, 5).join(', ')}${missingInA.length > 5 ? '...' : ''}</p>` : ''}
            ${missingInB.length ? `<p><span class="text-danger">Missing in B:</span> ${missingInB.slice(0, 5).join(', ')}${missingInB.length > 5 ? '...' : ''}</p>` : ''}
        </div>
    `;
    
    comparisonHTML += `
        <div class="comparison-category">
            <h4>Section Comparison</h4>
            <p><strong>Resume A:</strong> ${analysisA.structure.detected.length} sections detected</p>
            <p><strong>Resume B:</strong> ${analysisB.structure.detected.length} sections detected</p>
            <p><strong>Difference:</strong> ${Math.abs(analysisA.structure.detected.length - analysisB.structure.detected.length)} sections</p>
        </div>
    `;
    
    comparisonHTML += `
        <div class="comparison-category">
            <h4>Action Verbs</h4>
            <p><strong>Resume A:</strong> ${analysisA.verbs.verbCount} verbs (${analysisA.verbs.verbRate}%)</p>
            <p><strong>Resume B:</strong> ${analysisB.verbs.verbCount} verbs (${analysisB.verbs.verbRate}%)</p>
            <p><strong>Difference:</strong> ${Math.abs(analysisA.verbs.verbCount - analysisB.verbs.verbCount)} verbs</p>
        </div>
    `;
    
    comparisonHTML += `
        <div class="comparison-category">
            <h4>Readability</h4>
            <p><strong>Resume A:</strong> ${analysisA.readability.details.gradeLevel}</p>
            <p><strong>Resume B:</strong> ${analysisB.readability.details.gradeLevel}</p>
            <p><strong>Score Difference:</strong> ${Math.abs(analysisA.readability.score - analysisB.readability.score)} points</p>
        </div>
    `;
    
    comparisonHTML += '</div>';
    elements.comparisonDetails.innerHTML = comparisonHTML;
    
    elements.comparisonResults.classList.remove('hidden');
    showToast('Comparison complete!', 'success');
}

function loadFromHistoryForComparison() {
    if (appState.history.length === 0) {
        showToast('No history available', 'warning');
        return;
    }
    
    const recent = appState.history.slice(0, 2);
    if (recent[0]) {
        elements.comparisonInputA.value = recent[0].resumeText;
    }
    if (recent[1]) {
        elements.comparisonInputB.value = recent[1].resumeText;
    }
    
    showToast('Loaded from history', 'success');
}

// ========== SETTINGS FUNCTIONS ==========
function updateWeights() {
    const weights = {
        ats: parseInt(elements.atsWeight.value),
        keyword: parseInt(elements.keywordWeight.value),
        structure: parseInt(elements.structureWeight.value),
        readability: parseInt(elements.readabilityWeight.value),
        verbs: parseInt(elements.verbsWeight.value)
    };
    
    appState.settings.weights = weights;
    updateWeightDisplays();
    saveAppState();
}

function updateSettings() {
    appState.settings.defaultRole = elements.defaultRole.value;
    appState.settings.theme = elements.defaultTheme.value;
    appState.settings.autoSave = elements.autoSave.checked;
    appState.settings.autoParsePDF = elements.autoParsePDF.checked;
    
    saveAppState();
    updateTheme();
    showToast('Settings saved', 'success');
}

function updateStorageInfo() {
    const count = appState.history.length;
    elements.storedCount.textContent = count;
    
    const dataStr = JSON.stringify(appState);
    const sizeKB = (new Blob([dataStr]).size / 1024).toFixed(2);
    elements.storageUsed.textContent = `${sizeKB} KB`;
}

function exportAllData() {
    const dataStr = JSON.stringify(appState, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `resume-analyzer-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast('All data exported', 'success');
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        try {
            const text = await file.text();
            const importedState = JSON.parse(text);
            
            if (!importedState.history || !importedState.settings) {
                throw new Error('Invalid data format');
            }
            
            if (confirm('Import data? This will replace your current data.')) {
                appState = importedState;
                saveAppState();
                updateUI();
                showToast('Data imported successfully', 'success');
            }
        } catch (error) {
            showToast('Error importing data: ' + error.message, 'error');
        }
    };
    
    input.click();
}

function resetAppData() {
    if (confirm('Reset all app data? This will delete all history and reset settings. This cannot be undone.')) {
        appState = {
            currentView: "analyzer",
            currentAnalysis: null,
            history: [],
            settings: {
                weights: { ...APP_CONFIG.defaultWeights },
                theme: "dark",
                defaultRole: "frontend",
                autoSave: true,
                autoParsePDF: true
            },
            comparisonData: {
                resumeA: null,
                resumeB: null
            }
        };
        
        saveAppState();
        updateUI();
        clearResumeInput();
        clearComparison();
        showToast('App data reset successfully', 'success');
    }
}

// ========== VIEW MANAGEMENT ==========
function switchView(viewName) {
    elements.navItems.forEach(item => {
        item.classList.toggle('active', item.dataset.view === viewName);
    });
    
    Object.values(elements.views).forEach(view => {
        view.classList.remove('active-view');
        view.classList.add('hidden');
    });
    
    elements.views[viewName].classList.remove('hidden');
    elements.views[viewName].classList.add('active-view');
    
    appState.currentView = viewName;
}

function handleRoleChange() {
    const isCustom = elements.roleSelect.value === 'custom';
    elements.customRoleInput.style.display = isCustom ? 'block' : 'none';
    if (isCustom) elements.customRoleInput.focus();
}

// ========== THEME MANAGEMENT ==========
function toggleTheme() {
    appState.settings.theme = appState.settings.theme === 'dark' ? 'light' : 'dark';
    saveAppState();
    updateTheme();
    showToast(`${appState.settings.theme} theme activated`, 'success');
}

// ========== HELP MODAL ==========
function showHelp() {
    elements.helpModal.classList.remove('hidden');
}

function hideHelp() {
    elements.helpModal.classList.add('hidden');
}

// ========== TOAST NOTIFICATIONS ==========
function showToast(message, type = 'info') {
    const toast = elements.toast;
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// ========== KEYBOARD SHORTCUTS ==========
function handleKeyboardShortcuts(e) {
    if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        elements.roleSelect.focus();
    }
    
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        if (appState.currentAnalysis) {
            saveCurrentAnalysis();
        }
    }
    
    if (e.ctrlKey && e.key === 'h') {
        e.preventDefault();
        if (elements.helpModal.classList.contains('hidden')) {
            showHelp();
        } else {
            hideHelp();
        }
    }
    
    if (e.ctrlKey && e.key === 'p') {
        e.preventDefault();
        window.print();
    }
}

// ========== LOCAL STORAGE ==========
function saveAppState() {
    try {
        localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(appState));
    } catch (error) {
        console.error('Error saving app state:', error);
        showToast('Error saving data to storage', 'error');
    }
}

function loadAppState() {
    try {
        const saved = localStorage.getItem(APP_CONFIG.storageKey);
        if (saved) {
            const parsed = JSON.parse(saved);
            appState = {
                ...appState,
                ...parsed,
                settings: {
                    ...appState.settings,
                    ...(parsed.settings || {})
                }
            };
        }
    } catch (error) {
        console.error('Error loading app state:', error);
    }
}

// ========== INITIALIZE APP ==========
document.addEventListener('DOMContentLoaded', () => {
    elements.atsWeight.value = appState.settings.weights.ats;
    elements.keywordWeight.value = appState.settings.weights.keyword;
    elements.structureWeight.value = appState.settings.weights.structure;
    elements.readabilityWeight.value = appState.settings.weights.readability;
    elements.verbsWeight.value = appState.settings.weights.verbs;
    elements.defaultRole.value = appState.settings.defaultRole;
    elements.defaultTheme.value = appState.settings.theme;
    elements.autoSave.checked = appState.settings.autoSave;
    elements.autoParsePDF.checked = appState.settings.autoParsePDF;
    
    init();
});