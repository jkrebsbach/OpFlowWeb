/**
 * /dashboard.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'text!opflow/view/dashboard/app-content-header.html',
    'opflow/model/dashboard',
    'opflow/model/flows',
    'opflow/model/surgery'
], function (
    $,
    hbr,
    lodash,
    headerTemplate,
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


        // Event handler for Select Flow button
        $('#flowStepButtons').on('click', '.btn', function (e) {
            loadStepToDashboard($(this).data('step-id'));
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
     * Refresh all tabs on the page.
     */
    var refreshPage = function() {

        // Compile handlebars templates while waiting for ajax response
        var stepFlowButtonTemplate = hbr.compile($('#flow-step-button-template').html());

        surgery.get(surgeryId,
            function(data) {
                if (data == null) {
                    alert('No data available:  No surgery selected.');
                    return;
                }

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

                    $('#flowStepButtons').html(stepFlowButtonTemplate(flowData));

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

    // Initialize the page.
    init();

    // Public API
    return {};
});