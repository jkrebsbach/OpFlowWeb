/**
 * /surgery.html page.
 */
define([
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

    // Which card, flow, patient, and room are assigned to this surgery
    var cardId = null;
    var flowId = null;
    var patientId = null;
    var roomId = null;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeaderTemplate = hbr.compile(headerTemplate);
        var context = { opflow: OpFlow };

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeaderTemplate(context));

        // Event handler for Select Card modal
        $('#surgery-tab-panels-container').on('click', '#select-card-modal-link', function(e) {
            showSelectCardModal();
        });

        // Event handler for Select Room modal
        $('#surgery-tab-panels-container').on('click', '#select-room-modal-link', function(e) {
            showSelectRoomModal();
        });

        // Event handler for Select Flow modal
        $('#surgery-tab-panels-container').on('click', '#select-flow-modal-link', function(e) {
            showSelectFlowModal();
        });

        // Event handler for Select Card button
        $('#select-card-modal').on('click', '.select-card-button', function(e) {
             assignCardToSurgery($(this).data('card-id'));
        });

        // Event handler for Select Flow button
        $('#select-flow-modal').on('click', '.select-flow-button', function(e) {
            assignFlowToSurgery($(this).data('flow-id'));
        });

        // Event handler for Select Room button
        $('#select-room-modal').on('click', '.select-room-button', function(e) {
            assignRoomToSurgery($(this).data('room-id'));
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
        flows.find(cardId, 1, 1, function(data) {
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

            if (data === null) {
                alert('No data available: No surgery selected.');
                return;
            }

            // IDs for objects associated with this surgery:
            patientId = data.PatientID;
            cardId = data.CardID;
            flowId = data.FlowId;

            // TEMPO: Override the above with test data
            patientId = 1;
            cardId = 1;
            flowId = 1;

            // Compile handlebars templates while waiting for ajax response
            var patientTemplate = hbr.compile($('#patient-template').html());
            var cardTemplate = hbr.compile($('#card-template').html());
            var flowTemplate = hbr.compile($('#flow-template').html());

            // Fetch patient data
            patient.get(patientId, function(data) {
                $('#patient').html(patientTemplate(data));
            });

            // Fetch card data
            cards.getSurgeryItems(cardId, function(data) {
                var context = { items: data };
                $('#card').html(cardTemplate(context));
            });

            // Fetch flow data
            // TODO: Replace actual parameter stubs with real data.
            flows.getInstructions(cardId, 1, 1,  function(data) {
                var context = { items: data };
                $('#flow').html(flowTemplate(context));
            });
        });
    };

    /**
     * Assigns a card to this surgery.
     * @param cardId
     */
    var assignCardToSurgery = function(cardId) {
        // TODO: Replace hard-coded surgeryId value with actual caseId
        surgery.assignCard(1, cardId, function(data) {

            console.log(cardId);
            console.log(data);
            alert('ok');

//            window.location.reload();
        });
    };

    /**
     * Assigns a flow to this surgery.
     * @param flowId
     */
    var assignFlowToSurgery = function(flowId) {
        // TODO: Replace hard-coded surgeryId value with actual caseId
        surgery.assignFlow(1, flowId, function(data) {
            window.location.reload();
        });
    };

    /**
     * Assigns a flow to this surgery.
     * @param roomId
     */
    var assignRoomToSurgery = function(roomId) {
        // TODO: Replace hard-coded surgeryId value with actual caseId
        surgery.assignRoom(1, roomId, function(data) {
            console.log('assign room');
            window.location.reload();
        });
    };


    // Initialize the page.
    init();

    // Public API
    return {};
});