define([
    'jquery',
    'opflow/model/cards'
], function (
    $,
    cardModel
    ) {

    // Common members for all card comparators



    // Public API
    return {

        /**
         * Create a new instance of a Card object and return its public API.
         * @return {Object}
         */
        newInstance: function() {

            // Private members for an instance of a card comparator object

            var cardId = null;
            var cardDescription = null;

            // Items belonging to this card
            var items = [];

            // Public API for an instance of a card comparator object.

            return {

                /**
                 * Loads a card from the API and executes the success callback function.
                 * @param theCardId
                 * @param successCallback
                 */
                load: function(theCardId, successCallback) {

                    // Clear any old data
                    cardId = null;
                    cardDescription = null;
                    items = [];


                    cardModel.getDetails(theCardId, function(data) {
                        cardId = theCardId;
                        cardDescription = data.CardDescription;
                        items = data.CardItems;
                        successCallback();
                    });
                },

                /**
                 * Returns the items array
                 * @return {Array}
                 */
                getItems: function() {
                    return items;
                },

                /**
                 * Returns all items of the specified type.
                 * @param itemType
                 * @return {Array}
                 */
                getItemsByType: function(itemType) {
                   var includedItems = [];
                    for (var i = 0; i < items.length; i++) {
                        if (items[i].ItemType == itemType) {
                            includedItems.push(items[i]);
                        }
                    }
                    return includedItems;
                },

                /**
                 * Returns the description
                 * @return {*}
                 */
                getDescription: function() {
                    return cardDescription;
                },

                /**
                 * Returns the card id.
                 * @return {*}
                 */
                getId: function() {
                    return cardId;
                }

            }
        }
    };
});