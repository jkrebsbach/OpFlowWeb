/**
 * /cards.html page.
 */
define([
    'jquery',
    'handlebars',
    'text!opflow/view/card-comparison/card-selector.html'
], function(
    $,
    hbr,
    cardSelectorTemplate
    ) {

    // Common members for all card selectors

    var compiledTemplate = hbr.compile(cardSelectorTemplate);

    // Public API
    return {

        /**
         * Create a new instance of a Card Selector object and return its public API.
         * @return {Object}
         */
        newInstance: function($theContainer, theCardNumber) {

            // Private members for an instance of a card selector

            var $container = $theContainer;

            var cardNumber = theCardNumber;

            // Public API for an instance of a card selector

            return {
                renderTemplate: function() {
                    $container.html(compiledTemplate({ cardNumber: cardNumber}));
                }
            }
        }
    };
});