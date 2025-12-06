// Admin Navigation Menu Functionality

document.addEventListener('DOMContentLoaded', function () {
    const hamburger = document.querySelector('.hamburger-menu');
    const dropdown = document.querySelector('.admin-dropdown');

    if (!hamburger || !dropdown) return;

    // Toggle menu
    hamburger.addEventListener('click', function (e) {
        e.stopPropagation();
        hamburger.classList.toggle('active');
        dropdown.classList.toggle('active');
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
        if (!dropdown.contains(e.target) && !hamburger.contains(e.target)) {
            hamburger.classList.remove('active');
            dropdown.classList.remove('active');
        }
    });

    // Highlight active page
    const currentPath = window.location.pathname;
    const links = document.querySelectorAll('.admin-dropdown-link:not(.logout)');

    links.forEach(link => {
        const href = link.getAttribute('href');
        if (currentPath.includes(href)) {
            link.classList.add('active');
        }
    });

    // Close menu when clicking a link
    links.forEach(link => {
        link.addEventListener('click', function () {
            hamburger.classList.remove('active');
            dropdown.classList.remove('active');
        });
    });
});
