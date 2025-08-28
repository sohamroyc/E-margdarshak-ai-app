// Login page functionality
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('emailInput');
    const getStartedBtn = document.querySelector('.get-started-btn');
    const errorMessage = document.getElementById('errorMessage');
    const signInBtn = document.querySelector('.sign-in-btn');

    // Email validation function
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Phone number validation function
    function isValidPhone(phone) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    }

    // Clear error message
    function clearError() {
        errorMessage.textContent = '';
        errorMessage.style.display = 'none';
    }

    // Show error message
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        emailInput.classList.add('shake');
        setTimeout(() => {
            emailInput.classList.remove('shake');
        }, 500);
    }

    // Loading state
    function setLoadingState(isLoading) {
        if (isLoading) {
            getStartedBtn.classList.add('loading');
            getStartedBtn.disabled = true;
            getStartedBtn.innerHTML = '<span class="arrow">⟳</span> Processing...';
        } else {
            getStartedBtn.classList.remove('loading');
            getStartedBtn.disabled = false;
            getStartedBtn.innerHTML = 'Get Started <span class="arrow">></span>';
        }
    }

    // Handle form submission
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const email = emailInput.value.trim();
        
        // Clear previous errors
        clearError();
        
        // Validate input
        if (!email) {
            showError('Please enter your email address or phone number.');
            emailInput.focus();
            return;
        }
        
        // Check if it's an email or phone number
        const isEmail = email.includes('@');
        const isValid = isEmail ? isValidEmail(email) : isValidPhone(email);
        
        if (!isValid) {
            if (isEmail) {
                showError('Please enter a valid email address.');
            } else {
                showError('Please enter a valid phone number.');
            }
            emailInput.focus();
            return;
        }
        
        // Show loading state
        setLoadingState(true);
        
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Success - redirect to upload page
            window.location.href = 'upload.html';
            
        } catch (error) {
            showError('Something went wrong. Please try again.');
            setLoadingState(false);
        }
    });

    // Real-time validation
    emailInput.addEventListener('input', function() {
        clearError();
        
        const email = this.value.trim();
        if (email) {
            const isEmail = email.includes('@');
            const isValid = isEmail ? isValidEmail(email) : isValidPhone(email);
            
            if (isValid) {
                this.style.borderColor = '#50E3C2';
            } else {
                this.style.borderColor = '#ff6b6b';
            }
        } else {
            this.style.borderColor = '';
        }
    });

    // Handle sign in button click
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

    // Add some interactive effects
    emailInput.addEventListener('focus', function() {
        this.parentElement.style.transform = 'scale(1.02)';
    });

    emailInput.addEventListener('blur', function() {
        this.parentElement.style.transform = 'scale(1)';
    });

    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Enter key to submit form
        if (e.key === 'Enter' && document.activeElement === emailInput) {
            loginForm.dispatchEvent(new Event('submit'));
        }
        
        // Escape key to clear input
        if (e.key === 'Escape' && document.activeElement === emailInput) {
            emailInput.value = '';
            clearError();
            emailInput.blur();
        }
    });

    // Add some visual feedback for better UX
    const heroContent = document.querySelector('.hero-content');
    
    // Parallax effect on scroll
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        heroContent.style.transform = `translateY(${rate}px)`;
    });

    // Add floating animation to the hero content
    heroContent.style.animation = 'float 6s ease-in-out infinite';
    
    // Add the floating animation keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
        }
    `;
    document.head.appendChild(style);

    // Add success message when form is submitted successfully
    function showSuccessMessage() {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: #50E3C2;
                color: white;
                padding: 15px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                z-index: 1000;
                animation: slideIn 0.5s ease-out;
            ">
                <strong>Success!</strong> Redirecting to your dashboard...
            </div>
        `;
        document.body.appendChild(successDiv);
        
        // Remove the message after 3 seconds
        setTimeout(() => {
            if (successDiv.parentNode) {
                successDiv.parentNode.removeChild(successDiv);
            }
        }, 3000);
    }

    // Add slide-in animation
    const slideInStyle = document.createElement('style');
    slideInStyle.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(slideInStyle);

    // Initialize the page
    console.log('Margdarshak AI Login Page loaded successfully!');
    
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


});
