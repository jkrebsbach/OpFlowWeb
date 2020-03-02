/**
 * /procedure-profiles.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'handlebars',
    'text!opflow/view/procedure-profile-dashboard/profile-dashboard.html',
    'text!opflow/view/procedure-profile-dashboard/dashboard-chart.html'
], function ($, cards, hbr, dashboardTemplate, chartTemplate) {

        var compiledDashboard = hbr.compile(dashboardTemplate);
        var compiledChart = hbr.compile(chartTemplate);

        var procedureProfileId = window.getParameterByName('procedureProfileId');

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {
            $('#profile-link-btn').on('click', navigateProfile);

            $('#summary-pnl').on('click', '.add-card', addCard);
            $('#summary-pnl').on('click', '.add-tray', addTray);
            $('#summary-pnl').on('click', '.remove-card', removeCard);
            $('#summary-pnl').on('click', '.remove-tray', removeTray);

            refreshPage();
        };

        var refreshPage = function () {
            cards.getProcedureProfile(procedureProfileId, function (data) {
                $('#summary-pnl').html(compiledDashboard(data));
                $('#chart-pnl').html(compiledChart(data));
            });
        };

        var navigateProfile = function () {
            location.href = 'procedure-profile.html?procedureProfileId=' + procedureProfileId;
        };

        var addCard = function (e) {
            e.preventDefault();

            $('#secondary-card').children().first().clone().appendTo('#profile-card-pnl');
        };

        var addTray = function (e) {
            e.preventDefault();

            $('#secondary-tray').children().first().clone().appendTo('#profile-tray-pnl');
        };

        var removeCard = function (e) {
            e.preventDefault();

            $(this).closest('.profile-card').remove();
        };

        var removeTray = function (e) {
            e.preventDefault();

            $(this).closest('.profile-tray').remove();
        };

        // Initialize the page.
        init();

        // Public API
        return {};
});