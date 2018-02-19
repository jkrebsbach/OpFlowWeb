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
    'opflow/model/flows',
    'opflow/model/surgery',
    'opflow/model/patient'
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
    flows,
    surgery,
    patient
    ) {

    // Keep track of which tabs have already been loaded so the system does not load them twice.
    var patientTabLoaded = false;
    var cardTabLoaded = false;
    var flowTabLoaded = false;
    var roomTabLoaded = false;


    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeaderTemplate = hbr.compile(headerTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeaderTemplate);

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

        // Populate the page with data
        refreshPage();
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

    /**
     * Refresh all tabs on the page.
     */
    var refreshPage = function() {
        // Load surgery data on page load
        surgery.get(1, function(data) {

            // IDs for objects associated with this surgery:
            var patientId = data.PatientID;
            var cardId = data.CardID;
            var flowId = data.FlowId;

            // TEMPO: Override the above with test data
            patientId = 1;
            cardId = 1;
            flowId = 1;

            // Compile handlebars templates while waiting for ajax response
            var patientTemplate = hbr.compile($('#patient-template').html());


            // Fetch patient data
            patient.get(patientId, function(data) {
                console.log(data);
                $('#patient').html(patientTemplate(data));
            });

        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});