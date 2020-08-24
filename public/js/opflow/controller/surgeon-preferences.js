/**
 * /flow.html page.
 */
define([
    'jquery',
    'handlebars',
    'select2',
    'opflow/controller/surgeon-preferences-partial',
], function (
    $,
    hbr,
        select2,
    surgeonPreferencesPartial,
) {

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {
            var cardId = window.getParameterByName('cardId');
        
            surgeonPreferencesPartial.init(cardId);
        };

        // Initialize the page.
        init();

        // Public API
        return {};
});