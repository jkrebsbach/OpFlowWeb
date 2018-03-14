/**
 * /dashboard.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'text!opflow/view/dashboard/app-content-header.html',
    'text!opflow/view/card-list/use-counts.html',
    'opflow/model/cards',
    'opflow/model/dashboard',
    'opflow/model/flows',
    'opflow/model/surgery'
], function (
    $,
    hbr,
    lodash,
    headerTemplate,
    cardItemUseCountTemplate,
    cards,
    dashboard,
    flows,
    surgery
) {
    // Which card, flow, patient, and room are assigned to this surgery
    var surgeryId = 1;
    var cardId = null;
    var flowId = null;
    var patientId = null;
    var roomId = null;

    var surgeryInstructions = null;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTemplate);
        var context = { opflow: OpFlow };

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(context));


        // Event handler for Update Item Use Count button
        $('#select-counts-modal').on('click', '.update-use-count-button', function (e) {
            updateSurgeryItemUseCounts($(this).data('item-id'));
        });

        // Event handler for Select Flow button
        $('#flow-header-overview').on('click', 'button.flow-step', function (e) {
            loadStepToDashboard($(this).data('step-id'));
        });

        // Event handler for Counts modal dialog button
        $('#content-app-heading').on('click', '#select-counts-modal-link', function (e) {
            showSelectSurgeryCountsModal();
        });

        // Populate the page with data
        refreshPage();
    };

    var stepStatusClass = function(statusName) {
        switch (statusName) {
        case 'O':
            return 'btn-primary';
        case 'U':
            return 'btn-danger';
        default:
            return 'btn-default';
        }
    };

    /**
     * Assigns a item use count for this surgery.
     * @param itemId
     */
    var updateSurgeryItemUseCounts = function (itemId) {
        var quantity = $('input.use-quantity[data-item-id="' + itemId + '"]').val();

        surgery.updateItemUsedQuantity(surgeryId, itemId, quantity, function (data) {
            window.location.reload();
        });
    };

    /**
     * Refresh all tabs on the page.
     */
    var refreshPage = function() {

        // Compile handlebars templates while waiting for ajax response
        var dashboardHeaderTemplate = hbr.compile($('#flow-header-overview-template').html());

        surgery.get(surgeryId,
            function(data) {
                if (data == null) {
                    alert('No data available:  No surgery selected.');
                    return;
                }

                var surgery = data;
                console.log(data);

                // IDs for objects associated with this surgery:
                patientId = data.PatientID;
                cardId = data.CardID;
                flowId = data.FlowID;
                roomId = data.RoomID;

                // Populate page header
                flows.getSurgeryTimings(flowId, surgeryId, function (data) {
                    var flowData = data;
                    _.forEach(flowData,
                        function(flowStep) {
                            flowStep.ButtonCss = stepStatusClass(flowStep.StepStatus);
                        });

                    var context = {
                        Header: surgery,
                        FlowSteps: flowData
                    };

                    $('#flow-header-overview').html(dashboardHeaderTemplate(context));

                    var activeStep = _.find(flowData, { StepStatus: 'O' });
                    loadStepToDashboard(activeStep == null ? 1 : activeStep.StepID);
                });
            });

        
    };

    var loadInstructions = function (stepId) {
        var instructions = _.filter(surgeryInstructions, { StepID: stepId });

        var stepInstructionTemplate = hbr.compile($('#flow-step-instruction-template').html());
        _.forEach(instructions,
            function(instruction) {
                instruction.RoleColor = window.APP_ROLE_COLORS[instruction.RoleID];
            });

        $('#flowStepInstructions').html(stepInstructionTemplate(instructions));
    }

    var loadStepToDashboard = function (stepId) {
        $('#flowStepButtons .btn').removeClass('btn-info');
        $('#flowStepButtons [data-step-id="' + stepId + '"]').addClass('btn-info');

        if (surgeryInstructions == null) {
            // Populate page header
            flows.getInstructions(flowId, function (data) {
                surgeryInstructions = data;
                loadInstructions(stepId);
            });

            return;
        }

        loadInstructions(stepId);
    };

    /**
     * Displays the Select Flow modal
     */
    var showSelectSurgeryCountsModal = function () {
        $('#select-counts-modal').modal('show');
        cards.getSurgeryItems(cardId, function (data) {
            var context = { items: data };
            var itemCountsTemplate = hbr.compile(cardItemUseCountTemplate);
            $('#flow-list-app-header-target').html(itemCountsTemplate(context));
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});