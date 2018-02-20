/**
 * /cards.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'handlebars',
    'text!opflow/view/card/app-content-header.html',
    'text!opflow/view/card/tabs.html'
], function($, cards, hbr, headerTemplate, tabsTemplate) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeaderTemplate = hbr.compile(headerTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeaderTemplate);

        // Get surgery items for this card
        cards.getSurgeryItems(1, function(data) {
            var context = { items: data };


            var compiledCardTemplate = hbr.compile(tabsTemplate);
            $('#tabs-target').html(compiledCardTemplate(context));
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});