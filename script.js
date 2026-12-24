const STORAGE_KEYS = {
    THEME: 'kwc_theme_v1',
    ACTIVE_TAB: 'kwc_active_tab_v1',
    INQUIRIES: 'kwc_inquiries_v1',
    DONATIONS: 'kwc_donations_v1',
    DONATION_DRAFT: 'kwc_donation_draft_v1'
};

// ---------------- DARK MODE (Persistent) ----------------
const themeToggle = document.getElementById('themeToggle');

const applyTheme = (mode) => {
    const isDark = mode === 'dark';
    document.body.classList.toggle('dark-mode', isDark);
    if (themeToggle) {
        themeToggle.innerHTML = isDark
            ? '<i class="fa-solid fa-sun"></i>'
            : '<i class="fa-solid fa-moon"></i>';
    }
};

const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
applyTheme(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const nextTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
        localStorage.setItem(STORAGE_KEYS.THEME, nextTheme);
        applyTheme(nextTheme);
    });
}

// ---------------- MOBILE MENU ----------------
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
        });
    });
}

// ---------------- ABOUT TABS (Persistent) ----------------
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');

const activateTab = (target) => {
    const pane = document.getElementById(target);
    const btn = document.querySelector(`.tab-btn[data-tab="${target}"]`);
    if (!pane || !btn) return;

    tabButtons.forEach(b => b.classList.remove('active'));
    tabPanes.forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    pane.classList.add('active');
    localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, target);
};

if (tabButtons.length > 0) {
    const savedTab = localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB);
    if (savedTab) activateTab(savedTab);

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            activateTab(button.getAttribute('data-tab'));
        });
    });
}

// ---------------- CONTACT FORM + LOCALSTORAGE ----------------
const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');
const savedInquiriesBox = document.getElementById('savedInquiriesBox');
const inquiryCount = document.getElementById('inquiryCount');
const inquiryList = document.getElementById('inquiryList');

const getInquiries = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.INQUIRIES) || '[]');
    } catch {
        return [];
    }
};

const renderInquiries = () => {
    if (!savedInquiriesBox || !inquiryCount || !inquiryList) return;
    const items = getInquiries();
    if (items.length === 0) {
        savedInquiriesBox.style.display = 'none';
        return;
    }
    savedInquiriesBox.style.display = 'block';
    inquiryCount.textContent = String(items.length);
    inquiryList.innerHTML = items.slice(0, 3).map(item =>
        `<li><strong>${item.name}</strong>: ${item.message}</li>`
    ).join('');
};

renderInquiries();

if (contactForm && formMessage) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputs = contactForm.querySelectorAll('input, textarea');
        const entry = {
            name: (inputs[0]?.value || '').trim(),
            contact: (inputs[1]?.value || '').trim(),
            message: (inputs[2]?.value || '').trim(),
            createdAt: new Date().toLocaleString()
        };

        const updated = [entry, ...getInquiries()];
        localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(updated));

        formMessage.textContent = 'Shukriya! Aapka message save ho gaya hai (refresh ke baad bhi rahega).';
        contactForm.reset();
        renderInquiries();
    });
}

// ---------------- DONATION PAGE + PERSISTENT DATA ----------------
const donationForm = document.getElementById('donationForm');

if (donationForm) {
    const customAmountInput = document.getElementById('customAmount');
    const programSelect = document.getElementById('programSelect');
    const paymentMethod = document.getElementById('paymentMethod');
    const donorNameInput = document.getElementById('donorName');
    const donorPhoneInput = document.getElementById('donorPhone');
    const donorEmailInput = document.getElementById('donorEmail');
    const donorCityInput = document.getElementById('donorCity');
    const anonymousCheck = document.getElementById('anonymousCheck');
    const confirmationBox = document.getElementById('donationConfirmation');
    const donationHistoryList = document.getElementById('donationHistoryList');
    const clearDonationsBtn = document.getElementById('clearDonationsBtn');

    const sumFrequency = document.getElementById('sumFrequency');
    const sumCategory = document.getElementById('sumCategory');
    const sumProgram = document.getElementById('sumProgram');
    const sumPayment = document.getElementById('sumPayment');
    const sumAmount = document.getElementById('sumAmount');

    const formatPKR = (num) => 'PKR ' + Number(num || 0).toLocaleString('en-PK');

    const loadDraft = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.DONATION_DRAFT) || '{}');
        } catch {
            return {};
        }
    };

    const draft = loadDraft();
    let selectedFrequency = draft.frequency || 'One-Time';
    let selectedCategory = draft.category || 'General Donation';
    let selectedAmount = Number(draft.amount ?? 5000);

    const saveDraft = () => {
        localStorage.setItem(STORAGE_KEYS.DONATION_DRAFT, JSON.stringify({
            frequency: selectedFrequency,
            category: selectedCategory,
            amount: selectedAmount,
            customAmount: customAmountInput.value,
            program: programSelect.value,
            payment: paymentMethod.value,
            name: donorNameInput.value,
            phone: donorPhoneInput.value,
            email: donorEmailInput.value,
            city: donorCityInput.value,
            anonymous: anonymousCheck.checked
        }));
    };

    const syncButtons = (groupId, activeValue) => {
        const group = document.getElementById(groupId);
        if (!group) return;
        group.querySelectorAll('.seg-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-value') === activeValue);
        });
    };

    const syncAmountButtons = () => {
        let matchedPreset = false;
        document.querySelectorAll('.amount-btn').forEach(btn => {
            const amt = Number(btn.getAttribute('data-amount'));
            const isMatch = !customAmountInput.value && amt === selectedAmount;
            btn.classList.toggle('active', isMatch);
            if (isMatch) matchedPreset = true;
        });
        return matchedPreset;
    };

    // Restore draft values
    if (draft.program) programSelect.value = draft.program;
    if (draft.payment) paymentMethod.value = draft.payment;
    if (draft.customAmount) customAmountInput.value = draft.customAmount;
    if (draft.name) donorNameInput.value = draft.name;
    if (draft.phone) donorPhoneInput.value = draft.phone;
    if (draft.email) donorEmailInput.value = draft.email;
    if (draft.city) donorCityInput.value = draft.city;
    if (typeof draft.anonymous === 'boolean') anonymousCheck.checked = draft.anonymous;

    syncButtons('frequencyGroup', selectedFrequency);
    syncButtons('categoryGroup', selectedCategory);
    syncAmountButtons();

    const updateSummary = () => {
        sumFrequency.textContent = selectedFrequency;
        sumCategory.textContent = selectedCategory;
        sumProgram.textContent = programSelect.value;
        sumPayment.textContent = paymentMethod.value;
        sumAmount.textContent = formatPKR(selectedAmount);
        saveDraft();
    };

    const setupSegmented = (groupId, setter) => {
        const group = document.getElementById(groupId);
        if (!group) return;
        group.querySelectorAll('.seg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                setter(btn.getAttribute('data-value'));
                syncButtons(groupId, btn.getAttribute('data-value'));
                updateSummary();
            });
        });
    };

    setupSegmented('frequencyGroup', (val) => selectedFrequency = val);
    setupSegmented('categoryGroup', (val) => selectedCategory = val);

    document.querySelectorAll('.amount-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            selectedAmount = Number(btn.getAttribute('data-amount'));
            customAmountInput.value = '';
            syncAmountButtons();
            updateSummary();
        });
    });

    customAmountInput.addEventListener('input', () => {
        const val = Number(customAmountInput.value);
        selectedAmount = val > 0 ? val : 0;
        syncAmountButtons();
        updateSummary();
    });

    [programSelect, paymentMethod, donorNameInput, donorPhoneInput, donorEmailInput, donorCityInput, anonymousCheck]
        .forEach(el => el.addEventListener('input', updateSummary));

    const getDonations = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.DONATIONS) || '[]');
        } catch {
            return [];
        }
    };

    const renderDonations = () => {
        if (!donationHistoryList) return;
        const records = getDonations();
        if (records.length === 0) {
            donationHistoryList.innerHTML = '<p class="empty-msg">Abhi tak koi donation save nahi hua.</p>';
            return;
        }
        donationHistoryList.innerHTML = records.map(r => `
            <div class="history-item">
                <div>
                    <strong>${r.trackingId}</strong> — ${r.donor} (${r.frequency} ${r.category})<br>
                    <small>${r.program} • ${r.payment} • ${r.date}</small>
                </div>
                <span class="amount-tag">${formatPKR(r.amount)}</span>
            </div>
        `).join('');
    };

    if (clearDonationsBtn) {
        clearDonationsBtn.addEventListener('click', () => {
            localStorage.removeItem(STORAGE_KEYS.DONATIONS);
            confirmationBox.style.display = 'none';
            renderDonations();
        });
    }

    donationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!selectedAmount || selectedAmount < 500) {
            alert('Kam az kam PKR 500 ki amount muntakhib karein.');
            return;
        }

        const donorName = donorNameInput.value.trim();
        const isAnon = anonymousCheck.checked;
        const trackingId = 'KWC-' + Math.floor(100000 + Math.random() * 900000);

        const record = {
            trackingId,
            donor: isAnon ? 'Anonymous Donor' : donorName,
            frequency: selectedFrequency,
            category: selectedCategory,
            program: programSelect.value,
            payment: paymentMethod.value,
            amount: selectedAmount,
            date: new Date().toLocaleString()
        };

        const records = [record, ...getDonations()];
        localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(records));

        confirmationBox.style.display = 'block';
        confirmationBox.innerHTML = `
            <strong>JazakAllah Khair, ${record.donor}!</strong><br>
            Aapki <strong>${record.frequency} ${record.category}</strong> request (<strong>${formatPKR(record.amount)}</strong>) save ho gayi hai.<br>
            Tracking ID: <strong>${record.trackingId}</strong> — Page refresh karne par bhi neeche history mein nazar aayegi.
        `;

        renderDonations();
    });

    renderDonations();
    updateSummary();
}

// ---------------- DONATION RECEIPT SLIP MODAL ----------------
const openReceiptBtn = document.getElementById('openReceiptBtn');
const receiptModal = document.getElementById('receiptModal');
const closeReceiptModal = document.getElementById('closeReceiptModal');
const receiptForm = document.getElementById('receiptForm');
const recDonorName = document.getElementById('recDonorName');
const recTrackingId = document.getElementById('recTrackingId');
const recAmount = document.getElementById('recAmount');
const recMethod = document.getElementById('recMethod');
const recFile = document.getElementById('recFile');
const slipIdText = document.getElementById('slipIdText');
const slipDonor = document.getElementById('slipDonor');
const slipAmount = document.getElementById('slipAmount');
const slipMethod = document.getElementById('slipMethod');
const slipFileName = document.getElementById('slipFileName');
const emailReceiptBtn = document.getElementById('emailReceiptBtn');
const printSlipBtn = document.getElementById('printSlipBtn');
const receiptStatus = document.getElementById('receiptStatus');

const syncSlipPreview = () => {
    if (!slipDonor) return;
    const idVal = (recTrackingId?.value || '').trim() || 'KWC-000000';
    const donorVal = (recDonorName?.value || '').trim() || '-';
    const amtVal = Number(recAmount?.value || 0);
    const fileVal = recFile?.files?.[0]?.name || 'None';

    slipIdText.textContent = idVal;
    slipDonor.textContent = donorVal;
    slipAmount.textContent = 'PKR ' + amtVal.toLocaleString('en-PK');
    slipMethod.textContent = recMethod?.value || 'Bank Transfer / IBFT';
    slipFileName.textContent = fileVal;
};

const openReceiptModalFn = (e) => {
    if (e) e.preventDefault();
    if (!receiptModal) return;

    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.DONATIONS) || '[]');
        if (saved.length > 0 && !recTrackingId.value) {
            const latest = saved[0];
            if (latest.donor && latest.donor !== 'Anonymous Donor') recDonorName.value = latest.donor;
            recTrackingId.value = latest.trackingId || '';
            recAmount.value = latest.amount || '';
            if (latest.payment) recMethod.value = latest.payment;
        }
    } catch {}

    syncSlipPreview();
    receiptModal.classList.add('open');
    receiptModal.setAttribute('aria-hidden', 'false');
};

const closeReceiptModalFn = () => {
    if (!receiptModal) return;
    receiptModal.classList.remove('open');
    receiptModal.setAttribute('aria-hidden', 'true');
};

if (openReceiptBtn) openReceiptBtn.addEventListener('click', openReceiptModalFn);
if (closeReceiptModal) closeReceiptModal.addEventListener('click', closeReceiptModalFn);

if (receiptModal) {
    receiptModal.addEventListener('click', (e) => {
        if (e.target === receiptModal) closeReceiptModalFn();
    });
}

[recDonorName, recTrackingId, recAmount, recMethod, recFile].forEach(el => {
    if (el) el.addEventListener('input', syncSlipPreview);
});

const buildReceiptText = () => {
    const idVal = (recTrackingId?.value || '').trim() || 'KWC-000000';
    const donorVal = (recDonorName?.value || '').trim() || 'Donor';
    const amtVal = Number(recAmount?.value || 0).toLocaleString('en-PK');
    const methodVal = recMethod?.value || 'Bank Transfer / IBFT';
    const fileVal = recFile?.files?.[0]?.name || 'Not attached';
    return `Khidmat Welfare Community - Donation Receipt\nTracking ID: ${idVal}\nDonor: ${donorVal}\nAmount: PKR ${amtVal}\nMethod: ${methodVal}\nSlip File: ${fileVal}`;
};

if (receiptForm) {
    receiptForm.addEventListener('submit', (e) => {
        e.preventDefault();
        syncSlipPreview();
        const whatsappNumber = '923001234567';
        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(buildReceiptText())}`;
        receiptStatus.style.display = 'block';
        receiptStatus.textContent = 'WhatsApp receipt link tayar hai — naye tab mein khul raha hai.';
        window.open(url, '_blank', 'noopener,noreferrer');
    });
}

if (emailReceiptBtn) {
    emailReceiptBtn.addEventListener('click', () => {
        syncSlipPreview();
        const subject = encodeURIComponent(`Donation Receipt - ${recTrackingId?.value || 'Khidmat Welfare'}`);
        const body = encodeURIComponent(buildReceiptText());
        window.location.href = `mailto:info@khidmatwelfare.org?subject=${subject}&body=${body}`;
        receiptStatus.style.display = 'block';
        receiptStatus.textContent = 'Email client open kar diya gaya hai.';
    });
}

if (printSlipBtn) {
    printSlipBtn.addEventListener('click', () => {
        syncSlipPreview();
        window.print();
    });
}

// ---------------- HERO SLIDER (Right-to-Left Auto Slide) ----------------
const heroSlider = document.querySelector('.hero-slider');
const heroTrack = document.getElementById('heroTrack');
const heroPrev = document.getElementById('heroPrev');
const heroNext = document.getElementById('heroNext');
const heroDots = document.querySelectorAll('.hero-dot');

if (heroTrack) {
    const totalSlides = heroTrack.children.length;
    let currentSlide = 0;
    let slideTimer = null;

    const goToSlide = (index) => {
        currentSlide = (index + totalSlides) % totalSlides;
        heroTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
        heroDots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
    };

    const startAutoSlide = () => {
        stopAutoSlide();
        slideTimer = setInterval(() => {
            goToSlide(currentSlide + 1);
        }, 4200);
    };

    const stopAutoSlide = () => {
        if (slideTimer) clearInterval(slideTimer);
    };

    if (heroNext) {
        heroNext.addEventListener('click', () => {
            goToSlide(currentSlide + 1);
            startAutoSlide();
        });
    }

    if (heroPrev) {
        heroPrev.addEventListener('click', () => {
            goToSlide(currentSlide - 1);
            startAutoSlide();
        });
    }

    heroDots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            goToSlide(idx);
            startAutoSlide();
        });
    });

    if (heroSlider) {
        heroSlider.addEventListener('mouseenter', stopAutoSlide);
        heroSlider.addEventListener('mouseleave', startAutoSlide);
    }

    startAutoSlide();
}

// ---------------- PROGRAMS FILTER (about-program.html) ----------------
const filterBar = document.getElementById('programFilterBar');
const programCards = document.querySelectorAll('#programsGrid .program-card');

if (filterBar && programCards.length > 0) {
    const filterButtons = filterBar.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.getAttribute('data-filter');
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            programCards.forEach(card => {
                const match = category === 'all' || card.getAttribute('data-category') === category;
                card.style.display = match ? 'flex' : 'none';
            });
        });
    });
}