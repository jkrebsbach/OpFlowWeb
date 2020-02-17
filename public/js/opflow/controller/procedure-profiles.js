/**
 * /procedure-profiles.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'handlebars',
    'text!opflow/view/procedure-profile/procedure-profile-list.html'
], function ($, cards, hbr, procedureProfileTemplate) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function () {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledProcedureProfile = hbr.compile(procedureProfileTemplate);
        var context = { opflow: OpFlow };

        // Insert the compiled app-header-template into the DOM.
        $('#procedure-profile-list').html(compiledProcedureProfile(context));
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});