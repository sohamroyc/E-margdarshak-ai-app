// Upload page functionality
document.addEventListener('DOMContentLoaded', function() {
    const uploadForm = document.getElementById('uploadForm');
    const resumeUpload = document.getElementById('resumeUpload');
    const marksheetUpload = document.getElementById('marksheetUpload');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const resumeStatus = document.getElementById('resumeStatus');
    const marksheetStatus = document.getElementById('marksheetStatus');
    const progressSection = document.getElementById('progressSection');
    const progressFill = document.getElementById('progressFill');

    let resumeFile = null;
    let marksheetFile = null;

    // File validation function
    function validateFile(file, allowedTypes, maxSize = 5 * 1024 * 1024) {
        if (!file) return { valid: false, message: 'No file selected' };
        
        if (file.size > maxSize) {
            return { valid: false, message: 'File size exceeds 5MB limit' };
        }
        
        const fileExtension = file.name.split('.').pop().toLowerCase();
        if (!allowedTypes.includes(fileExtension)) {
            return { valid: false, message: `Invalid file type. Allowed: ${allowedTypes.join(', ')}` };
        }
        
        return { valid: true, message: 'File uploaded successfully' };
    }

    // Handle resume upload
    resumeUpload.addEventListener('change', function(e) {
        const file = e.target.files[0];
        const validation = validateFile(file, ['pdf', 'doc', 'docx']);
        
        if (validation.valid) {
            resumeFile = file;
            resumeStatus.textContent = `✅ ${file.name}`;
            resumeStatus.className = 'upload-status success';
        } else {
            resumeFile = null;
            resumeStatus.textContent = `❌ ${validation.message}`;
            resumeStatus.className = 'upload-status error';
        }
        
        updateAnalyzeButton();
    });

    // Handle marksheet upload
    marksheetUpload.addEventListener('change', function(e) {
        const file = e.target.files[0];
        const validation = validateFile(file, ['pdf', 'jpg', 'jpeg', 'png']);
        
        if (validation.valid) {
            marksheetFile = file;
            marksheetStatus.textContent = `✅ ${file.name}`;
            marksheetStatus.className = 'upload-status success';
        } else {
            marksheetFile = null;
            marksheetStatus.textContent = `❌ ${validation.message}`;
            marksheetStatus.className = 'upload-status error';
        }
        
        updateAnalyzeButton();
    });

    // Update analyze button state
    function updateAnalyzeButton() {
        if (resumeFile && marksheetFile) {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<span class="analyze-icon">🔍</span> Analyze & Generate Career Guidance';
        } else {
            analyzeBtn.disabled = true;
            analyzeBtn.innerHTML = '<span class="analyze-icon">🔍</span> Please upload both documents';
        }
    }

    // Handle form submission for analysis
    uploadForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!resumeFile || !marksheetFile) {
            showNotification('Please upload both resume and marksheet', 'error');
            return;
        }

        // Show progress section
        showProgressSection();
        
        // Start analysis process
        await performAnalysis();
    });

    // Show progress section
    function showProgressSection() {
        const uploadSection = document.querySelector('.upload-section');
        uploadSection.style.display = 'none';
        progressSection.style.display = 'block';
        
        // Start progress animation
        startProgressAnimation();
    }

    // Start progress animation
    function startProgressAnimation() {
        const steps = ['step1', 'step2', 'step3', 'step4'];
        let currentStep = 0;
        
        const progressInterval = setInterval(() => {
            if (currentStep < steps.length) {
                // Update progress bar
                const progress = ((currentStep + 1) / steps.length) * 100;
                progressFill.style.width = `${progress}%`;
                
                // Update step status
                if (currentStep > 0) {
                    document.getElementById(steps[currentStep - 1]).classList.remove('active');
                    document.getElementById(steps[currentStep - 1]).classList.add('completed');
                }
                
                document.getElementById(steps[currentStep]).classList.add('active');
                currentStep++;
            } else {
                clearInterval(progressInterval);
                // Analysis complete
                setTimeout(() => {
                    showAnalysisComplete();
                }, 1000);
            }
        }, 1500);
    }

    // Perform analysis
    async function performAnalysis() {
        try {
            // Simulate AI analysis steps
            await simulateAnalysisSteps();
            
            // Show completion
            showAnalysisComplete();
            
        } catch (error) {
            showNotification('Analysis failed. Please try again.', 'error');
            resetProgress();
        }
    }

    // Simulate analysis steps
    async function simulateAnalysisSteps() {
        const steps = [
            { name: 'Processing Resume', duration: 2000 },
            { name: 'Analyzing Marksheet', duration: 2000 },
            { name: 'AI Analysis', duration: 3000 },
            { name: 'Generating Results', duration: 1500 }
        ];

        for (let i = 0; i < steps.length; i++) {
            await new Promise(resolve => setTimeout(resolve, steps[i].duration));
        }
    }

    // Show analysis complete
    function showAnalysisComplete() {
        // Show success message
        showNotification('Analysis Complete! Redirecting to your dashboard...', 'success');
        
        // Redirect to dashboard with analysis results
        setTimeout(() => {
            window.location.href = 'index.html?analysis=complete';
        }, 2000);
    }

    // Reset progress
    function resetProgress() {
        progressSection.style.display = 'none';
        document.querySelector('.upload-section').style.display = 'block';
        
        // Reset all steps
        ['step1', 'step2', 'step3', 'step4'].forEach(stepId => {
            document.getElementById(stepId).classList.remove('active', 'completed');
        });
        
        progressFill.style.width = '0%';
    }

    // Show notification
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#50E3C2' : type === 'error' ? '#ff6b6b' : '#4A90E2'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1000;
            animation: slideIn 0.5s ease-out;
            max-width: 300px;
        `;
        notification.innerHTML = `<strong>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</strong> ${message}`;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    // Drag and drop functionality
    function setupDragAndDrop(uploadElement, statusElement, allowedTypes) {
        const label = uploadElement.parentElement.querySelector('.upload-label');
        
        label.addEventListener('dragover', function(e) {
            e.preventDefault();
            label.style.borderColor = '#50E3C2';
            label.style.background = 'rgba(80, 227, 194, 0.1)';
        });
        
        label.addEventListener('dragleave', function(e) {
            e.preventDefault();
            label.style.borderColor = 'rgba(255, 255, 255, 0.3)';
            label.style.background = 'rgba(255, 255, 255, 0.05)';
        });
        
        label.addEventListener('drop', function(e) {
            e.preventDefault();
            label.style.borderColor = 'rgba(255, 255, 255, 0.3)';
            label.style.background = 'rgba(255, 255, 255, 0.05)';
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                uploadElement.files = files;
                uploadElement.dispatchEvent(new Event('change'));
            }
        });
    }

    // Setup drag and drop for both upload areas
    setupDragAndDrop(resumeUpload, resumeStatus, ['pdf', 'doc', 'docx']);
    setupDragAndDrop(marksheetUpload, marksheetStatus, ['pdf', 'jpg', 'jpeg', 'png']);

    // Handle sign in button click
    const signInBtn = document.querySelector('.sign-in-btn');
    signInBtn.addEventListener('click', function() {
        // For now, just show an alert. In a real app, this would open a sign-in modal
        alert('Sign in functionality will be implemented here.');
    });

    // Handle language selector change
    const languageSelector = document.querySelector('.language-selector');
    languageSelector.addEventListener('change', function() {
        const selectedLanguage = this.value;
        console.log('Language changed to:', selectedLanguage);
        // In a real app, this would change the language of the entire page
    });

    // Add some visual feedback for better UX
    const uploadContent = document.querySelector('.upload-content');
    
    // Parallax effect on scroll
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        uploadContent.style.transform = `translateY(${rate}px)`;
    });

    // Add floating animation to the upload content
    uploadContent.style.animation = 'float 6s ease-in-out infinite';
    
    // Add the floating animation keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
        }
        
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    // Add a subtle background animation
    const backgroundOverlay = document.querySelector('.background-overlay');
    backgroundOverlay.style.animation = 'backgroundShift 20s ease-in-out infinite';
    
    const backgroundShiftStyle = document.createElement('style');
    backgroundShiftStyle.textContent = `
        @keyframes backgroundShift {
            0%, 100% { 
                background: 
                    linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)),
                    linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            }
            50% { 
                background: 
                    linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.7)),
                    linear-gradient(135deg, #764ba2 0%, #667eea 100%);
            }
        }
    `;
    document.head.appendChild(backgroundShiftStyle);

    // Initialize the page
    console.log('Margdarshak AI Upload Page loaded successfully!');
});
