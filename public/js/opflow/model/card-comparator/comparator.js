define([
    'jquery',
    'handlebars',
    'opflow/model/card-comparator/card',
    'text!opflow/view/card-comparison/items.html'
], function (
    $,
    hbr,
    card,
    itemsTemplate
    ) {

    // Common members for all card comparators

    // Card A
    var a = card.newInstance();

    // Card B
    var b = card.newInstance();

    // Items template
    var compiledItemsTemplate = hbr.compile(itemsTemplate);

    /**
     * Refresh the comparison
     * @private
     */
    var _refresh = function() {

        if (a.getId() == null || b.getId() == null) {
            return;
        }

        $('#equipment-items-target').html(compiledItemsTemplate({ itemType: 'Equipment', items: _diffByType('EQUIPMENT')}));
        $('#instrument-items-target').html(compiledItemsTemplate({ itemType: 'Instrument', items: _diffByType('INSTRUMENT')}));
        $('#supply-items-target').html(compiledItemsTemplate({ itemType: 'Supply', items: _diffByType('SUPPLY')}));
        $('#medication-items-target').html(compiledItemsTemplate({ itemType: 'Medication', items: _diffByType('MEDICATION')}));
    };


    /**
     * Diff items having the specified type
     * @param itemType
     * @private
     */
    var _diffByType = function(itemType) {
        var cardAItems = a.getItemsByType(itemType);
        var cardBItems = b.getItemsByType(itemType);

        var diff = [];

        var cardAId = a.getId();

        var cardBId = b.getId();

        // Compare Card A with Card B

        for (var aCounter = 0; aCounter < cardAItems.length; aCounter++) {
            var itemId = cardAItems[aCounter].ItemID;
            var itemDescription = cardAItems[aCounter].ItemDescription;
            var aQuantity = cardAItems[aCounter].QtyOpen;
            var bQuantity = 0;
            var existsInB = false;
            for (var bCounter = 0; bCounter < cardBItems.length; bCounter++) {
                if (cardAItems[aCounter].ItemID == cardBItems[bCounter].ItemID) {
                    existsInB = true;
                    bQuantity = cardBItems[bCounter].QtyOpen;
                    break;
                }
            }

            if (aQuantity != bQuantity) {
                var comparisonRow = {
                    itemId: itemId,
                    itemDescription: itemDescription,
                    aCardId: cardAId,
                    bCardId: cardBId,
                    aQuantity: aQuantity,
                    bQuantity: bQuantity,
                    existsInA: true,
                    existsInB: existsInB,
                    showArrowSideA: (!existsInB),
                    showArrowSideB: false,
                    showMatchQty: (existsInB && aQuantity != bQuantity)
                };
                diff.push(comparisonRow);
            }
        }

        // Find items in Card B that are not in Card A

        for (var bCounter = 0; bCounter < cardBItems.length; bCounter++) {
            var itemId = cardBItems[bCounter].ItemID;
            var itemDescription = cardBItems[bCounter].ItemDescription;
            var aQuantity = 0;
            var bQuantity = cardBItems[bCounter].QtyOpen;
            var existsInA = false;
            for (var aCounter = 0; aCounter < cardAItems.length; aCounter++) {
                if (cardBItems[bCounter].ItemID == cardAItems[aCounter].ItemID) {
                    existsInA = true;
                    aQuantity = cardAItems[aCounter].QtyOpen;
                    break;
                }
            }

            if (!existsInA && aQuantity != bQuantity) {
                var comparisonRow = {
                    itemId: itemId,
                    itemDescription: itemDescription,
                    aCardId: cardAId,
                    bCardId: cardBId,
                    aQuantity: aQuantity,
                    bQuantity: bQuantity,
                    existsInA: false,
                    existsInB: true,
                    showArrowSideA: false,
                    showArrowSideB: true,
                    showMatchQty: false
                };

                diff.push(comparisonRow);
            }
        }

        return diff;
    };

    // Public API
    return {

        /**
         * Load a card into the comparator
         * @param cardId
         */
        loadCardA: function(cardId) {
            a.load(cardId, _refresh);
        },

        /**
         * Load a card into the comparator
         * @param cardId
         */
        loadCardB: function(cardId) {
            b.load(cardId, _refresh);
        }
    };
});