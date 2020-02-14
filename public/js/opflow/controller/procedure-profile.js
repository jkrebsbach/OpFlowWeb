/**
 * /procedure-profile.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'handlebars',
    'text!opflow/view/room/app-content-header.html'
], function ($, cards, hbr, headerTemplate) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function () {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTemplate);
        var context = { opflow: OpFlow };

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(context));
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});