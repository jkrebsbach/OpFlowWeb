/**
 * /cards.html page.
 */
define([
    'jquery',
    'handlebars',
    'text!opflow/view/card-comparison/card-comparator.html'
], function(
    $,
    hbr,
    cardComparatorTemplate
    ) {

    // Common members for all card comparators

    var compiledTemplate = hbr.compile(cardComparatorTemplate);

    // Public API
    return {

        /**
         * Create a new instance of a Card Selector object and return its public API.
         * @return {Object}
         */
        newInstance: function($theContainer) {

            // Private members for an instance of a card comparator object

            var $container = $theContainer;

            // Public API for an instance of a card comparator object.

            return {

                renderTemplate: function() {
                    $container.html(compiledTemplate({ cardNumber: 1}));
                }

            }
        }
    };
});