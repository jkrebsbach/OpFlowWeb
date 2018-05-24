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

        var $cardAFlowSelect = $('#card-a-flow');
        $cardAFlowSelect.children().each(function() { $(this).remove(); });

        var $cardBFlowSelect = $('#card-b-flow');
        $cardBFlowSelect.children().each(function() { $(this).remove(); });

        if (a.getId() == null || b.getId() == null) {
            return;
        }

        // Re-populate the card items for both cards.
        $('#equipment-items-target').html(compiledItemsTemplate({ itemType: 'Equipment', items: _diffByType('EQUIPMENT')}));
        $('#instrument-items-target').html(compiledItemsTemplate({ itemType: 'Instrument', items: _diffByType('INSTRUMENT')}));
        $('#supply-items-target').html(compiledItemsTemplate({ itemType: 'Supply', items: _diffByType('SUPPLY')}));
        $('#medication-items-target').html(compiledItemsTemplate({ itemType: 'Medication', items: _diffByType('MEDICATION')}));

        // Re-populate the flow list for both cards.
        var cardAFlows = a.getFlows();
        for (var i = 0; i < cardAFlows.length; i++) {
            var $option = $('<option value="' + cardAFlows[i].FlowID + '">' + cardAFlows[i].FlowDescription + '</option>');
            $cardAFlowSelect.append($option);
        }
        $cardAFlowSelect.trigger('flow-selected');
        var cardBFlows = a.getFlows();
        for (var i = 0; i < cardBFlows.length; i++) {
            var $option = $('<option value="' + cardBFlows[i].FlowID + '">' + cardBFlows[i].FlowDescription + '</option>');
            $cardBFlowSelect.append($option);
        }
        $cardBFlowSelect.trigger('flow-selected');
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
            var aOpenQuantity = cardAItems[aCounter].QtyOpen;
            var aHoldQuantity = cardAItems[aCounter].QtyHold;
            var bOpenQuantity = 0;
            var bHoldQuantity = 0;
            var existsInB = false;
            for (var bCounter = 0; bCounter < cardBItems.length; bCounter++) {
                if (cardAItems[aCounter].ItemID == cardBItems[bCounter].ItemID) {
                    existsInB = true;
                    bOpenQuantity = cardBItems[bCounter].QtyOpen;
                    bHoldQuantity = cardBItems[bCounter].QtyHold;
                    break;
                }
            }

            if (aOpenQuantity != bOpenQuantity || aHoldQuantity != bHoldQuantity) {
                var comparisonRow = {
                    itemId: itemId,
                    itemDescription: itemDescription,
                    aCardId: cardAId,
                    bCardId: cardBId,
                    aOpenQuantity: aOpenQuantity,
                    bOpenQuantity: bOpenQuantity,
                    aHoldQuantity: aHoldQuantity,
                    bHoldQuantity: bHoldQuantity,
                    existsInA: true,
                    existsInB: existsInB,
                    showArrowSideA: (!existsInB),
                    showArrowSideB: false,
                    showMatchOpenQty: (existsInB && aOpenQuantity != bOpenQuantity),
                    showMatchHoldQty: (existsInB && aHoldQuantity != bHoldQuantity)
                };
                diff.push(comparisonRow);
            }
        }

        // Find items in Card B that are not in Card A

        for (var bCounter = 0; bCounter < cardBItems.length; bCounter++) {
            var itemId = cardBItems[bCounter].ItemID;
            var itemDescription = cardBItems[bCounter].ItemDescription;
            var aOpenQuantity = 0;
            var bOpenQuantity = cardBItems[bCounter].QtyOpen;
            var aHoldQuantity = 0;
            var bHoldQuantity = cardBItems[bCounter].QtyHold;
            var existsInA = false;
            for (var aCounter = 0; aCounter < cardAItems.length; aCounter++) {
                if (cardBItems[bCounter].ItemID == cardAItems[aCounter].ItemID) {
                    existsInA = true;
                    aOpenQuantity = cardAItems[aCounter].QtyOpen;
                    aHoldQuantity = cardAItems[aCounter].QtyHold;
                    break;
                }
            }

            if (!existsInA && aOpenQuantity != bOpenQuantity && bHoldQuantity != bOpenQuantity) {
                var comparisonRow = {
                    itemId: itemId,
                    itemDescription: itemDescription,
                    aCardId: cardAId,
                    bCardId: cardBId,
                    aOpenQuantity: aOpenQuantity,
                    bOpenQuantity: bOpenQuantity,
                    aHoldQuantity: aHoldQuantity,
                    bHoldQuantity: bHoldQuantity,
                    existsInA: false,
                    existsInB: true,
                    showArrowSideA: false,
                    showArrowSideB: true,
                    showMatchOpenQty: false,
                    showMatchHoldQty: false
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
            console.log('Loading Card A: ' + cardId);
            a.load(cardId, _refresh);
        },

        /**
         * Load a card into the comparator
         * @param cardId
         */
        loadCardB: function(cardId) {
            console.log('Loading Card B: ' + cardId);
            b.load(cardId, _refresh);
        }
    };
});