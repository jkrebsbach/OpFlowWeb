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

    // TODO: Refactor this to be globally available
    // Register conditional check handlebars helper
    hbr.registerHelper('ifvalue', function (conditional, options) {
        if (options.hash.value === conditional) {
            return options.fn(this)
        } else {
            return options.inverse(this);
        }
    });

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
            var compiledTabsTemplate = hbr.compile(tabsTemplate);
            $('#tabs-target').html(compiledTabsTemplate(context));
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});