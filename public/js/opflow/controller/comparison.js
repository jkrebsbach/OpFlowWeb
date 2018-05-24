/**
 * /cards.html page.
 */
define([
    'jquery',
    'handlebars',
    'opflow/controller/card-comparison-partials/card-selector',
    'opflow/model/card-comparator/comparator',
    'opflow/model/cards',
    'opflow/model/card-comparator/flow-comparator'
], function(
    $,
    hbr,
    cardSelectorController,
    cardComparatorModel,
    cards,
    flowComparator
    ) {


    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        var $cardItemsTarget = $('#card-items-target');

        var $selectorTargets = $('.card-selector-target');

        // Instantiate and render the two card selector objects.
        var cardASelectorController = new cardSelectorController.newInstance($('#card-1-selector-target'), 1);
        var cardBSelectorController = new cardSelectorController.newInstance($('#card-2-selector-target'), 2);
        cardASelectorController.renderTemplate();
        cardBSelectorController.renderTemplate();

        // Refresh the card comparator when a new card is selected.
        $selectorTargets.on('change', '.selector-card', function(e) {
            $(this).trigger('card-selected');
        });
        $selectorTargets.on('card-selected', '.selector-card', function(e) {
            var $this = $(this);
            if ($this.closest('.card-selector-target').data('card-side') == 'a') {
                cardComparatorModel.loadCardA($this.val());
            } else {
                cardComparatorModel.loadCardB($this.val());
            }
        });

        // Refreshes the flow comparator when a new flow is selected.
        var $flowSelectors = $('.selector-flow');
        $flowSelectors.on('change', function(e) {
            $(this).trigger('flow-selected');
        });
        $flowSelectors.on('flow-selected', function(e) {
            console.log('flow-selected');
            var $this = $(this);
            if ($this.attr('id') == 'card-a-flow') {
                // Load flow into side A
                flowComparator.loadFlowA($this.val());
            } else {
                // Load flow into side B
                flowComparator.loadFlowB($this.val());
            }
        });


        // Event handler for Update Card Item Open Quantity buttons
        $cardItemsTarget.on('click', '.update-open-quantity', function(e) {
            e.preventDefault();
            var $this = $(this);
            var $row = $this.parent().parent();
            updateOpenQuantity(
                $this.data('card-id'),
                $this.data('item-id'),
                $this.data('quantity'),
                $row.find('.open-quantity.side-' + $this.data('update-side')),
                $this,
                $row.find('.update-open-quantity'),
                $row
            );
        });

        // Event handler for Update Card Item Hold Quantity buttons
        $cardItemsTarget.on('click', '.update-hold-quantity', function(e) {
            e.preventDefault();
            var $this = $(this);
            var $row = $this.parent().parent();
            updateHoldQuantity(
                $this.data('card-id'),
                $this.data('item-id'),
                $this.data('quantity'),
                $row.find('.hold-quantity.side-' + $this.data('update-side')),
                $this,
                $row.find('.update-hold-quantity'),
                $row
            );
        });

        // Event handler to copy an item from one card to another
        $cardItemsTarget.on('click', '.copy-item', function(e) {
            e.preventDefault();
            var $this = $(this);
            var $row = $this.parent().parent();
            addCardItem(
                $this.data('card-id'),
                $this.data('item-id'),
                $this.data('open-quantity'),
                $this.data('hold-quantity'),
                $row,
                $this.data('update-side'),
                $this.data('item-description')
            );
        });
    };

    /**
     * Updates the Hold Quantity for a card item.  Saves changes through the API and updates the user interface.
     * @param cardId
     * @param itemId
     * @param newHoldQuantity
     * @param $elementToUpdate
     * @param $aLinkToRemove
     * @param $bLinkToRemove
     */
    var updateHoldQuantity = function(cardId, itemId, newHoldQuantity, $elementToUpdate, $aLinkToRemove, $bLinkToRemove, $row) {
        // Persist the change to the API
        cards.updateHoldQuantity(cardId, itemId, newHoldQuantity, function(data) {
            $elementToUpdate.text(newHoldQuantity);
            $aLinkToRemove.remove();
            $bLinkToRemove.remove();
            $row.addClass('bg-success-light');
        });
    };

    /**
     * Updates the Open Quantity for a card item.  Saves changes through the API and updates the user interface.
     * @param cardId
     * @param itemId
     * @param newOpenQuantity
     * @param $elementToUpdate
     * @param $aLinkToRemove
     * @param $bLinkToRemove
     * @param $row
     */
    var updateOpenQuantity = function(cardId, itemId, newOpenQuantity, $elementToUpdate, $aLinkToRemove, $bLinkToRemove, $row) {
        // Persist the change to the API
        cards.updateOpenQuantity(cardId, itemId, newOpenQuantity, function(data) {
            $elementToUpdate.text(newOpenQuantity);
            $aLinkToRemove.remove();
            $bLinkToRemove.remove();
            $row.addClass('bg-success-light');
        });
    };

    /**
     * Add an item to a card.
     * @param cardId
     * @param itemId
     * @param openQuantity
     * @param holdQuantity
     * @param $row
     * @param updateSide
     */
    var addCardItem = function(cardId, itemId, openQuantity, holdQuantity, $row, updateSide, itemDescription) {
        cards.addCardItem(cardId, itemId, openQuantity, holdQuantity, function(data) {
            $row.find('.item-description.side-' + updateSide).text(itemDescription);
            $row.find('.open-quantity.side-' + updateSide).text(openQuantity);
            $row.find('.hold-quantity.side-' + updateSide).text(holdQuantity);
            $row.find('.copy-item').remove();
            $row.addClass('bg-success-light');
        });
    };

    init();

    // Public API
    return {};

});