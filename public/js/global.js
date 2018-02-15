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
requirejs(['jquery', 'handlebars'], function($, hbr) {

    // Global initialization
    var init = function() {

        // Register custom Handlebars helpers\

        /**
         * Create an #ifvalue helper which runs the template if the variable matched the value.
         */
        hbr.registerHelper('ifvalue', function (conditional, options) {
            if (options.hash.value === conditional) {
                return options.fn(this)
            } else {
                return options.inverse(this);
            }
        });

        // Global back button
        $('#app-back-button').on('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            window.history.go(-1);
        });

    };

    init();
});