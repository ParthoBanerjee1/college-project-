const API_URL = 'http://localhost:5000/api';

// ==================== Google Sign-In Handler ====================
async function handleGoogleCredentialResponse(response) {
    const credential = response.credential;
    
    try {
        const res = await fetch(`${API_URL}/google-login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                credential: credential,
                autoSignUp: false
            })
        });

        const data = await res.json();

        if (data.success) {
            // Store user data
            localStorage.setItem('loggedInUser', data.user.student_id);
            localStorage.setItem(`user_${data.user.student_id}`, JSON.stringify(data.user));
            localStorage.setItem('userData', JSON.stringify(data.user));
            localStorage.setItem('loginMethod', 'google');

            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else if (data.studentNotFound) {
            alert('Email not found. Please sign up first or use your Student ID.');
        } else {
            alert(data.message || 'Google login failed');
        }
    } catch (error) {
        console.error('Google login error:', error);
        alert('Google authentication error. Please try again.');
    }
}

// Handle Google Sign-Up button
function handleGoogleSignUp() {
    // Trigger Google Sign-In with auto-signup enabled
    if (window.google && window.google.accounts) {
        window.google.accounts.id.signIn();
        // After sign-in, we'll call handleGoogleCredentialResponse with autoSignUp: true
    }
}

// ==================== Original Auth Code ====================
if (window.location.hash === '#signup' && document.querySelector(".container")) {
    document.querySelector(".container").classList.add("sign-up-mode");
}

const sign_up_btn = document.querySelector("#sign-up-btn");
const sign_in_btn = document.querySelector("#sign-in-btn");
const container = document.querySelector(".container");

if (sign_up_btn && sign_in_btn && container) {
    sign_up_btn.addEventListener("click", () => {
        container.classList.add("sign-up-mode");
    });

    sign_in_btn.addEventListener("click", () => {
        container.classList.remove("sign-up-mode");
    });
}

// Redirect handlers
const loginForm = document.querySelector('.sign-in-form');
const signupForm = document.querySelector('.sign-up-form');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const studentId = loginForm.querySelector('input[placeholder="Student ID"]').value;
        const password = loginForm.querySelector('input[type="password"]').value;

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    student_id: studentId,
                    password: password
                })
            });

            const data = await response.json();

            if (data.success) {
                // Store user data in localStorage
                localStorage.setItem('loggedInUser', studentId);
                localStorage.setItem(`user_${studentId}`, JSON.stringify(data.user));
                localStorage.setItem('userData', JSON.stringify(data.user));

                const btn = loginForm.querySelector('.btn');
                btn.value = 'Signing In...';
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                alert(data.message || 'Login failed');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Connection error. Please check if the server is running on port 5000.');
        }
    });
}

if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nameInput = signupForm.querySelector('input[placeholder="Full Name"]');
        const studentIdInput = signupForm.querySelector('input[placeholder="Student ID"]');
        const semesterSelect = signupForm.querySelector('select[name="semester"]');
        const branchSelect = signupForm.querySelector('select[name="branch"]');
        const sectionSelect = signupForm.querySelector('select[name="section"]');
        const emailInput = signupForm.querySelector('input[type="email"]');
        const genderSelect = signupForm.querySelector('select[name="gender"]');
        const passwordInput = signupForm.querySelector('input[type="password"]');
        const confirmPasswordInput = signupForm.querySelectorAll('input[type="password"]')[1];

        const name = nameInput.value;
        const studentId = studentIdInput.value;
        const semester = parseInt(semesterSelect.value, 10) || 4;
        const branch = branchSelect.value;
        const section = sectionSelect.value;
        const email = emailInput.value;
        const gender = genderSelect.value;
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        if (password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    student_id: studentId,
                    name: name,
                    email: email,
                    password: password,
                    gender: gender,
                    semester: semester,
                    branch: branch,
                    section: section
                })
            });

            const data = await response.json();

            if (data.success) {
                localStorage.setItem('loggedInUser', studentId);
                localStorage.setItem(`user_${studentId}`, JSON.stringify(data.user));
                localStorage.setItem('userData', JSON.stringify(data.user));

                const btn = signupForm.querySelector('.btn');
                btn.value = 'Creating...';
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                alert(data.message || 'Signup failed');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Connection error. Please check if the server is running on port 5000.');
        }
    });
}

// ==================== Google Sign-In Initialization ====================
document.addEventListener('DOMContentLoaded', () => {
    const googleSignupBtn = document.getElementById('google-signup-btn');
    if (googleSignupBtn) {
        googleSignupBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (window.google && window.google.accounts) {
                window.google.accounts.id.signIn();
            }
        });
    }

    if (window.google && window.google.accounts) {
        window.google.accounts.id.initialize({
            client_id: 'YOUR_GOOGLE_CLIENT_ID',
            callback: handleGoogleCredentialResponse
        });
        
        const signInContainer = document.getElementById('g_id_signin');
        if (signInContainer) {
            window.google.accounts.id.renderButton(
                signInContainer,
                {
                    theme: 'outline',
                    size: 'large',
                    width: '280',
                    text: 'signin_with'
                }
            );
        }
    }
});
