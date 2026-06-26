document.addEventListener('DOMContentLoaded', () => {
    
    /* -------------------------------------------------------------
       1. STICKY HEADER SCROLL EFFECT
       ------------------------------------------------------------- */
    const header = document.querySelector('.main-header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            header.style.padding = '8px 0';
            header.style.boxShadow = 'var(--shadow-md)';
        } else {
            header.style.padding = '16px 0';
            header.style.boxShadow = 'none';
        }
    });

    /* -------------------------------------------------------------
       2. MOBILE DRAWER NAVIGATION
       ------------------------------------------------------------- */
    const menuToggle = document.getElementById('menu-toggle');
    const mainNav = document.getElementById('main-nav');
    const navOverlay = document.getElementById('nav-overlay');
    const navLinks = document.querySelectorAll('.nav-link');

    const toggleMenu = () => {
        menuToggle.classList.toggle('open');
        mainNav.classList.toggle('open');
        navOverlay.classList.toggle('visible');
        document.body.style.overflow = mainNav.classList.contains('open') ? 'hidden' : '';
    };

    menuToggle.addEventListener('click', toggleMenu);
    navOverlay.addEventListener('click', toggleMenu);

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            // Close menu if open on mobile
            if (mainNav.classList.contains('open')) {
                toggleMenu();
            }
            
            // Set active navigation style
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    /* -------------------------------------------------------------
       3. APPOINTMENT BOOKING MODAL & INTERACTION
       ------------------------------------------------------------- */
    const bookingModal = document.getElementById('booking-modal');
    const closeBookingBtn = document.getElementById('close-booking-modal');
    const bookingForm = document.getElementById('booking-form');
    const modalSuccess = document.getElementById('modal-success-screen');
    const preferredDateInput = document.getElementById('preferred-date');
    const successPhoneSpan = document.getElementById('success-phone');
    const successDateSpan = document.getElementById('success-date');
    const successCloseBtn = document.getElementById('btn-success-close');
    
    // Set default preferred date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    preferredDateInput.value = `${yyyy}-${mm}-${dd}`;
    preferredDateInput.min = `${yyyy}-${mm}-${dd}`; // Prevent booking past dates

    // Function to open modal
    const openModal = () => {
        bookingModal.classList.add('open');
        bookingModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    // Function to close modal
    const closeModal = () => {
        bookingModal.classList.remove('open');
        bookingModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        
        // Reset form & screen after transition completes
        setTimeout(() => {
            bookingForm.reset();
            bookingForm.style.opacity = '1';
            modalSuccess.classList.remove('visible');
            preferredDateInput.value = `${yyyy}-${mm}-${dd}`;
        }, 400);
    };

    // Attach event listeners to all triggers
    document.querySelectorAll('#open-booking-hero, .btn-booking-modal-trigger').forEach(trigger => {
        trigger.addEventListener('click', openModal);
    });

    closeBookingBtn.addEventListener('click', closeModal);
    successCloseBtn.addEventListener('click', closeModal);
    
    // Close modal if user clicks outside the modal box
    bookingModal.addEventListener('click', (e) => {
        if (e.target === bookingModal) {
            closeModal();
        }
    });

    // Handle form submission
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const phone = document.getElementById('patient-phone').value;
        const dateVal = document.getElementById('preferred-date').value;
        
        // Smooth transitions
        bookingForm.style.opacity = '0.3';
        
        // Simulate minor API delay for clinical touch
        setTimeout(() => {
            successPhoneSpan.textContent = phone;
            
            // Format date nicely
            const formattedDate = new Date(dateVal).toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            successDateSpan.textContent = formattedDate;
            
            // Show success screen
            modalSuccess.classList.add('visible');
        }, 800);
    });

    /* -------------------------------------------------------------
       4. DYNAMIC TIME & VISITING HOURS TRACKER (Map from photos)
       ------------------------------------------------------------- */
    const liveTimeDisplay = document.getElementById('live-time');
    const liveStatusPill = document.getElementById('live-status-pill');
    
    const headerStatusDot = document.getElementById('status-dot');
    const headerStatusLabel = document.getElementById('status-label');

    const slotMorning = document.getElementById('slot-morning');
    const slotAfternoon = document.getElementById('slot-afternoon');
    const slotNight = document.getElementById('slot-night');

    // Visiting Hours Time Config (24-Hour decimal format for checking)
    // Morning Slot: 07:30 AM to 09:00 AM (7.5 to 9.0)
    // Afternoon Slot: 12:30 PM to 02:00 PM (12.5 to 14.0)
    // Night Slot: 07:30 PM to 09:00 PM (19.5 to 21.0)
    const slotConfigs = {
        morning: { start: 7.5, end: 9.0, element: slotMorning },
        afternoon: { start: 12.5, end: 14.0, element: slotAfternoon },
        night: { start: 19.5, end: 21.0, element: slotNight }
    };

    // Outpatient Clinic Consultation Hours (OPD)
    // Mon - Sat: 09:00 AM to 01:00 PM (9.0 to 13.0) and 05:00 PM to 08:30 PM (17.0 to 20.5)
    const opdConfigs = [
        { start: 9.0, end: 13.0 },
        { start: 17.0, end: 20.5 }
    ];

    const updateTimeTracker = () => {
        const now = new Date();
        
        // Format live time string (HH:MM:SS AM/PM)
        let hours = now.getHours();
        const minutes = now.getMinutes();
        const seconds = now.getSeconds();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        
        hours = hours % 12;
        hours = hours ? hours : 12; // 0 should be 12
        const strTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} ${ampm}`;
        
        if (liveTimeDisplay) {
            liveTimeDisplay.textContent = strTime;
        }

        // Current time representation in decimal hours (e.g., 7:30 becomes 7.5)
        const decimalTime = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
        const currentDay = now.getDay(); // 0: Sunday, 1: Mon, ..., 6: Sat

        let isVisitingSlotOpen = false;
        let activeVisitingSlotName = '';
        let isOPDOpen = false;

        // 1. Reset all visiting rows
        Object.values(slotConfigs).forEach(cfg => {
            if (cfg.element) {
                cfg.element.classList.remove('current-active-slot');
                cfg.element.querySelector('.slot-status-indicator').textContent = 'Closed';
            }
        });

        // 2. Check inpatient visiting slot states
        for (const [key, cfg] of Object.entries(slotConfigs)) {
            if (decimalTime >= cfg.start && decimalTime < cfg.end) {
                isVisitingSlotOpen = true;
                activeVisitingSlotName = key;
                
                if (cfg.element) {
                    cfg.element.classList.add('current-active-slot');
                    cfg.element.querySelector('.slot-status-indicator').textContent = 'Active Now';
                }
            }
        }

        // 3. Check outpatient clinic states (Closed Sundays)
        if (currentDay >= 1 && currentDay <= 6) { // Mon to Sat
            for (const slot of opdConfigs) {
                if (decimalTime >= slot.start && decimalTime < slot.end) {
                    isOPDOpen = true;
                }
            }
        }

        // 4. Update UI labels and status circles
        if (isVisitingSlotOpen) {
            // Visitor slot is active
            if (liveStatusPill) {
                liveStatusPill.className = 'status-indicator-pill active-visit';
                liveStatusPill.textContent = 'Visiting Hours Open';
            }
            if (headerStatusDot) {
                headerStatusDot.className = 'status-indicator-dot hours';
            }
            if (headerStatusLabel) {
                headerStatusLabel.textContent = 'Visiting Hours Open';
            }
        } else {
            // Visitor slot is closed
            if (liveStatusPill) {
                liveStatusPill.className = 'status-indicator-pill inactive-visit';
                liveStatusPill.textContent = 'Visiting Hours Closed';
            }
            
            // Adjust header based on Outpatient Consultation status
            if (isOPDOpen) {
                if (headerStatusDot) {
                    headerStatusDot.className = 'status-indicator-dot open';
                }
                if (headerStatusLabel) {
                    headerStatusLabel.textContent = 'Outpatient OPD Open';
                }
            } else {
                if (headerStatusDot) {
                    headerStatusDot.className = 'status-indicator-dot closed';
                }
                if (headerStatusLabel) {
                    headerStatusLabel.textContent = 'Emergencies Only (24/7)';
                }
            }
        }
    };

    // Run immediately and then update every second
    updateTimeTracker();
    setInterval(updateTimeTracker, 1000);
});
