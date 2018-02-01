// Configure require.js
requirejs.config({
    baseUrl: 'js',
    paths: {
        jquery: '../vendor/jquery/dist/jquery'
    }
});

// Start the main app logic.
requirejs(['jquery'], function($) {

    // TODO: Remove this line for production
    localStorage.clear();
});