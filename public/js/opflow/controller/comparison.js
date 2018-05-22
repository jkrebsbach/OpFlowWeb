/**
 * /cards.html page.
 */
define([
    'jquery',
    'handlebars',
    'opflow/controller/card-comparison-partials/card-selector',
    'opflow/model/card-comparator/comparator',
    'opflow/model/cards'
], function(
    $,
    hbr,
    cardSelectorController,
    cardComparatorModel,
    cards
    ) {


    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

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

        // Event handler for Update Card Quantity buttons
        $('#card-items-target').on('click', '.update-item-quantity', function(e) {
            updateItemQuantity($(this), e);
        });
    };

    /**
     * Respond to "Update card item quantity" button clicks.
     * @param $button
     * @param e
     */
    var updateItemQuantity = function($button, e) {
        e.preventDefault();

        // Persist changes through the API, then update the display.

    };

    init();

    // Public API
    return {};

});