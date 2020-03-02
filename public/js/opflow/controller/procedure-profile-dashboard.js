/**
 * /procedure-profiles.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'handlebars',
    'text!opflow/view/procedure-profile/procedure-profile-list.html'
], function ($, cards, hbr, procedureProfileTemplate) {

        var compiledProcedureProfile = hbr.compile(procedureProfileTemplate);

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

            cards.getProcedureProfiles(function (data) {
                $('#procedure-profile-list').html(compiledProcedureProfile(data));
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