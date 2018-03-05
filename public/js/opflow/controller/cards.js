/**
 * /cards.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'opflow/model/bundles',
    'handlebars',
    'text!opflow/view/card/app-content-header.html',
    'text!opflow/view/card/tabs.html'
], function($, cards, bundles, hbr, headerTemplate, tabsTemplate) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeaderTemplate = hbr.compile(headerTemplate);

        // Get surgery items for this card
        cards.getSurgeryItems(1, function(data) {
            var context = {items: data};
            var compiledCardTemplate = hbr.compile(tabsTemplate);
            $('#tabs-target').html(compiledCardTemplate(context));
        });

        // Get all data for the page header - this requires multiple requests.  Callback fun!

        // Get surgeons associated with the card


        cards.get(1, function(cardData) {

            cards.getUsers(1, 1, 1, 1, function(cardUsers) {

               bundles.findBySpecialtyId(4, function(bundles) {
                   var context = {
                       cardData: cardData[0],
                       cardUsers: cardUsers,
                       bundles: bundles,
                       opflow: OpFlow
                   };

                   // Insert the compiled app-header-template into the DOM.
                   $('#content-app-heading').html(compiledHeaderTemplate(context));

               });
            });
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});