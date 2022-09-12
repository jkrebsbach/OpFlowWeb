/**
 * /card-selector.html page.
 */
define([
    'jquery',
    'handlebars',
    'text!opflow/view/card-comparison/card-selector.html',
    'opflow/model/specialty',
    'opflow/model/users',
    'opflow/model/cards',
    'opflow/model/card-comparator/comparator'
], function(
    $,
    hbr,
    cardSelectorTemplate,
    specialty,
    users,
    cards,
    comparator
    ) {

    /**
     * Common members for all card selectors
     */

    // Compiled handlebars template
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

            /**
             * Initialize the card selector instance.
             * @private
             */
            var _init = function() {
                // Load the surgeons having the default specialty on page load.
                _refreshSurgeonsDropdown($container.find('.selector-specialty').first().val());

                // Event handler for specialty dropdown
                $container.on('change', '.selector-specialty', function(e) {
                    e.preventDefault();
                    _refreshSurgeonsDropdown($(this).val());
                });

                // Event handler for surgeon dropdown
                $container.on('change', '.selector-surgeon', function(e) {
                    e.preventDefault();
                    _refreshCardsDropdown($(this).val());
                });

                // Event handler for select card dropdown
                $container.on('change', '.selector-card', function(e) {
                    e.preventDefault();
                    if ($container.data('card-side') == 'a') {
                        comparator.loadCardA($(this).val());
                    } else {
                        comparator.loadCardB($(this).val());
                    }
                });
            };

            /**
             * Refresh the Surgeons dropdown for the specialty
             * @param specialtyId
             * @private
             */
            var _refreshSurgeonsDropdown = function(specialtyId) {

                var $surgeonSelector = $container.find('.selector-surgeon');

                // Empty the current list
                $surgeonSelector.children().each(function() {
                    $(this).remove();
                });

                // Load surgeons for the selected specialty from the API
                users.searchUsersByOption(null, null, specialtyId, function(surgeons) {
                    $.each(surgeons, function() {
                        var $option = $('<option value="' + this.UserID + '">' + this.LastName + ', ' + this.FirstName + '</option>');
                        $surgeonSelector.append($option);
                    });
                    _refreshCardsDropdown($surgeonSelector.val());
                });
            };

            /**
             * Refresh the Cards dropdown for the provided user.
             * @param userId
             * @private
             */
            var _refreshCardsDropdown = function(userId) {

                var $cardsSelector = $container.find('.selector-card');

                // Empty the current list
                $cardsSelector.children().each(function() {
                    $(this).remove();
                });

                // Load cards for the specified user from the API
                cards.search(null,userId, null, null, null, function(cardsForSurgeon) {
                    $.each(cardsForSurgeon, function() {
                        var $option = $('<option value="' + this.CardID + '">' + this.CardDescription + '</option>');
                        $cardsSelector.append($option);
                    });

                    // Trigger the "card-selected" event on this card selector
                    $cardsSelector.trigger('card-selected');
                });
            };

            // Public API for an instance of a card selector

            return {
                renderTemplate: function() {

                    specialty.get(function(specialties) {
                        $container.html(compiledTemplate({ cardNumber: cardNumber, specialties: specialties}));
                        _init();
                    });
                }
            };
        }
    };
});