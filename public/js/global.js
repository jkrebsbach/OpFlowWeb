// Configure require.js
requirejs.config({
    baseUrl: 'js',
    paths: {
        jquery: '../vendor/jquery/dist/jquery',
        jqueryUi: '../vendor/jquery-ui',
        handlebars: '../vendor/handlebars/handlebars',
        text: 'vendor/text/text',
        bootstrap: '../vendor/bootstrap/dist/js/bootstrap'
    },
    shim: {
        bootstrap: { deps: ['jquery']}
    }
});

// Start the main app logic.
requirejs(['jquery', 'handlebars', 'bootstrap'], function($, hbr, bs) {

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