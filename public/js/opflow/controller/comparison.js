/**
 * /cards.html page.
 */
define([
    'jquery',
    'handlebars',
    'opflow/controller/card-comparison-partials/card-selector',
    'opflow/controller/card-comparison-partials/card-comparator'
], function(
    $,
    hbr,
    cardSelectorController,
    cardComparatorController
    ) {


    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Instantiate and render the two card selector objects.
        var cardASelectorController = new cardSelectorController.newInstance($('#card-1-selector-target'), 1);
        var cardBSelectorController = new cardSelectorController.newInstance($('#card-2-selector-target'), 2);
        cardASelectorController.renderTemplate();
        cardBSelectorController.renderTemplate();

        var cardAComparatorController = new cardComparatorController.newInstance($('#card-1-comparator-target'));
        var cardBComparatorController = new cardComparatorController.newInstance($('#card-2-comparator-target'));
        cardAComparatorController.renderTemplate();
        cardBComparatorController.renderTemplate();
    };

    init();

    // Public API
    return {};

});