/**
 * /cards.html page.
 */
define(['jquery', 'opflow/model/cards'], function($, cards) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {
        console.log('opflow/controller/cards initialization');
        cards.find();
    };


    // Initialize the page.
    init();

    // Public API
    return {};
});