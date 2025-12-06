// Kenya Book Hub - Complete Frontend with Supabase Integration

// Supabase Configuration - Loaded from secure backend
let supabase = null;

// Initialize Supabase client with credentials from backend
async function initSupabase() {
    try {
        const response = await fetch('/api/config');
        const config = await response.json();
        supabase = window.supabase.createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY);
    } catch (error) {
        console.error('Failed to load Supabase config:', error);
        showToast('Failed to initialize database connection', 'error');
    }
}

// App State
const state = {
    currentPage: 'home',
    currentUser: null,
    books: [],
    filteredBooks: [],
    categories: [],
    feedbackList: [],
    currentPageNum: 1,
    booksPerPage: 12,
    currentFilter: 'all',
    searchQuery: '',
    sortBy: 'date_desc',
    totalBooks: 0,
    totalPages: 1
};

// DOM Elements
const elements = {
    // Navigation
    navLinks: document.querySelectorAll('.nav-link'),
    logoLink: document.getElementById('logoLink'),
    mobileToggle: document.getElementById('mobileToggle'),
    mobileNav: document.getElementById('mobileNav'),
    
    // Pages
    pages: document.querySelectorAll('.page'),
    
    // Theme Toggle
    themeToggle: document.getElementById('themeToggle'),
    themeIcon: document.getElementById('themeIcon'),
    
    // Authentication elements (removed — auth disabled)
    userActions: document.getElementById('userActions'),
    mobileAuth: document.getElementById('mobileAuth'),
    
    // Books Page
    searchInput: document.getElementById('searchInput'),
    searchClear: document.getElementById('searchClear'),
    categoryFilters: document.getElementById('categoryFilters'),
    sortSelect: document.getElementById('sortSelect'),
    booksGrid: document.getElementById('booksGrid'),
    recentBooksGrid: document.getElementById('recentBooksGrid'),
    emptyState: document.getElementById('emptyState'),
    loadingState: document.getElementById('loadingState'),
    pagination: document.getElementById('pagination'),
    resetFilters: document.getElementById('resetFilters'),
    
    // Upload Page
    uploadForm: document.getElementById('uploadForm'),
    browseFileBtn: document.getElementById('browseFileBtn'),
    bookFile: document.getElementById('bookFile'),
    fileInfo: document.getElementById('fileInfo'),
    browseCoverBtn: document.getElementById('browseCoverBtn'),
    bookCover: document.getElementById('bookCover'),
    coverInfo: document.getElementById('coverInfo'),
    submitUploadBtn: document.getElementById('submitUploadBtn'),
    
    // Feedback Page
    feedbackForm: document.getElementById('feedbackForm'),
    feedbackStatusList: document.getElementById('feedbackStatusList'),
    
    // Stats
    totalBooks: document.getElementById('totalBooks'),
    totalAuthors: document.getElementById('totalAuthors'),
    totalUploads: document.getElementById('totalUploads'),
    activeUsers: document.getElementById('activeUsers'),

    // Newsletter
    newsletterEmail: document.getElementById('newsletterEmail'),
    newsletterBtn: document.getElementById('newsletterBtn'),

    // Admin (may be null if page not in DOM yet)
    adminPage: document.getElementById('adminPage'),
    adminPendingList: document.getElementById('adminPendingList'),
    
    // Back to Top
    backToTop: document.getElementById('backToTop'),
    
    // Toast Container
    toastContainer: document.getElementById('toastContainer')
};

// Populate `elements` after DOM is ready to avoid nulls when script is loaded in <head>
function populateElements() {
    elements.navLinks = document.querySelectorAll('.nav-link');
    elements.logoLink = document.getElementById('logoLink');
    elements.mobileToggle = document.getElementById('mobileToggle');
    elements.mobileNav = document.getElementById('mobileNav');
    elements.pages = document.querySelectorAll('.page');
    elements.themeToggle = document.getElementById('themeToggle');
    elements.themeIcon = document.getElementById('themeIcon');
    elements.userActions = document.getElementById('userActions');
    elements.mobileAuth = document.getElementById('mobileAuth');
    elements.searchInput = document.getElementById('searchInput');
    elements.searchClear = document.getElementById('searchClear');
    elements.categoryFilters = document.getElementById('categoryFilters');
    elements.sortSelect = document.getElementById('sortSelect');
    elements.booksGrid = document.getElementById('booksGrid');
    elements.recentBooksGrid = document.getElementById('recentBooksGrid');
    elements.emptyState = document.getElementById('emptyState');
    elements.loadingState = document.getElementById('loadingState');
    elements.pagination = document.getElementById('pagination');
    elements.resetFilters = document.getElementById('resetFilters');
    elements.uploadForm = document.getElementById('uploadForm');
    elements.browseFileBtn = document.getElementById('browseFileBtn');
    elements.bookFile = document.getElementById('bookFile');
    elements.fileInfo = document.getElementById('fileInfo');
    elements.browseCoverBtn = document.getElementById('browseCoverBtn');
    elements.bookCover = document.getElementById('bookCover');
    elements.coverInfo = document.getElementById('coverInfo');
    elements.submitUploadBtn = document.getElementById('submitUploadBtn');
    elements.feedbackForm = document.getElementById('feedbackForm');
    elements.feedbackStatusList = document.getElementById('feedbackStatusList');
    elements.totalBooks = document.getElementById('totalBooks');
    elements.totalAuthors = document.getElementById('totalAuthors');
    elements.totalUploads = document.getElementById('totalUploads');
    elements.activeUsers = document.getElementById('activeUsers');
    elements.newsletterEmail = document.getElementById('newsletterEmail');
    elements.newsletterBtn = document.getElementById('newsletterBtn');
    elements.adminPage = document.getElementById('adminPage');
    elements.adminPendingList = document.getElementById('adminPendingList');
    elements.backToTop = document.getElementById('backToTop');
    elements.toastContainer = document.getElementById('toastContainer');
}

// Initialize App
async function initApp() {
    // Initialize Supabase first
    await initSupabase();
    
    // Ensure elements reference actual DOM nodes after DOMContentLoaded
    populateElements();
    setupEventListeners();
    
    // Load initial data
    await loadBooks();
    await loadCategories();
    await loadFeedback();
    updateStats();
    updatePage();
}

// Authentication removed — session management disabled

// Setup Event Listeners
function setupEventListeners() {

    // Navigation: Use event delegation to handle all nav link clicks
    // This works for both nav-desktop and mobile-nav
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[data-page]');
        if (!link) return;
        
        e.preventDefault();
        const page = link.getAttribute('data-page');
        if (page) {
            navigateToPage(page);
        }
        // Close mobile menu if open
        if (elements.mobileToggle) elements.mobileToggle.classList.remove('active');
        if (elements.mobileNav) elements.mobileNav.classList.remove('active');
    }, true); // Use capture phase to intercept clicks early
    
    // Authentication UI removed — no header/mobile auth handlers
    
    // Mobile Menu Toggle
    if (elements.mobileToggle && elements.mobileNav) {
        elements.mobileToggle.addEventListener('click', () => {
            elements.mobileToggle.classList.toggle('active');
            elements.mobileNav.classList.toggle('active');
        });
    }
    
    // Theme toggle removed
    
    // Authentication modal and forms removed
    
    // Books Page
    if (elements.searchInput) {
        elements.searchInput.addEventListener('input', handleSearch);
    }
    if (elements.searchClear) {
        elements.searchClear.addEventListener('click', clearSearch);
    }
    if (elements.sortSelect) {
        elements.sortSelect.addEventListener('change', handleSortChange);
    }
    if (elements.resetFilters) {
        elements.resetFilters.addEventListener('click', resetAllFilters);
    }
    
    // Upload Page
    if (elements.browseFileBtn) {
        elements.browseFileBtn.addEventListener('click', () => elements.bookFile.click());
    }
    if (elements.bookFile) {
        elements.bookFile.addEventListener('change', handleFileSelect);
    }
    if (elements.browseCoverBtn) {
        elements.browseCoverBtn.addEventListener('click', () => elements.bookCover.click());
    }
    if (elements.bookCover) {
        elements.bookCover.addEventListener('change', handleCoverSelect);
    }
    if (elements.uploadForm) {
        elements.uploadForm.addEventListener('submit', handleBookUpload);
    }
    
    // Feedback Page
    if (elements.feedbackForm) {
        elements.feedbackForm.addEventListener('submit', handleFeedbackSubmit);
    }
    
    // Back to Top
    if (elements.backToTop) {
        elements.backToTop.addEventListener('click', scrollToTop);
        window.addEventListener('scroll', handleScroll);
    }
    
    // Auth modal removed

    // Logo click -> go home
    if (elements.logoLink) {
        elements.logoLink.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToPage('home');
        });
    }

    // Newsletter signup
    if (elements.newsletterBtn) {
        elements.newsletterBtn.addEventListener('click', handleNewsletterSignup);
    }
    
    // Auth state listener removed
}

// Navigation
function navigateToPage(page) {
    // Update active nav link - query dynamically each time to ensure we get all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-page') === page) {
            link.classList.add('active');
        }
    });
    
    // Update active page
    elements.pages.forEach(pageEl => {
        pageEl.classList.remove('active');
        if (pageEl.id === `${page}Page`) {
            pageEl.classList.add('active');
        }
    });
    
    state.currentPage = page;
    window.location.hash = page;
    
    // Scroll to top of page
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Update Page based on URL hash
function updatePage() {
    const hash = window.location.hash.substring(1) || 'home';
    navigateToPage(hash);
}

// Theme Toggle
function toggleTheme() {
    // Theme toggle function removed
}

// User Interface Functions
function updateUserUI() {
    // Update desktop header
    if (elements.userActions) {
        if (state.currentUser) {
            elements.userActions.innerHTML = `
                <div class="user-profile">
                    <span class="user-name">${state.currentUser.name}</span>
                    ${state.currentUser.role === 'admin' ? '<button class="btn btn-outline btn-sm" id="adminBtn"><i class="fas fa-user-shield"></i> Admin</button>' : ''}
                    <button class="btn btn-outline btn-sm" id="logoutBtn">
                        <i class="fas fa-sign-out-alt"></i> Logout
                    </button>
                </div>
            `;
            
            // Add logout event listener
            document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);
            if (state.currentUser.role === 'admin') {
                document.getElementById('adminBtn')?.addEventListener('click', () => {
                    navigateToPage('admin');
                    loadPendingBooks();
                });
            }
        } else {
            // No auth UI when signed out — keep header area clean
            elements.userActions.innerHTML = '';
        }
    }
    
    // Update mobile menu
    if (elements.mobileAuth) {
        if (state.currentUser) {
            elements.mobileAuth.innerHTML = `
                <div class="mobile-user-info">
                    <span><i class="fas fa-user"></i> ${state.currentUser.name}</span>
                    <button class="btn btn-outline btn-block" id="mobileLogoutBtn">
                        <i class="fas fa-sign-out-alt"></i> Sign Out
                    </button>
                </div>
            `;
            
            document.getElementById('mobileLogoutBtn')?.addEventListener('click', handleLogout);
        } else {
            // No mobile auth UI when signed out
            elements.mobileAuth.innerHTML = '';
        }
    }
}

// Newsletter signup handler
async function handleNewsletterSignup() {
    const email = elements.newsletterEmail?.value?.trim();
    if (!email) {
        showToast('Please enter a valid email', 'error');
        return;
    }

    try {
        // Try to save to Supabase newsletter table (if exists)
        const { error } = await supabase.from('newsletter').insert({ email });
        if (error) throw error;

        showToast('Subscribed to newsletter — thank you!', 'success');
        if (elements.newsletterEmail) elements.newsletterEmail.value = '';
    } catch (err) {
        // Fallback: open mail client to notify site owner
        console.warn('Newsletter insert failed, fallback to mailto:', err.message || err);
        const subject = encodeURIComponent('Newsletter signup request');
        const body = encodeURIComponent(`Please add ${email} to the newsletter list.`);
        window.location.href = `mailto:ethanodhoambo5@gmail.com?subject=${subject}&body=${body}`;
    }
}

// Admin: load pending books
async function loadPendingBooks() {
    if (!elements.adminPendingList) return;
    elements.adminPendingList.innerHTML = '<p>Loading pending uploads...</p>';

    try {
        const { data, error } = await supabase.from('books').select('*').eq('status', 'pending').order('created_at', { ascending: false });
        if (error) throw error;

        renderPendingBooks(data || []);
    } catch (error) {
        console.error('Error loading pending books:', error);
        elements.adminPendingList.innerHTML = '<p class="text-danger">Failed to load pending books.</p>';
    }
}

function renderPendingBooks(items) {
    if (!elements.adminPendingList) return;
    elements.adminPendingList.innerHTML = '';

    if (!items || items.length === 0) {
        elements.adminPendingList.innerHTML = '<p>No pending uploads.</p>';
        return;
    }

    items.forEach(book => {
        const card = document.createElement('div');
        card.className = 'admin-book-card';
        card.innerHTML = `
            <h4>${book.title}</h4>
            <p><strong>Author:</strong> ${book.author} — <strong>Category:</strong> ${book.category}</p>
            <p>${(book.description || '').substring(0, 200)}</p>
            <div class="admin-actions">
                <button class="btn btn-primary" data-id="${book.id}" data-action="approve">Approve</button>
                <button class="btn btn-outline" data-id="${book.id}" data-action="reject">Reject</button>
                ${book.file_url ? `<a class="btn btn-secondary" href="${book.file_url}" target="_blank">View File</a>` : ''}
            </div>
            <hr />
        `;

        card.querySelector('[data-action="approve"]')?.addEventListener('click', async (e) => {
            const id = e.target.dataset.id;
            await adminApproveBook(id);
        });

        card.querySelector('[data-action="reject"]')?.addEventListener('click', async (e) => {
            const id = e.target.dataset.id;
            await adminRejectBook(id);
        });

        elements.adminPendingList.appendChild(card);
    });
}

async function adminApproveBook(bookId) {
    try {
        const { error } = await supabase.from('books').update({ status: 'approved' }).eq('id', bookId);
        if (error) throw error;
        showToast('Book approved', 'success');
        await loadPendingBooks();
        await loadBooks();
    } catch (error) {
        console.error('Approve error:', error);
        showToast('Failed to approve book', 'error');
    }
}

async function adminRejectBook(bookId) {
    try {
        const { error } = await supabase.from('books').update({ status: 'rejected' }).eq('id', bookId);
        if (error) throw error;
        showToast('Book rejected', 'info');
        await loadPendingBooks();
    } catch (error) {
        console.error('Reject error:', error);
        showToast('Failed to reject book', 'error');
    }
}

// Authentication Functions
function openAuthModal(tab = 'login') {
    if (!elements.authModal) return;
    
    elements.authModal.classList.add('active');
    switchAuthTab(tab);
}

function closeAuthModal() {
    if (!elements.authModal) return;
    
    elements.authModal.classList.remove('active');
    if (elements.loginForm) elements.loginForm.reset();
    if (elements.registerForm) elements.registerForm.reset();
}

function switchAuthTab(tabName) {
    if (!elements.modalTabs || !elements.loginForm || !elements.registerForm) return;
    
    elements.modalTabs.forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-tab') === tabName);
    });
    
    elements.loginForm.classList.toggle('active', tabName === 'login');
    elements.registerForm.classList.toggle('active', tabName === 'register');
    
    // Update modal title
    const modalTitle = document.getElementById('modalTitle');
    const modalSubtitle = document.getElementById('modalSubtitle');
    
    if (modalTitle && modalSubtitle) {
        if (tabName === 'login') {
            modalTitle.textContent = 'Sign In';
            modalSubtitle.textContent = 'Access your account to upload books and manage your content';
        } else {
            modalTitle.textContent = 'Create Account';
            modalSubtitle.textContent = 'Join Kenya Book Hub to share and discover books';
        }
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail')?.value;
    const password = document.getElementById('loginPassword')?.value;
    
    if (!email || !password) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });
        
        if (error) throw error;
        
        // Success handled by auth state change listener
        
    } catch (error) {
        console.error('Login error:', error.message);
        showToast(error.message || 'Failed to sign in', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName')?.value;
    const email = document.getElementById('registerEmail')?.value;
    const password = document.getElementById('registerPassword')?.value;
    const confirm = document.getElementById('registerConfirm')?.value;
    
    if (!name || !email || !password || !confirm) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    if (password !== confirm) {
        showToast('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
    }
    
    try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name: name,
                    role: 'user'
                }
            }
        });
        
        if (error) throw error;
        
        // Try to persist a profile row in the `profiles` table
        try {
            const userId = data?.user?.id;
            if (userId) {
                // Build profile object using only common columns. Avoid sending `created_at`
                // if the column doesn't exist in the user's Supabase `profiles` table.
                const profile = {
                    id: userId,
                    full_name: name,
                    email: email
                };
                const { error: profileError } = await supabase.from('profiles').upsert(profile);
                if (profileError) {
                    console.warn('Profile upsert failed:', profileError.message || profileError);
                    // Likely Row-Level Security (RLS) blocking the insert/upsert from the client.
                    showToast('Registered, but saving profile failed. Check Supabase RLS/policies (see console).', 'warn');
                    console.info('To allow authenticated users to upsert their profile, run the following SQL in Supabase SQL editor:\n\n-- Enable RLS on profiles table\nALTER TABLE profiles ENABLE ROW LEVEL SECURITY;\n\n-- Allow authenticated users to insert/update their own profile\nCREATE POLICY "Allow authenticated users to upsert their profile" ON profiles\n  FOR INSERT, UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);\n\nIf you prefer, you can run this with the Supabase SQL editor or ask me to create the exact SQL file for you.');
                }
            }
        } catch (profileErr) {
            console.warn('Error saving profile:', profileErr.message || profileErr);
            showToast('Registered, but saving profile failed. See console for details.', 'warn');
        }

        showToast('Registration successful! Please check your email to confirm your account.', 'success');
        closeAuthModal();
        
    } catch (error) {
        console.error('Registration error:', error.message);
        showToast(error.message || 'Failed to register', 'error');
    }
}

async function handleLogout() {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        
        // Success handled by auth state change listener
        
    } catch (error) {
        console.error('Logout error:', error.message);
        showToast('Failed to sign out', 'error');
    }
}

// Data Loading Functions
async function loadBooks() {
    try {
        if (elements.loadingState) elements.loadingState.classList.remove('hidden');

        const start = (state.currentPageNum - 1) * state.booksPerPage;
        const end = start + state.booksPerPage - 1;

        // Build filters
        let query = supabase.from('books').select('*', { count: 'exact' });

        if (state.currentFilter && state.currentFilter !== 'all') {
            query = query.eq('category', state.currentFilter);
        }

        if (state.searchQuery) {
            const search = `%${state.searchQuery}%`;
            // Search title OR author
            query = query.or(`title.ilike.${search},author.ilike.${search},description.ilike.${search}`);
        }

        // Sorting
        if (state.sortBy === 'date_desc') {
            query = query.order('created_at', { ascending: false });
        } else if (state.sortBy === 'date_asc') {
            query = query.order('created_at', { ascending: true });
        } else if (state.sortBy === 'title_asc') {
            query = query.order('title', { ascending: true });
        } else if (state.sortBy === 'title_desc') {
            query = query.order('title', { ascending: false });
        } else if (state.sortBy === 'author_asc') {
            query = query.order('author', { ascending: true });
        } else if (state.sortBy === 'popular') {
            query = query.order('views', { ascending: false });
        } else {
            query = query.order('created_at', { ascending: false });
        }

        const { data, error, count } = await query.range(start, end);

        if (error) throw error;

        state.books = data || [];
        state.filteredBooks = data || [];
        state.totalBooks = count || (state.books.length);
        state.totalPages = Math.max(1, Math.ceil((state.totalBooks || 0) / state.booksPerPage));

        renderBooks();
        renderRecentBooks();

    } catch (error) {
        console.error('Error loading books:', error);
        showToast('Failed to load books', 'error');
        loadDemoBooks();
    } finally {
        if (elements.loadingState) elements.loadingState.classList.add('hidden');
    }
}

async function loadCategories() {
    try {
        const { data, error } = await supabase.from('books').select('category');
        if (error) throw error;

        const categories = Array.from(new Set((data || []).map(r => r.category).filter(Boolean)));
        state.categories = ['all', ...categories];
        renderCategoryFilters();

    } catch (error) {
        console.error('Error loading categories:', error);
        state.categories = ['all', 'Fiction', 'Non-Fiction', 'Biography', 'Academic'];
        renderCategoryFilters();
    }
}

async function loadFeedback() {
    try {
        const { data, error } = await supabase.from('feedback').select('*').order('created_at', { ascending: false }).limit(5);
        if (error) throw error;
        state.feedbackList = data || [];
        renderFeedbackStatus();
    } catch (error) {
        console.error('Error loading feedback:', error);
        state.feedbackList = [];
        renderFeedbackStatus();
    }
}

// Book Functions
function renderCategoryFilters() {
    if (!elements.categoryFilters) return;
    
    elements.categoryFilters.innerHTML = '';
    
    state.categories.forEach(category => {
        const button = document.createElement('button');
        button.className = `filter-btn ${category === 'all' ? 'active' : ''}`;
        button.textContent = category === 'all' ? 'All Books' : category;
        button.dataset.category = category;
        
        button.addEventListener('click', () => {
            // Update active filter button
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            button.classList.add('active');
            
            // Update state and filter books
            state.currentFilter = category;
            state.currentPageNum = 1;
            filterBooks();
        });
        
        elements.categoryFilters.appendChild(button);
    });
}

function handleSearch(e) {
    state.searchQuery = e.target.value.trim();
    state.currentPageNum = 1;
    
    if (elements.searchClear) {
        elements.searchClear.style.display = state.searchQuery ? 'block' : 'none';
    }
    
    filterBooks();
}

function clearSearch() {
    if (elements.searchInput) elements.searchInput.value = '';
    state.searchQuery = '';
    if (elements.searchClear) elements.searchClear.style.display = 'none';
    state.currentPageNum = 1;
    filterBooks();
}

function handleSortChange(e) {
    state.sortBy = e.target.value;
    state.currentPageNum = 1;
    filterBooks();
}

function resetAllFilters() {
    if (elements.searchInput) elements.searchInput.value = '';
    state.searchQuery = '';
    if (elements.searchClear) elements.searchClear.style.display = 'none';
    
    if (elements.sortSelect) elements.sortSelect.value = 'date_desc';
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === 'all') btn.classList.add('active');
    });
    
    state.currentFilter = 'all';
    state.sortBy = 'date_desc';
    state.currentPageNum = 1;
    filterBooks();
}

async function filterBooks() {
    // Re-use loadBooks which applies current filters from state
    await loadBooks();
}

function renderBooks() {
    if (!elements.booksGrid) return;
    
    const startIndex = (state.currentPageNum - 1) * state.booksPerPage;
    const endIndex = startIndex + state.booksPerPage;
    const booksToShow = state.filteredBooks.slice(startIndex, endIndex);
    
    elements.booksGrid.innerHTML = '';
    
    if (booksToShow.length === 0) {
        if (elements.emptyState) elements.emptyState.classList.remove('hidden');
        if (elements.pagination) elements.pagination.classList.add('hidden');
        return;
    }
    
    if (elements.emptyState) elements.emptyState.classList.add('hidden');
    if (elements.pagination) elements.pagination.classList.remove('hidden');
    
    booksToShow.forEach(book => {
        const bookCard = createBookCard(book);
        elements.booksGrid.appendChild(bookCard);
    });
    
    renderPagination();
}

function renderRecentBooks() {
    if (!elements.recentBooksGrid) return;
    
    const recentBooks = [...state.books]
        .sort((a, b) => new Date(b.created_at || b.upload_date) - new Date(a.created_at || a.upload_date))
        .slice(0, 6);
    
    elements.recentBooksGrid.innerHTML = '';
    
    recentBooks.forEach(book => {
        const bookCard = createBookCard(book);
        elements.recentBooksGrid.appendChild(bookCard);
    });
}

function createBookCard(book) {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.dataset.id = book.id;
    
    const uploadDate = new Date(book.created_at || book.upload_date);
    const formattedDate = uploadDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    const isNew = (Date.now() - uploadDate.getTime()) < 7 * 24 * 60 * 60 * 1000;
    
    card.innerHTML = `
        <div class="book-cover">
            ${book.cover_url ? 
                `<img src="${book.cover_url}" alt="${book.title}" loading="lazy">` : 
                `<i class="fas fa-book"></i>`
            }
            ${isNew ? '<div class="book-badge">New</div>' : ''}
        </div>
        <div class="book-content">
            <h3 class="book-title">${book.title}</h3>
            <p class="book-author">${book.author}</p>
            <div class="book-meta">
                <span>${book.year}</span>
                <span>${book.pages} pages</span>
                <span>${(book.views || 0).toLocaleString()} views</span>
            </div>
            <div class="book-category">${book.category}</div>
            <p class="book-description">${(book.description || '').substring(0, 100)}...</p>
            <div class="book-actions">
                <button class="book-action-btn primary" data-action="read" data-id="${book.id}">
                    <i class="fas fa-eye"></i> Read
                </button>
                <button class="book-action-btn secondary" data-action="download" data-id="${book.id}">
                    <i class="fas fa-download"></i> Download
                </button>
            </div>
        </div>
    `;
    
    card.querySelector('[data-action="read"]')?.addEventListener('click', () => openBookReader(book.id));
    card.querySelector('[data-action="download"]')?.addEventListener('click', () => downloadBook(book.id));
    
    return card;
}

function renderPagination() {
    if (!elements.pagination) return;
    
    const totalPages = state.totalPages;
    elements.pagination.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // Previous button
    const prevButton = document.createElement('button');
    prevButton.className = 'page-btn';
    prevButton.innerHTML = '<i class="fas fa-chevron-left"></i>';
    prevButton.disabled = state.currentPageNum === 1;
    prevButton.addEventListener('click', () => {
        if (state.currentPageNum > 1) {
            state.currentPageNum--;
            filterBooks();
            window.scrollTo({ top: elements.booksGrid?.offsetTop - 100 || 0, behavior: 'smooth' });
        }
    });
    elements.pagination.appendChild(prevButton);
    
    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, state.currentPageNum - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const pageButton = document.createElement('button');
        pageButton.className = `page-btn ${i === state.currentPageNum ? 'active' : ''}`;
        pageButton.textContent = i;
        pageButton.addEventListener('click', () => {
            state.currentPageNum = i;
            filterBooks();
            window.scrollTo({ top: elements.booksGrid?.offsetTop - 100 || 0, behavior: 'smooth' });
        });
        elements.pagination.appendChild(pageButton);
    }
    
    // Next button
    const nextButton = document.createElement('button');
    nextButton.className = 'page-btn';
    nextButton.innerHTML = '<i class="fas fa-chevron-right"></i>';
    nextButton.disabled = state.currentPageNum === totalPages;
    nextButton.addEventListener('click', () => {
        if (state.currentPageNum < totalPages) {
            state.currentPageNum++;
            filterBooks();
            window.scrollTo({ top: elements.booksGrid?.offsetTop - 100 || 0, behavior: 'smooth' });
        }
    });
    elements.pagination.appendChild(nextButton);
}

async function openBookReader(bookId) {
    try {
        const { data: book, error } = await supabase.from('books').select('*').eq('id', bookId).maybeSingle();
        if (error) throw error;

        if (book && book.file_url) {
            window.open(book.file_url, '_blank');
            showToast(`Opening "${book.title}"...`, 'info');
        } else {
            showToast('Book file not available', 'error');
        }
    } catch (error) {
        console.error('Error opening book:', error);
        showToast('Failed to open book', 'error');
    }
}

async function downloadBook(bookId) {
    try {
        const { data: book, error } = await supabase.from('books').select('*').eq('id', bookId).maybeSingle();
        if (error) throw error;

        if (book && book.file_url) {
            const link = document.createElement('a');
            link.href = book.file_url;
            link.download = book.filename || `${book.title.replace(/\s+/g, '-')}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast(`Downloading "${book.title}"...`, 'success');
        } else {
            showToast('Book file not available for download', 'error');
        }
    } catch (error) {
        console.error('Error downloading book:', error);
        showToast('Failed to download book', 'error');
    }
}

// Upload Functions
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
        showToast('Only PDF files are allowed', 'error');
        e.target.value = '';
        return;
    }
    
    const maxSize = 50 * 1024 * 1024; // allow up to 50MB
    if (file.size > maxSize) {
        showToast('File size must be less than 20MB', 'error');
        e.target.value = '';
        return;
    }
    
    if (elements.fileInfo) {
        elements.fileInfo.innerHTML = `
            <p><strong>Selected:</strong> ${file.name}</p>
            <p><strong>Size:</strong> ${formatFileSize(file.size)}</p>
            <p><strong>Type:</strong> PDF</p>
        `;
    }
}

function handleCoverSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
        showToast('Only JPG and PNG images are allowed', 'error');
        e.target.value = '';
        return;
    }
    
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
        showToast('Image size must be less than 5MB', 'error');
        e.target.value = '';
        return;
    }
    
    if (elements.coverInfo) {
        elements.coverInfo.innerHTML = `
            <p><strong>Selected:</strong> ${file.name}</p>
            <p><strong>Size:</strong> ${formatFileSize(file.size)}</p>
            <p><strong>Type:</strong> ${file.type.split('/')[1].toUpperCase()}</p>
        `;
    }
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

async function handleBookUpload(e) {
    e.preventDefault();
    
    if (!state.currentUser) {
        // Authentication removed: allow anonymous uploads (will be marked as 'pending')
        // uploader metadata will be empty when not signed in.
    }
    
    const formData = new FormData(e.target);
    const bookFile = elements.bookFile.files[0];
    
    if (!bookFile) {
        showToast('Please select a PDF file to upload', 'error');
        return;
    }

    // Prepare metadata
    const title = formData.get('title');
    const author = formData.get('author');
    const category = formData.get('category');
    const year = formData.get('year') || null;
    const description = formData.get('description');

    const coverFile = elements.bookCover.files[0];

    if (elements.submitUploadBtn) {
        elements.submitUploadBtn.disabled = true;
        elements.submitUploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
    }

    try {
        // Upload book file
        const timestamp = Date.now();
        const safeTitle = title ? title.replace(/\s+/g, '-').toLowerCase() : 'book';
        const uploaderId = state.currentUser?.id || 'anon';
        const bookPath = `${uploaderId}/${timestamp}-${safeTitle}-${bookFile.name}`;

        const { data: uploadData, error: uploadError } = await supabase.storage.from('book-files').upload(bookPath, bookFile);
        if (uploadError) throw uploadError;

        // Get public URL for book file
        const { data: publicData } = supabase.storage.from('book-files').getPublicUrl(bookPath);
        const fileUrl = publicData?.publicUrl || '';

        let coverUrl = null;
        if (coverFile) {
            const coverPath = `${uploaderId}/${timestamp}-cover-${coverFile.name}`;
            const { error: coverError } = await supabase.storage.from('book-files').upload(coverPath, coverFile);
            if (coverError) throw coverError;
            const { data: coverPublic } = supabase.storage.from('book-files').getPublicUrl(coverPath);
            coverUrl = coverPublic?.publicUrl || null;
        }

        // Insert metadata into books table
        const insert = {
            title,
            author,
            category,
            year: year ? parseInt(year, 10) : null,
            description,
            filename: bookFile.name,
            file_url: fileUrl,
            cover_url: coverUrl,
            uploader_email: state.currentUser?.email || null,
            status: 'pending'
        };

        const { error: insertError } = await supabase.from('books').insert(insert);
        if (insertError) throw insertError;

        e.target.reset();
        if (elements.fileInfo) elements.fileInfo.innerHTML = '';
        if (elements.coverInfo) elements.coverInfo.innerHTML = '';

        showToast('Book uploaded successfully! It will appear after review.', 'success');
        await loadBooks();
        updateStats();
        navigateToPage('books');

    } catch (error) {
        console.error('Upload error:', error);
        showToast(error.message || 'Failed to upload book', 'error');
    } finally {
        if (elements.submitUploadBtn) {
            elements.submitUploadBtn.disabled = false;
            elements.submitUploadBtn.innerHTML = '<i class="fas fa-upload"></i> Upload Book';
        }
    }
}

// Feedback Functions
async function handleFeedbackSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const feedbackData = {
        category: formData.get('category'),
        subject: formData.get('subject'),
        details: formData.get('details'),
        email: formData.get('email'),
        priority: formData.get('priority') || 'medium'
    };
    
    try {
        const { error } = await supabase.from('feedback').insert(feedbackData);
        if (error) throw error;

        e.target.reset();
        await loadFeedback();
        showToast('Feedback submitted successfully!', 'success');
    } catch (error) {
        console.error('Feedback error:', error);
        showToast(error.message || 'Failed to submit feedback', 'error');
    }
}

function renderFeedbackStatus() {
    if (!elements.feedbackStatusList) return;
    
    const recentFeedback = state.feedbackList.slice(0, 5);
    elements.feedbackStatusList.innerHTML = '';
    
    if (recentFeedback.length === 0) {
        elements.feedbackStatusList.innerHTML = '<p class="text-center">No feedback submitted yet.</p>';
        return;
    }
    
    recentFeedback.forEach(feedback => {
        const statusItem = document.createElement('div');
        statusItem.className = 'status-item';
        
        const categoryMap = {
            'missing_book': 'Missing Book',
            'bug_report': 'Bug Report',
            'feature_request': 'Feature Request',
            'content_issue': 'Content Issue',
            'upload_problem': 'Upload Problem',
            'general_feedback': 'General Feedback'
        };
        
        const date = new Date(feedback.created_at || feedback.submitted_date);
        const formattedDate = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        statusItem.innerHTML = `
            <div>
                <h4>${feedback.subject}</h4>
                <div class="status-category">${categoryMap[feedback.category] || feedback.category}</div>
                <div class="status-date">${formattedDate}</div>
            </div>
            <div class="status-badge">${feedback.status || 'New'}</div>
        `;
        
        elements.feedbackStatusList.appendChild(statusItem);
    });
}

// Stats Functions
function updateStats() {
    if (elements.totalBooks) {
        elements.totalBooks.textContent = state.totalBooks.toLocaleString();
    }
    
    const authors = new Set(state.books.map(book => book.author));
    if (elements.totalAuthors) {
        elements.totalAuthors.textContent = authors.size;
    }
    
    if (elements.totalUploads) {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthlyUploads = state.books.filter(book => {
            const uploadDate = new Date(book.created_at || book.upload_date);
            return uploadDate.getMonth() === currentMonth && 
                   uploadDate.getFullYear() === currentYear;
        }).length;
        elements.totalUploads.textContent = monthlyUploads;
    }
    
    if (elements.activeUsers) {
        // This would come from your analytics in production
        elements.activeUsers.textContent = '1,000+';
    }
}

// Utility Functions
function handleScroll() {
    if (!elements.backToTop) return;
    if (window.scrollY > 300) {
        elements.backToTop.classList.add('visible');
    } else {
        elements.backToTop.classList.remove('visible');
    }
}

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Toast Notification System
function showToast(message, type = 'info') {
    if (!elements.toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
    
    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <div class="toast-content">
            <div class="toast-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    elements.toastContainer.appendChild(toast);
    
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.remove();
    });
    
    setTimeout(() => {
        if (toast.parentNode) {
            toast.remove();
        }
    }, 5000);
}

// Demo data fallback
function loadDemoBooks() {
    state.books = [
        {
            id: 1,
            title: "Weep Not, Child",
            author: "Ngũgĩ wa Thiong'o",
            category: "Fiction",
            year: 1964,
            pages: 136,
            description: "Ngũgĩ wa Thiong'o's powerful first novel captures the dream of one young man to get an education during the turbulent years of the Mau Mau uprising in Kenya.",
            filename: "weep-not-child.pdf",
            created_at: "2023-10-15",
            uploader_email: "admin@kenyabookhub.org",
            views: 1247,
            downloads: 543
        }
    ];
    
    state.filteredBooks = [...state.books];
    state.totalBooks = state.books.length;
    state.totalPages = Math.ceil(state.books.length / state.booksPerPage);
    
    renderBooks();
    renderRecentBooks();
}

// Initialize app
document.addEventListener('DOMContentLoaded', initApp);
window.addEventListener('hashchange', updatePage);