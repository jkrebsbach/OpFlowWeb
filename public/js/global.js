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
        jqueryValidate: '../vendor/jquery-validation/dist/jquery.validate',
        signalr_core: '../vendor/signalr/jquery.signalR-2.3.0.min',
        signalr_hubs: '../vendor/signalr/hubs',
        moment:'../vendor/moment/min/moment-with-locales.min',
        datepicker:'../vendor/eonasdan-bootstrap-datetimepicker/build/js/bootstrap-datetimepicker.min',
        handlebars: '../vendor/handlebars/handlebars',
        lodash: '../vendor/lodash/lodash.min',
        select2: '../vendor/select2/dist/js/select2',
        chartjs: '../vendor/chart.js/dist/chart.min',
        d3: '../vendor/d3/d3.min',
        venn: '../vendor/venn/venn.min',
        lightbox: '../vendor/lightbox/js/lightbox.min',
        text: '../vendor/text/text',
        downloadjs: '../vendor/download.js/download',
        bootstrap: '../vendor/bootstrap/dist/js/bootstrap',
        slider: '../vendor/seiyria-bootstrap-slider/dist/bootstrap-slider.min'
    },
    urlArgs: 'v=1.163',
    shim: {
        bootstrap: { deps: ['jquery'] },
        venn: { deps: ['d3'] },
        signalr_core: { deps: ['jquery'], exports: '$.connection' },
        signalr_hubs: { deps: ['signalr_core'] }
    }
});

// Start the main app logic.
requirejs(['jquery',
    'handlebars',
    'bootstrap',
    'moment',
    'deployment',
    'text!opflow/view/partials/app-navbar-template.html'],
    function ($, hbr, bs, moment, deployment, navigationTemplate) {

    var loginPage = '/index.html';

    // Global initialization
    var init = function() {
        try {
            OpFlow.AuthorizedUser = JSON.parse(localStorage.current_user);
        } catch (ex) {
            // ignore issues
        }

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
            return new hbr.SafeString(window.getStaffRoleNameByStaffRoleId(roleId));
        });

        hbr.registerHelper('roleColor', function (roleId) {
            return new hbr.SafeString(window.APP_ROLE_COLORS[roleId]);
        });

        /**
         * Handlebars helper to find the name of the user having the given role
         * from a list of users.
         */
        hbr.registerHelper('usersByRoleDescription', function (roleDescription) {
            var result = '';
            var strDelim = '';
            for (var i = 0; i < this.length; i++) {
                var user = this[i];
                if (user.RoleDescription == roleDescription) {
                    result += strDelim + user.FirstName + ' ' + user.LastName
                        + '<em class="icon-close remove-sign user-remove-sign" data-user-id="' + user.UserID + '"></em>';
                    strDelim = '<br />';
                }
            }
            if (result == '')
                return 'Unassigned';
            return new hbr.SafeString(result);
        });

        /**
         * Renders the block only if the provided role description is NOT in the hard-coded list of
         * default role descriptions.
         */
        hbr.registerHelper('ifNotDefaultRole', function (roleDescription, options) {
            var whichDefaultRole = $.inArray(roleDescription, [
                'Circulator',
                'Surgical Tech',
                'CRNA',
                'Representative'
            ]);

            // Only render the block if the provided roleDescription is NOT in the list of default roles.
            if (whichDefaultRole == -1) {
                return options.fn(this);
            }
        });

        hbr.registerHelper('formatNumber',
            function (number, decimals) {
                if (number == null)
                    return '';

                var decimal = new Number(number);
                return decimal.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
            });

        hbr.registerHelper('formatDate',
            function (datetime, format) {
                if (datetime == null)
                    return '';

                var currentDate = moment(datetime);
                return currentDate.format(format);
            });

        hbr.registerHelper('formatTime',
            function (datetime, format) {
                if (datetime == null)
                    return '';

                var currentDate = moment(datetime, 'HH:mm:ss');
                return currentDate.format(format);
            });

        // Global back button
        $('#app-back-button').on('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            window.history.go(-1);
        });

        $('#page-topnav').on('click', '#sign-out-button',
            function (e) {
                // Clear the access token from local storage
                localStorage.access_token = null;
                localStorage.current_user = null;

                // Redirect to login page
                window.location = loginPage;
        });

        // If we are on sign-on page, no further action needed
        if (window.location.pathname.indexOf(loginPage) >= 0)
            return;

        // If there is no authenticated user, return to sign on page
        if (localStorage.access_token == null || localStorage.access_token == 'null') {
            window.location = loginPage;
            return;
        }

        loadUser(OpFlow.AuthorizedUser);
    
        // Enable submenus on the global navigation menu
        $('#page-topnav').on('click', '.dropdown-menu a.dropdown-toggle', function(e) {
            if (!$(this).next().hasClass('show')) {
                $(this).parents('.dropdown-menu').first().find('.show').removeClass("show");
            }
            var $subMenu = $(this).next(".dropdown-menu");
            $subMenu.toggleClass('show');

            $(this).parents('li.nav-item.dropdown.show').on('hidden.bs.dropdown', function(e) {
                $('.dropdown-submenu .show').removeClass("show");
            });
            return false;
        });

        // Collapse expanded main nav menu items when the main nav menu goes away
        $('.dropdown').on('hide.bs.dropdown', function () {
            $(this).find('ul').removeClass('show');
        });
    };

    var loadUser = function (currentUser) {
        currentUser.IsInternal = currentUser.RoleType == 'Internal';
        currentUser.IsAdmin = (currentUser.RoleType == 'Admin' || currentUser.IsInternal);
        currentUser.IsSales = (currentUser.RoleType == 'Sales' || currentUser.IsInternal);
        currentUser.IsCardUser = // Surgeon, PA, or Admin
            (currentUser.RoleID == 1 || currentUser.RoleID == 5 || currentUser.IsAdmin);
        currentUser.IsVendorRep = (currentUser.Vendor == true);
        
        // Setup navigation bar per user permissions
        var context =
        {
            PageName: $('#page-topnav').data('page'),
            UserName: (currentUser.Title || '') + ' ' + (currentUser.LastName || ''),
            LocationName: currentUser.LocationName,
            IsAdmin: currentUser.IsAdmin,
            IsInternal: currentUser.IsInternal,
            IsCardUser: currentUser.IsCardUser,
            IsSales: currentUser.IsSales,
            IsVendorRep: currentUser.IsVendorRep
        };

        var compiledNavigationTemplate = hbr.compile(navigationTemplate);
        $('#page-topnav').html(compiledNavigationTemplate(context));

        // Check for element decoration indicating a restricted page
        if (!currentUser.IsInternal && $('.opflow-restricted-page').length > 0) {
            window.location = '/Home.html';
        }
        if (!currentUser.IsAdmin && $('.admin-restricted-page').length > 0) {
            window.location = '/Home.html';
        }
        if (!currentUser.IsVendorRep && $('.vendor-restricted-page').length > 0) {
            window.location = '/Home.html';
        }
        if (!currentUser.IsSales && $('.sales-restricted-page').length > 0) {
            window.location = '/Home.html';
        }
        if (!currentUser.IsCardUser && $('.card-user-retricted-page').length > 0) {
            window.location = '/Home.html';
        }
    };

    init();
});