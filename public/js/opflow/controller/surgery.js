/**
 * /surgery.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'handlebars',
    'text!opflow/view/surgery/app-content-header.html'
], function($, cards, hbr, headerTemplate) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeaderTemplate = hbr.compile(headerTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeaderTemplate);

    };

    // Initialize the page.
    init();

    // Public API
    return {};
});