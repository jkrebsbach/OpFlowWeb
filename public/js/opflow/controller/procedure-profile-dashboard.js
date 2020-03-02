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

        // Initialize the page.
        init();

        // Public API
        return {};
});