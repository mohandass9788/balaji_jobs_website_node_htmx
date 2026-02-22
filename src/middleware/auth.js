const protect = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    // For AJAX/HTMX requests, return 401
    if (req.headers['hx-request']) {
        return res.status(401).send('Please login to continue');
    }
    res.redirect('/login');
};

export { protect };
