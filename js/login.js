document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const errorMessage = document.getElementById('error-message');
    const togglePassword = document.getElementById('toggle-password');

    // Check if already logged in
    if (dataManager.isAuthenticated()) {
        window.location.href = 'index.html';
    }

    // Toggle password visibility
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            togglePassword.classList.toggle('bi-eye');
            togglePassword.classList.toggle('bi-eye-slash');
        });
    }

    // Handle form submission
    if (loginForm) {
        const verificationContainer = document.getElementById('verification-container');
        const captchaTrigger = document.getElementById('captcha-trigger');
        const submitBtn = document.getElementById('login-submit-btn');

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const email = emailInput.value;
            const password = passwordInput.value;

            const result = dataManager.login(email, password);

            if (result.success) {
                errorMessage.style.display = 'none';
                
                // Instead of redirecting immediately, show verification
                loginForm.style.display = 'none';
                verificationContainer.style.display = 'block';

                // Verification Logic
                if (captchaTrigger) {
                    captchaTrigger.addEventListener('click', () => {
                        if (captchaTrigger.classList.contains('verified')) return;

                        captchaTrigger.classList.add('loading');
                        
                        // Fake loading delay for effect
                        setTimeout(() => {
                            captchaTrigger.classList.remove('loading');
                            captchaTrigger.classList.add('verified');
                            
                            // Smooth redirect after verification
                            setTimeout(() => {
                                window.location.href = 'index.html';
                            }, 800);
                        }, 1200);
                    });
                }
            } else {
                errorMessage.textContent = result.message;
                errorMessage.style.display = 'block';

                // Shake effect for error
                const card = document.querySelector('.login-card');
                if (card) {
                    card.animate([
                        { transform: 'translateX(0)' },
                        { transform: 'translateX(-10px)' },
                        { transform: 'translateX(10px)' },
                        { transform: 'translateX(-10px)' },
                        { transform: 'translateX(10px)' },
                        { transform: 'translateX(0)' }
                    ], {
                        duration: 400,
                        easing: 'ease-in-out'
                    });
                }
            }
        });
    }

    // BRUTE FORCE CLEARING
    // We clear multiple times to beat aggressive browser auto-fill
    const clearFields = () => {
        if (emailInput) emailInput.value = '';
        if (passwordInput) passwordInput.value = '';
    };

    clearFields(); // Clear immediately
    setTimeout(clearFields, 100); // Clear after 100ms
    setTimeout(clearFields, 500); // Clear after 500ms
});
