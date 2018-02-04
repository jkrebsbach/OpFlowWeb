// Configure require.js
requirejs.config({
    baseUrl: 'js',
    paths: {
        jquery: '../vendor/jquery/dist/jquery',
        handlebars: '../vendor/handlebars/handlebars',
        text: 'vendor/text/text'
    }
});

// Start the main app logic.
requirejs(['jquery'], function($) {

    // Global initialization
});