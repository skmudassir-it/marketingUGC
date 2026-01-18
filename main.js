import {
    auth,
    db,
    googleProvider,
    appleProvider,
    microsoftProvider
} from "./firebase-config";
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
    RecaptchaVerifier,
    signInWithPhoneNumber,
    signOut,
    sendPasswordResetEmail
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, onSnapshot } from "firebase/firestore";

document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const previewArea = document.getElementById('preview-area');
    const generateBtn = document.getElementById('generate-btn');
    const resultsArea = document.getElementById('results-area');
    const adDesc = document.getElementById('ad-desc');

    let isLoggedIn = false;
    let currentUser = null;
    let confirmationResult = null;

    // Hero Parallax Effect
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        document.querySelectorAll('.thumbnail').forEach((thumb, index) => {
            const speed = 0.05 + (index * 0.02);
            // Maintain the rotation and add parallax
            const rotation = index % 2 === 0 ? '-' : '';
            const angle = 8 + index * 2;
            thumb.style.transform = `translateY(${scrolled * speed}px) rotate(${rotation}${angle}deg)`;
        });
    });

    // Handle Drag & Drop
    if (dropZone) {
        dropZone.addEventListener('click', () => fileInput.click());

        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('border-indigo-600', 'bg-indigo-50/20');
        });

        ['dragleave', 'drop'].forEach(event => {
            dropZone.addEventListener(event, () => dropZone.classList.remove('border-indigo-600', 'bg-indigo-50/20'));
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            const files = e.dataTransfer.files;
            if (files.length) handleFiles(files[0]);
        });
    }

    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length) handleFiles(e.target.files[0]);
        });
    }

    function handleFiles(file) {
        if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) return;

        const uploadPrompt = dropZone.querySelector('.upload-icon + p').parentElement;
        if (uploadPrompt) uploadPrompt.classList.add('hidden');

        previewArea.classList.remove('hidden');
        previewArea.innerHTML = '';
        previewArea.className = 'mt-4 flex justify-center';

        const reader = new FileReader();
        reader.onload = (e) => {
            if (file.type.startsWith('image/')) {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.className = 'max-w-full rounded-xl shadow-lg';
                previewArea.appendChild(img);
            } else {
                const video = document.createElement('video');
                video.src = e.target.result;
                video.controls = true;
                video.className = 'max-w-full rounded-xl shadow-lg';
                previewArea.appendChild(video);
            }
        };
        reader.readAsDataURL(file);
    }

    // Generate Simulation
    if (generateBtn) {
        generateBtn.addEventListener('click', () => {
            if (!adDesc.value.trim()) {
                alert('Please enter an ad description.');
                return;
            }

            const btnText = generateBtn.querySelector('.btn-text');
            const loader = generateBtn.querySelector('.loader');

            if (!isLoggedIn) {
                toggleModal(true);
                // Add a temporary subtle hint to the modal that login is required for generation
                const modalP = modal.querySelector('p');
                const originalText = modalP.textContent;
                modalP.textContent = 'Please sign in to generate your UGC video.';
                modalP.classList.add('text-amber-500', 'font-bold');

                setTimeout(() => {
                    modalP.textContent = originalText;
                    modalP.classList.remove('text-amber-500', 'font-bold');
                }, 3000);
                return;
            }

            generateBtn.disabled = true;
            btnText.textContent = 'Generating...';
            loader.classList.remove('hidden');

            // Simulate API delay
            setTimeout(() => {
                resultsArea.classList.remove('hidden');
                resultsArea.scrollIntoView({ behavior: 'smooth' });
                generateBtn.disabled = false;
                btnText.textContent = 'Generate UGC Video';
                loader.classList.add('hidden');
            }, 2500);
        });
    }

    // --- Login Modal Logic ---
    const modal = document.getElementById('login-modal');
    const trigger = document.getElementById('login-trigger');
    const closeBtn = document.getElementById('close-login');
    const loginForm = document.getElementById('login-form');

    trigger?.addEventListener('click', () => finalToggleModal(true));
    closeBtn?.addEventListener('click', () => finalToggleModal(false));
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) finalToggleModal(false);
    });

    const toggleModal = (show) => {
        if (show) {
            modal.classList.remove('hidden');
            setTimeout(() => {
                modal.classList.remove('opacity-0');
                modal.querySelector('div').classList.remove('scale-95');
            }, 10);
        } else {
            modal.classList.add('opacity-0');
            modal.querySelector('div').classList.add('scale-95');
            setTimeout(() => modal.classList.add('hidden'), 300);
        }
    };

    const loginViewLayout = document.getElementById('login-view');
    const signupViewLayout = document.getElementById('signup-view');
    const forgotViewLayout = document.getElementById('forgot-view');
    const phoneViewLayout = document.getElementById('phone-view');

    const showView = (view) => {
        loginViewLayout?.classList.add('hidden');
        signupViewLayout?.classList.add('hidden');
        forgotViewLayout?.classList.add('hidden');
        phoneViewLayout?.classList.add('hidden');
        view?.classList.remove('hidden');
    };

    document.getElementById('signup-trigger')?.addEventListener('click', () => showView(signupViewLayout));
    document.getElementById('forgot-password-trigger')?.addEventListener('click', () => showView(forgotViewLayout));
    document.getElementById('phone-login-trigger-btn')?.addEventListener('click', () => showView(phoneViewLayout));
    document.getElementById('back-to-login')?.addEventListener('click', () => showView(loginViewLayout));
    document.getElementById('back-to-login-2')?.addEventListener('click', () => showView(loginViewLayout));
    document.getElementById('back-to-login-3')?.addEventListener('click', () => showView(loginViewLayout));

    const finalToggleModal = (show) => {
        toggleModal(show);
        if (!show) setTimeout(() => showView(loginViewLayout), 300);
    };

    // Firebase Auth State Observer
    let statsUnsubscribe = null;

    onAuthStateChanged(auth, async (user) => {
        if (user) {
            currentUser = user;
            await syncUserProfile(user);
            handleLoginSuccess(user);

            // Listen to stats
            if (statsUnsubscribe) statsUnsubscribe();
            statsUnsubscribe = onSnapshot(doc(db, "users", user.uid), (doc) => {
                const data = doc.data();
                if (data && data.stats) {
                    updateStatsUI(data.stats);
                }
            });
        } else {
            if (statsUnsubscribe) statsUnsubscribe();
            handleLogout();
        }
    });

    function updateStatsUI(stats) {
        const usageText = document.querySelector('#dashboard-stats .grid div:first-child .text-4xl');
        const progressBar = document.querySelector('#dashboard-stats .grid div:first-child .mt-4 div');
        const totalVideos = document.querySelector('#dashboard-stats .grid div:nth-child(2) .text-4xl');
        const avgCTR = document.querySelector('#dashboard-stats .grid div:nth-child(3) .text-4xl');

        if (usageText) usageText.textContent = `${stats.usedToday} / ${stats.dailyLimit}`;
        if (progressBar) progressBar.style.width = `${(stats.usedToday / stats.dailyLimit) * 100}%`;
        if (totalVideos) totalVideos.textContent = stats.totalVideos;
        if (avgCTR) avgCTR.textContent = `${stats.avgCTR}%`;
    }

    async function syncUserProfile(user) {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
            await setDoc(userRef, {
                email: user.email,
                name: user.displayName || "User",
                stats: {
                    dailyLimit: 5,
                    usedToday: 0,
                    totalVideos: 0,
                    avgCTR: 0
                },
                subscription: "Free"
            });
        }
    }

    // Social Logic
    async function handleSocialLogin(provider) {
        try {
            await signInWithPopup(auth, provider);
            finalToggleModal(false);
        } catch (error) {
            console.error(error);
            alert("Login failed: " + error.message);
        }
    }

    document.getElementById('google-login')?.addEventListener('click', () => handleSocialLogin(googleProvider));
    document.getElementById('apple-login')?.addEventListener('click', () => handleSocialLogin(appleProvider));
    document.getElementById('microsoft-login')?.addEventListener('click', () => handleSocialLogin(microsoftProvider));

    // Phone Auth logic
    const phoneSubmit = document.getElementById('phone-submit');
    const phoneInput = document.getElementById('phone-number');
    const otpArea = document.getElementById('otp-area');
    const otpInput = document.getElementById('otp-code');

    window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible'
    });

    phoneSubmit?.addEventListener('click', async () => {
        if (!confirmationResult) {
            const number = phoneInput.value;
            try {
                confirmationResult = await signInWithPhoneNumber(auth, number, window.recaptchaVerifier);
                otpArea.classList.remove('hidden');
                phoneSubmit.querySelector('span').textContent = "Verify Code";
            } catch (error) {
                alert("Phone error: " + error.message);
            }
        } else {
            const code = otpInput.value;
            try {
                await confirmationResult.confirm(code);
                finalToggleModal(false);
            } catch (error) {
                alert("Invalid code");
            }
        }
    });

    loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const loader = loginForm.querySelector('.login-loader');

        submitBtn.disabled = true;
        loader.classList.remove('hidden');

        try {
            await signInWithEmailAndPassword(auth, email, password);
            finalToggleModal(false);
        } catch (error) {
            alert("Error: " + error.message);
        } finally {
            submitBtn.disabled = false;
            loader.classList.add('hidden');
        }
    });

    // Signup Form Handler
    document.getElementById('signup-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const name = document.getElementById('reg-name').value;

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Create user profile in Firestore
            await setDoc(doc(db, "users", user.uid), {
                email: email,
                name: name,
                stats: {
                    dailyLimit: 5,
                    usedToday: 0,
                    totalVideos: 0,
                    avgCTR: 0
                },
                subscription: "Free"
            });

            alert(`Welcome, ${name}! Your account has been created.`);
            finalToggleModal(false);
        } catch (error) {
            alert("Signup Error: " + error.message);
        }
    });

    // Forgot Password Handler
    document.getElementById('reset-submit')?.addEventListener('click', async () => {
        const email = document.getElementById('reset-email').value;
        if (!email) return alert('Please enter your email.');

        try {
            await sendPasswordResetEmail(auth, email);
            alert(`Password reset link sent to ${email}!`);
            showView(loginViewLayout);
        } catch (error) {
            alert("Reset Error: " + error.message);
        }
    });

    const landingView = document.getElementById('landing-view');
    const dashboardView = document.getElementById('dashboard-view');
    const landingNav = document.getElementById('landing-nav');
    const dashboardNav = document.getElementById('dashboard-nav');
    const logoutBtn = document.getElementById('logout-btn');

    function handleLoginSuccess(user) {
        if (!user) return;
        isLoggedIn = true;

        // Switch Views
        landingView?.classList.add('hidden');
        dashboardView?.classList.remove('hidden');

        // Switch Navs
        landingNav?.classList.add('hidden');
        dashboardNav?.classList.remove('hidden');

        // Update user name in settings if visible
        const nameInput = document.querySelector('#dashboard-settings input[type="text"]');
        if (nameInput) nameInput.value = user.displayName || "User";

        const emailInput = document.querySelector('#dashboard-settings input[type="email"]');
        if (emailInput) emailInput.value = user.email || "";

        switchTab('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function handleLogout() {
        try {
            await signOut(auth);
            isLoggedIn = false;
            currentUser = null;

            landingView?.classList.remove('hidden');
            dashboardView?.classList.add('hidden');
            landingNav?.classList.remove('hidden');
            dashboardNav?.classList.add('hidden');

            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error) {
            console.error("Logout error", error);
        }
    }

    logoutBtn?.addEventListener('click', handleLogout);

    // --- Dashboard Tab Logic ---
    const tabs = document.querySelectorAll('.nav-tab');
    const sections = document.querySelectorAll('.dashboard-section');

    function switchTab(tabId) {
        // Update Tab UI
        tabs.forEach(tab => {
            if (tab.dataset.tab === tabId) {
                tab.classList.add('active', 'text-red-600', 'font-bold', 'border-b-2', 'border-red-600');
                tab.classList.remove('text-slate-500', 'font-medium');
            } else {
                tab.classList.remove('active', 'text-red-600', 'font-bold', 'border-b-2', 'border-red-600');
                tab.classList.add('text-slate-500', 'font-medium');
            }
        });

        // Update Section Visibility
        sections.forEach(section => {
            if (section.id === `dashboard-${tabId}`) {
                section.classList.remove('hidden');
            } else {
                section.classList.add('hidden');
            }
        });
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });

    // Handle "View Plans" or "Upgrade" button in settings
    document.getElementById('view-plans-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        handleLogout(); // Show landing page
        setTimeout(() => {
            document.getElementById('pricing').scrollIntoView({ behavior: 'smooth' });
        }, 100);
    });

    // --- Pricing Toggle Logic ---
    const priceToggle = document.getElementById('price-toggle');
    const toggleDot = document.getElementById('toggle-dot');
    const proPrice = document.getElementById('pro-price');
    const entPrice = document.getElementById('enterprise-price');
    let isAnnual = false;

    priceToggle?.addEventListener('click', () => {
        isAnnual = !isAnnual;

        // Animate toggle
        if (isAnnual) {
            toggleDot.classList.replace('translate-x-0', 'translate-x-7');
            priceToggle.classList.replace('bg-slate-200', 'bg-red-600');
            proPrice.innerHTML = '$12<span class="text-sm font-normal">/mo (Billed Annual)</span>';
            entPrice.innerHTML = '$180<span class="text-sm font-normal">/mo (Billed Annual)</span>';
        } else {
            toggleDot.classList.replace('translate-x-7', 'translate-x-0');
            priceToggle.classList.replace('bg-red-600', 'bg-slate-200');
            proPrice.innerHTML = '$15<span class="text-lg font-normal">/mo</span>';
            entPrice.innerHTML = '$200<span class="text-lg font-normal">/mo</span>';
        }
    });
});
