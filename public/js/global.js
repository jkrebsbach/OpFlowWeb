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
        select2: '../vendor/select2/dist/js/select2',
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
                return options.fn(this);
            } else {
                return options.inverse(this);
            }
        });

        hbr.registerHelper('roleName', function(roleId) {
            var roleName;
            switch (roleId) {
                case 1: roleName = 'Surgeon'; break;
                case 2: roleName = 'Circulator'; break;
                case 3: roleName = 'Scrub Tech'; break;
                case 4: roleName = 'CRNA'; break;
                case 5: roleName = 'PA'; break;
                case 7: roleName = 'Front Desk'; break;
                case 8: roleName = 'Scheduler'; break;
                case 9: roleName = 'Administration'; break;
                case 10: roleName = 'Representative'; break;
                case 11: roleName = 'Anesthesiologist'; break;
                default: roleName = 'Undefined Role'; break;
            }
            return new hbr.SafeString(roleName);
        });

        hbr.registerHelper('formatDate',
            function(datetime, format) {
                var currentDate = moment(datetime);

                return currentDate.format(format);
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