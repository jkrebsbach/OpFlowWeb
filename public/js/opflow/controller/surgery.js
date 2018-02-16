/**
 * /surgery.html page.
 */
define([
    'bootstrap',
    'jquery',
    'handlebars',
    'text!opflow/view/surgery/app-content-header.html',
    'text!opflow/view/card-list/app-content-header.html',
    'text!opflow/view/card-list/list.html',
    'opflow/model/cards'
], function(bs, $, hbr, headerTemplate, cardHeaderTemplate, cardListTemplate, cards) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeaderTemplate = hbr.compile(headerTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeaderTemplate);

        /**
         * Register event handlers
          */
        $(function() {
            // Event handler for Select Card modal
            $('#select-card-modal-link').on('click', function (e) {
                showSelectCardModal();
            });
        });
    };

    /**
     * Displays the Select Card modal
     */
    var showSelectCardModal = function() {

        $('#select-card-modal').modal('show');

        cards.find(function(data) {

            var compiledHeaderTemplate = hbr.compile(cardHeaderTemplate);
            $('#card-list-app-header-target').html(compiledHeaderTemplate);

            var context = { cards: data, userSelect: true };
            var compiledListTemplate = hbr.compile(cardListTemplate);
            $('#card-list-target').html(compiledListTemplate(context));
        });


    };

    // Initialize the page.
    init();

    // Public API
    return {};
});