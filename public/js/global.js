OpFlow.ApiBaseUrl = 'https://opflowservice.azurewebsites.net';

OpFlow.AuthorizedUser = {
    UserID: null,
    RoleID: null,
    ProviderID: null,
    LocationID: null,
    Initials: '',
    FirstName: '',
    LastName: '',
    Email: '',
    Title: ''
};

// Configure require.js
requirejs.config({
    baseUrl: 'js',
    paths: {
        jquery: '../vendor/jquery/dist/jquery',
        jqueryUi: '../vendor/jquery-ui',
        handlebars: '../vendor/handlebars/handlebars',
        lodash: '../vendor/lodash/lodash.min',
        text: 'vendor/text/text',
        bootstrap: '../vendor/bootstrap/dist/js/bootstrap',
        slider: '../vendor/seiyria-bootstrap-slider/dist/bootstrap-slider.min'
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

        // Get the logged in user
        $.ajax({
            type: 'GET',
            url: OpFlow.ApiBaseUrl + '/api/User/AuthorizedUser',
            dataType: 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success: function(data) {
                OpFlow.AuthorizedUser = data;
                $('#current-user-name').html(data.Title + ' ' + data.FirstName);
            },
            error: function() {}
        });

    };

    init();
});