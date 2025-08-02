// Global variables
let currentTemplate = '';
let resumeData = {};
const GEMINI_API_KEY = 'AIzaSyCNPP32Se8GlK2aurFJiFUyxAcwjfRl_9U';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

// Mobile navigation toggle
function toggleMobileNav() {
    const nav = document.getElementById('mobile-nav');
    const toggle = document.querySelector('.mobile-nav-toggle');
    
    if (nav) {
        nav.classList.toggle('active');
        
        // Change icon
        const icon = toggle.querySelector('i');
        if (nav.classList.contains('active')) {
            icon.className = 'fas fa-times';
        } else {
            icon.className = 'fas fa-bars';
        }
    }
}

// Close mobile nav when clicking outside
document.addEventListener('click', function(event) {
    const nav = document.getElementById('mobile-nav');
    const toggle = document.querySelector('.mobile-nav-toggle');
    
    if (nav && nav.classList.contains('active') && 
        !nav.contains(event.target) && 
        !toggle.contains(event.target)) {
        nav.classList.remove('active');
        const icon = toggle.querySelector('i');
        icon.className = 'fas fa-bars';
    }
});

// Close mobile nav when clicking on a link
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            const nav = document.getElementById('mobile-nav');
            const toggle = document.querySelector('.mobile-nav-toggle');
            
            if (nav && nav.classList.contains('active')) {
                nav.classList.remove('active');
                const icon = toggle.querySelector('i');
                icon.className = 'fas fa-bars';
            }
        });
    });
});

// Template selection function
function selectTemplate(templateName, isFree) {
    currentTemplate = templateName;
    
    if (isFree) {
        // Redirect to form page for free templates
        window.location.href = `form.html?template=${templateName}`;
    } else {
        // Redirect to buy template page for paid templates
        window.location.href = `buy-template.html?template=${templateName}`;
    }
}

// Load resume data from localStorage
function loadResumeData() {
    const saved = localStorage.getItem('resumeData');
    if (saved) {
        resumeData = JSON.parse(saved);
    }
}

// Save resume data to localStorage
function saveResumeData() {
    localStorage.setItem('resumeData', JSON.stringify(resumeData));
}

// Enhanced AI-powered content suggestions using Gemini AI
async function getAISuggestions(field, currentValue, context = '') {
    try {
        const prompt = generateAIPrompt(field, currentValue, context);
        
        const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            const suggestions = data.candidates[0].content.parts[0].text;
            return parseAISuggestions(suggestions, field);
        } else {
            throw new Error('Invalid API response format');
        }
    } catch (error) {
        console.error('AI API Error:', error);
        // Fallback to static suggestions
        return getStaticSuggestions(field);
    }
}

// Generate AI prompt based on field type
function generateAIPrompt(field, currentValue, context) {
    const basePrompts = {
        skills: `Generate 10 professional skills for a resume. Consider the job title: "${context || 'Professional'}" and current skills: "${currentValue}". Return only the skills as a comma-separated list.`,
        experience: `Generate 5 professional experience bullet points for a resume. Consider the job title: "${context || 'Professional'}" and current experience: "${currentValue}". Return only the bullet points, each on a new line starting with "-".`,
        education: `Generate 3 educational background suggestions for a resume. Consider the job title: "${context || 'Professional'}" and current education: "${currentValue}". Return only the education items, each on a new line starting with "-".`,
        summary: `Generate a professional summary for a resume. Consider the job title: "${context || 'Professional'}" and current summary: "${currentValue}". Return only the summary text (2-3 sentences).`,
        achievements: `Generate 5 professional achievements for a resume. Consider the job title: "${context || 'Professional'}" and current achievements: "${currentValue}". Return only the achievements, each on a new line starting with "-".`
    };
    
    return basePrompts[field] || basePrompts.skills;
}

// Parse AI suggestions from response
function parseAISuggestions(suggestions, field) {
    if (field === 'skills') {
        return suggestions.split(',').map(skill => skill.trim()).filter(skill => skill.length > 0);
    } else if (field === 'summary') {
        return [suggestions.trim()];
    } else {
        return suggestions.split('\n')
            .map(item => item.replace(/^[-•*]\s*/, '').trim())
            .filter(item => item.length > 0);
    }
}

// Static fallback suggestions
function getStaticSuggestions(field) {
    const suggestions = {
        skills: [
            'JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'AWS', 'Docker', 'Git',
            'Project Management', 'Leadership', 'Communication', 'Problem Solving',
            'Data Analysis', 'Machine Learning', 'UI/UX Design', 'Agile Methodology'
        ],
        experience: [
            'Led cross-functional team of 10+ developers',
            'Increased system performance by 40%',
            'Managed $2M+ budget for technology projects',
            'Implemented new processes that reduced costs by 25%',
            'Mentored junior developers and conducted code reviews',
            'Collaborated with stakeholders to define project requirements'
        ],
        education: [
            'Bachelor of Science in Computer Science',
            'Master of Business Administration',
            'Certified Scrum Master (CSM)',
            'AWS Certified Solutions Architect',
            'Google Cloud Professional Developer'
        ],
        summary: [
            'Experienced professional with a proven track record of delivering high-quality solutions and driving organizational success through innovative approaches and strong leadership skills.'
        ],
        achievements: [
            'Increased team productivity by 30% through process optimization',
            'Successfully delivered 15+ projects on time and within budget',
            'Reduced system downtime by 60% through proactive monitoring',
            'Mentored 20+ junior team members to senior positions',
            'Achieved 95% client satisfaction rate across all projects'
        ]
    };
    
    return suggestions[field] || suggestions.skills;
}

// AI suggestion button handler
async function handleAISuggestion(field, currentValue = '', context = '') {
    const button = event.target;
    const originalText = button.textContent;
    
    // Show loading state
    button.innerHTML = '<span class="loading"></span> Generating...';
    button.disabled = true;
    
    try {
        const suggestions = await getAISuggestions(field, currentValue, context);
        
        if (suggestions && suggestions.length > 0) {
            // Create suggestion chips
            const suggestionContainer = document.createElement('div');
            suggestionContainer.className = 'ai-suggestion-chips';
            suggestionContainer.style.cssText = `
                display: flex;
                flex-wrap: wrap;
                gap: 0.5rem;
                margin-top: 0.5rem;
                padding: 0.5rem;
                background: #f8f9fa;
                border-radius: 8px;
                border: 1px solid #e9ecef;
            `;
            
            suggestions.forEach(suggestion => {
                const chip = document.createElement('button');
                chip.textContent = suggestion;
                chip.className = 'suggestion-chip';
                chip.style.cssText = `
                    padding: 0.3rem 0.8rem;
                    background: #667eea;
                    color: white;
                    border: none;
                    border-radius: 15px;
                    font-size: 0.8rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                `;
                
                chip.addEventListener('click', () => {
                    const targetField = button.closest('.form-group').querySelector('.form-control');
                    if (targetField) {
                        if (field === 'skills') {
                            // Add to existing skills
                            const currentSkills = targetField.value;
                            const newSkills = currentSkills ? `${currentSkills}, ${suggestion}` : suggestion;
                            targetField.value = newSkills;
                        } else if (field === 'summary') {
                            // Replace summary
                            targetField.value = suggestion;
                        } else {
                            // Add to existing content
                            const currentContent = targetField.value;
                            const newContent = currentContent ? `${currentContent}\n• ${suggestion}` : `• ${suggestion}`;
                            targetField.value = newContent;
                        }
                        
                        // Trigger change event
                        targetField.dispatchEvent(new Event('input'));
                    }
                    
                    // Remove the suggestion container
                    suggestionContainer.remove();
                });
                
                chip.addEventListener('mouseenter', () => {
                    chip.style.background = '#5a6fd8';
                    chip.style.transform = 'scale(1.05)';
                });
                
                chip.addEventListener('mouseleave', () => {
                    chip.style.background = '#667eea';
                    chip.style.transform = 'scale(1)';
                });
                
                suggestionContainer.appendChild(chip);
            });
            
            // Insert after the form group
            const formGroup = button.closest('.form-group');
            formGroup.appendChild(suggestionContainer);
            
            // Auto-remove after 30 seconds
            setTimeout(() => {
                if (suggestionContainer.parentNode) {
                    suggestionContainer.remove();
                }
            }, 30000);
        }
    } catch (error) {
        console.error('Error getting AI suggestions:', error);
        showMessage('Failed to generate AI suggestions. Please try again.', 'error');
    } finally {
        // Restore button state
        button.textContent = originalText;
        button.disabled = false;
    }
}

// Generate resume preview
function generateResumePreview() {
    const previewContainer = document.getElementById('resume-preview');
    if (!previewContainer) return;
    
    const template = getTemplateHTML(currentTemplate);
    previewContainer.innerHTML = template;
    
    // Apply the data to the template
    applyDataToTemplate();
}

// Get template HTML based on template name
function getTemplateHTML(templateName) {
    const templates = {
        'modern-minimal': `
            <div class="resume modern-minimal">
                <div class="header">
                    <h1 id="name">Your Name</h1>
                    <p id="title">Professional Title</p>
                    <div class="contact-info">
                        <span id="email">email@example.com</span> | 
                        <span id="phone">+1 234 567 8900</span> | 
                        <span id="location">City, State</span>
                    </div>
                </div>
                <div class="summary">
                    <h2>Professional Summary</h2>
                    <p id="summary">Professional summary goes here...</p>
                </div>
                <div class="skills">
                    <h2>Skills</h2>
                    <div id="skills-list" class="skills-grid"></div>
                </div>
                <div class="experience">
                    <h2>Work Experience</h2>
                    <div id="experience-list"></div>
                </div>
                <div class="education">
                    <h2>Education</h2>
                    <div id="education-list"></div>
                </div>
            </div>
        `,
        'classic-elegant': `
            <div class="resume classic-elegant">
                <div class="header">
                    <h1 id="name">Your Name</h1>
                    <p id="title">Professional Title</p>
                    <div class="contact-info">
                        <span id="email">email@example.com</span> | 
                        <span id="phone">+1 234 567 8900</span> | 
                        <span id="location">City, State</span>
                    </div>
                </div>
                <div class="summary">
                    <h2>Professional Summary</h2>
                    <p id="summary">Professional summary goes here...</p>
                </div>
                <div class="experience">
                    <h2>Professional Experience</h2>
                    <div id="experience-list"></div>
                </div>
                <div class="skills">
                    <h2>Technical Skills</h2>
                    <div id="skills-list" class="skills-grid"></div>
                </div>
                <div class="education">
                    <h2>Education</h2>
                    <div id="education-list"></div>
                </div>
            </div>
        `,
        'creative-bold': `
            <div class="resume creative-bold">
                <div class="header">
                    <h1 id="name">Your Name</h1>
                    <p id="title">Professional Title</p>
                    <div class="contact-info">
                        <span id="email">email@example.com</span> | 
                        <span id="phone">+1 234 567 8900</span> | 
                        <span id="location">City, State</span>
                    </div>
                </div>
                <div class="summary">
                    <h2>About Me</h2>
                    <p id="summary">Professional summary goes here...</p>
                </div>
                <div class="skills">
                    <h2>Skills & Expertise</h2>
                    <div id="skills-list" class="skills-grid"></div>
                </div>
                <div class="experience">
                    <h2>Experience</h2>
                    <div id="experience-list"></div>
                </div>
                <div class="education">
                    <h2>Education</h2>
                    <div id="education-list"></div>
                </div>
            </div>
        `,
        'executive-premium': `
            <div class="resume executive-premium">
                <div class="header">
                    <h1 id="name">Your Name</h1>
                    <p id="title">Executive Title</p>
                    <div class="contact-info">
                        <span id="email">email@example.com</span> | 
                        <span id="phone">+1 234 567 8900</span> | 
                        <span id="location">City, State</span>
                    </div>
                </div>
                <div class="summary">
                    <h2>Executive Summary</h2>
                    <p id="summary">Professional summary goes here...</p>
                </div>
                <div class="experience">
                    <h2>Executive Experience</h2>
                    <div id="experience-list"></div>
                </div>
                <div class="skills">
                    <h2>Core Competencies</h2>
                    <div id="skills-list" class="skills-grid"></div>
                </div>
                <div class="education">
                    <h2>Education & Certifications</h2>
                    <div id="education-list"></div>
                </div>
            </div>
        `,
        'tech-innovator': `
            <div class="resume tech-innovator">
                <div class="header">
                    <h1 id="name">Your Name</h1>
                    <p id="title">Technology Professional</p>
                    <div class="contact-info">
                        <span id="email">email@example.com</span> | 
                        <span id="phone">+1 234 567 8900</span> | 
                        <span id="location">City, State</span>
                    </div>
                </div>
                <div class="summary">
                    <h2>Technical Summary</h2>
                    <p id="summary">Professional summary goes here...</p>
                </div>
                <div class="skills">
                    <h2>Technical Skills</h2>
                    <div id="skills-list" class="skills-grid"></div>
                </div>
                <div class="experience">
                    <h2>Technical Experience</h2>
                    <div id="experience-list"></div>
                </div>
                <div class="education">
                    <h2>Education & Certifications</h2>
                    <div id="education-list"></div>
                </div>
            </div>
        `,
        'designer-portfolio': `
            <div class="resume designer-portfolio">
                <div class="header">
                    <h1 id="name">Your Name</h1>
                    <p id="title">Creative Professional</p>
                    <div class="contact-info">
                        <span id="email">email@example.com</span> | 
                        <span id="phone">+1 234 567 8900</span> | 
                        <span id="location">City, State</span>
                    </div>
                </div>
                <div class="summary">
                    <h2>Creative Vision</h2>
                    <p id="summary">Professional summary goes here...</p>
                </div>
                <div class="skills">
                    <h2>Creative Skills</h2>
                    <div id="skills-list" class="skills-grid"></div>
                </div>
                <div class="experience">
                    <h2>Creative Experience</h2>
                    <div id="experience-list"></div>
                </div>
                <div class="education">
                    <h2>Education & Training</h2>
                    <div id="education-list"></div>
                </div>
            </div>
        `
    };
    
    return templates[templateName] || templates['modern-minimal'];
}

// Apply data to template
function applyDataToTemplate() {
    // Personal Information
    if (resumeData.name) document.getElementById('name').textContent = resumeData.name;
    if (resumeData.title) document.getElementById('title').textContent = resumeData.title;
    if (resumeData.email) document.getElementById('email').textContent = resumeData.email;
    if (resumeData.phone) document.getElementById('phone').textContent = resumeData.phone;
    if (resumeData.location) document.getElementById('location').textContent = resumeData.location;
    if (resumeData.summary) document.getElementById('summary').textContent = resumeData.summary;
    
    // Skills
    if (resumeData.skills) {
        const skillsList = document.getElementById('skills-list');
        skillsList.innerHTML = resumeData.skills.map(skill => 
            `<span class="skill-tag">${skill}</span>`
        ).join('');
    }
    
    // Experience
    if (resumeData.experience) {
        const experienceList = document.getElementById('experience-list');
        experienceList.innerHTML = resumeData.experience.map(exp => `
            <div class="experience-item">
                <h3>${exp.title}</h3>
                <p class="company">${exp.company} | ${exp.duration}</p>
                <p class="description">${exp.description}</p>
            </div>
        `).join('');
    }
    
    // Education
    if (resumeData.education) {
        const educationList = document.getElementById('education-list');
        educationList.innerHTML = resumeData.education.map(edu => `
            <div class="education-item">
                <h3>${edu.degree}</h3>
                <p class="institution">${edu.institution} | ${edu.year}</p>
                <p class="description">${edu.description}</p>
            </div>
        `).join('');
    }
}

// Download resume as PDF
async function downloadPDF() {
    const element = document.getElementById('resume-preview');
    const opt = {
        margin: 1,
        filename: `${resumeData.name || 'resume'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    
    try {
        await html2pdf().set(opt).from(element).save();
        showMessage('PDF downloaded successfully!', 'success');
    } catch (error) {
        showMessage('Error downloading PDF. Please try again.', 'error');
    }
}

// Download resume as image
async function downloadImage() {
    const element = document.getElementById('resume-preview');
    
    try {
        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            allowTaint: true
        });
        
        const link = document.createElement('a');
        link.download = `${resumeData.name || 'resume'}.png`;
        link.href = canvas.toDataURL();
        link.click();
        
        showMessage('Image downloaded successfully!', 'success');
    } catch (error) {
        showMessage('Error downloading image. Please try again.', 'error');
    }
}

// Show message
function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message`;
    messageDiv.textContent = message;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// Initialize Razorpay payment
function initializePayment(templateName) {
    const options = {
        key: "rzp_test_51H1234567890", // Demo test key
        amount: 4900, // Amount in paise (49 USD = 4900 paise)
        currency: "INR",
        name: "AI Resume Builder",
        description: `Premium Template: ${templateName}`,
        image: "https://example.com/logo.png",
        handler: function (response) {
            // Payment successful
            showMessage('Payment successful! Redirecting to form...', 'success');
            setTimeout(() => {
                window.location.href = `form.html?template=${templateName}&paid=true`;
            }, 2000);
        },
        prefill: {
            name: "",
            email: "",
            contact: ""
        },
        theme: {
            color: "#667eea"
        }
    };
    
    const rzp = new Razorpay(options);
    rzp.open();
}

// Form validation
function validateForm() {
    const requiredFields = ['name', 'email', 'title'];
    let isValid = true;
    
    requiredFields.forEach(field => {
        const element = document.getElementById(field);
        if (!element.value.trim()) {
            element.style.borderColor = '#e74c3c';
            isValid = false;
        } else {
            element.style.borderColor = '#e1e5e9';
        }
    });
    
    return isValid;
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    loadResumeData();
    
    // Check if we're on the form page
    if (window.location.pathname.includes('form.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        currentTemplate = urlParams.get('template') || 'modern-minimal';
        
        // Load saved data into form
        Object.keys(resumeData).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.value = resumeData[key] || '';
            }
        });
        
        // Generate preview if data exists
        if (Object.keys(resumeData).length > 0) {
            generateResumePreview();
        }
    }
    
    // Check if we're on the buy template page
    if (window.location.pathname.includes('buy-template.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        currentTemplate = urlParams.get('template') || 'executive-premium';
        
        // Update template preview
        const previewElement = document.querySelector('.template-preview');
        if (previewElement) {
            previewElement.className = `template-preview ${currentTemplate}-preview`;
        }
    }
});

// Export functions for use in HTML
window.selectTemplate = selectTemplate;
window.generateResumePreview = generateResumePreview;
window.downloadPDF = downloadPDF;
window.downloadImage = downloadImage;
window.initializePayment = initializePayment;
window.validateForm = validateForm; 