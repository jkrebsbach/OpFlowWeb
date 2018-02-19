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
    'text!opflow/view/room-list/app-content-header.html',
    'text!opflow/view/room-list/list.html',
    'text!opflow/view/flow-list/app-content-header.html',
    'text!opflow/view/flow-list/list.html',
    'opflow/model/cards',
    'opflow/model/rooms',
    'opflow/model/flows'
], function(
    bs,
    $,
    hbr,
    headerTemplate,
    cardHeaderTemplate,
    cardListTemplate,
    roomHeaderTemplate,
    roomListTemplate,
    flowHeaderTemplate,
    flowListTemplate,
    cards,
    rooms,
    flows) {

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

            // Event handler for Select Room modal
            $('#select-room-modal-link').on('click', function (e) {
                showSelectRoomModal();
            });

            // Event handler for Select Flow modal
            $('#select-flow-modal-link').on('click', function (e) {
                showSelectFlowModal();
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

    /**
     * Displays the Select Room modal
     */
    var showSelectRoomModal = function() {

            $('#select-room-modal').modal('show');

            rooms.find(function(data) {

                var compiledHeaderTemplate = hbr.compile(roomHeaderTemplate);
                $('#room-list-app-header-target').html(compiledHeaderTemplate);

                var context = { rooms: data };
                var compiledListTemplate = hbr.compile(roomListTemplate);
                $('#room-list-target').html(compiledListTemplate(context));
            });
        };

    /**
     * Displays the Select Flow modal
     */
    var showSelectFlowModal = function() {

        $('#select-flow-modal').modal('show');

        flows.find(function(data) {

            var compiledHeaderTemplate = hbr.compile(flowHeaderTemplate);
            $('#flow-list-app-header-target').html(compiledHeaderTemplate);

            var context = { flows: data };
            var compiledListTemplate = hbr.compile(flowListTemplate);
            $('#flow-list-target').html(compiledListTemplate(context));
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});