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
    var init = function() {

        // Global back button
        $('#app-back-button').on('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            window.history.go(-1);
        });

    };

    init();
});