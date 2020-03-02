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

    /**
     * Initialize the page.
     * @return void
     */
    var init = function () {

        cards.getProcedureProfiles(function (data) {
            $('#procedure-profile-list').html(compiledProcedureProfile(data));
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});