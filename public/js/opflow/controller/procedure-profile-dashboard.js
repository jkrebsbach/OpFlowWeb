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

            $('#summary-pnl').on('click', '#save-profile-btn', saveProfileDashboard);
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

                $.each($('select.initializable'),
                    function (index, select) {
                        var $select = $(select);
                        $select.val($select.data('original-value'));
                    });
            });
        };

        var navigateProfile = function () {
            location.href = 'procedure-profile.html?procedureProfileId=' + procedureProfileId;
        };

        var saveProfileDashboard = function (e) {
            e.preventDefault();

            var profileCards = new Array();
            var profileTrays = new Array();

            $.each($('#profile-card-pnl').find('.card-select'), function (idx, dom) {
                var cardId = $(dom).val();
                if (cardId != '')
                    profileCards.push(cardId);
            });
            $.each($('#profile-tray-pnl').find('.tray-select'), function (idx, dom) {
                var trayId = $(dom).val();
                if (trayId != '')
                    profileTrays.push(trayId);
            });

            cards.updateProcedureProfileDashboard(procedureProfileId, profileCards, profileTrays, function (data) {
                refreshPage();
            });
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