/**
 * /cards.html page.
 */
define(['jquery', 'opflow/model/cards'], function($, cards) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {
        console.log('cards.js initialization');
        console.log($);
        console.log(cards.new());
        cards.find();
    };


    // Initialize the page.
    init();

    // Public API
    return {};
});