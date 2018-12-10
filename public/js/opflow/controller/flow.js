/**
 * /flow.html page.
 */
define([
    'jquery',
    'handlebars',
    'select2',
    'opflow/model/flows',
    'opflow/model/bundles',
    'opflow/model/procedures',
    'opflow/model/room',
    'opflow/model/cards',
    'text!opflow/view/flow/app-content-header.html',
    'opflow/controller/flow-partial',
    'opflow/controller/debrief',
    'text!opflow/view/partials/edit-notification-modal.html'
], function (
    $,
    hbr,
    select2,
    flows,
    bundles,
    procedures,
    room,
    cards,
    headerTemplate,
    flowPartial,
    debriefController,
    editNotificationModal
    ) {

    var flowId = null;
    var steps = null;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        $('#edit-notification-modal').html(editNotificationModal);

        flowId = window.getParameterByName('flowId');
        initializeUpdateFlowModal();
        var $contentAppHeading = $('#content-app-heading');

        // Update common flow partial
        flowPartial.setFlowId(flowId);
        flowPartial.refreshPage();

        // For existing flows, initialize the "Edit Flow" button
        if (flowId != null) {
            flows.get(flowId, function(data) {
                initializeScreen();
                debriefController.setFlowOnly(true);
                debriefController.loadFlow(data);

                debriefController.assignRefreshCommand(refreshPage);

                // On the Debrief modal, remove components for surgery-specific items.
                $('#debrief-surgery-phrases').remove();
                $('#debrief-surgeon-notes').remove();
                $('#debrief-debrief').remove();
                $('.js-surgery-specific').remove();
            });

        }

        $contentAppHeading.on('click', '#update-flow-btn', function(e) {
            e.preventDefault();
            $('#update-flow-modal').modal('show');
        });

        if (flowId == null) {
            $('#update-flow-modal').modal('show');
        }
    };

    var refreshPage = function() {
        flowPartial.refreshPage();
    }

    var initializeScreen = function () {
        var context = {};

        // Populate page header
        // TODO: Refactor the entire render/initialize cycle so that this API call does not need to be made twice.
        flows.get(flowId, function (flow) {

            context.FlowDescription = flow.FlowDescription;
            context.FlowID = flow.FlowID;
            context.SpecialtyID = flow.SpecialtyID;
            context.TimesUsed = flow.TimesUsed;
            context.OwnerLastName = flow.OwnerLastName;
            context.CardID = flow.CardID;

            bundles.findBySpecialtyId(context.SpecialtyID, function (bundles) {
                context.bundles = bundles;

                procedures.findBySpecialtyId(context.SpecialtyID, function (procedures) {
                    context.procedures = procedures;
                    context.opflow = OpFlow;

                    // TODO: Refactor this controller to use a single API call to getDetails.
                    flows.getDetails(flowId, null, function(data) {
                        context.delays = data.SurgeryDelays;

                        cards.getDetails(context.CardID, function(data) {
                            context.cardProcedures = data.CardProcedures;

                            // Asynchronously load, compile, and display the content-app-header template for this page.
                            var compiledHeader = hbr.compile(headerTemplate);
                            $('#content-app-heading').html(compiledHeader(context));
                        });


                    });
                });
            });
        });
    };

    /**
     * Register event listeners for the Update Flow modal.
     */
    var initializeUpdateFlowModal = function() {

        if (flowId != null) {
            $('.flow-steps-container').addClass('hidden');
        }

        // Load existing room setups
        room.getSetups(function(data) {
            $.each(data, function() {
                var html = '<option value="' + this.RoomSetupID + '">' + this.SetupName + '</option>';
                $('#room-setup-id').append(html);
            });
        });

        // Load step options
        flows.getSteps(function (data) {
            steps = data;

            $.each(data, function () {
                var html = '<option value="' + this.StepID + '">' + this.StepDescription + '</option>';
                $('.flow-step-id').append(html);
            });
        });

        // Event handler for Add Step button
        $('#add-step-btn').on('click', function(e) {
            e.preventDefault();
            var html = '<tr><td><select class="flow-step-id"></select></td>' +
                '<td><input type="text" class="flow-step-duration"></td>' +
                '<td class="remove-sign step-remove-sign"><em class="icon-close"></em></td >' +
                '</tr>';
            var stepRow = $($.parseHTML(html));

            $.each(steps, function () {
                html = '<option value="' + this.StepID + '">' + this.StepDescription + '</option>';
                stepRow.find('.flow-step-id').append(html);
            });

            $('#flow-steps-list').append(stepRow);
        });

        $('#update-flow-modal').on('click', '.step-remove-sign', function(e) {
            $(this).closest('tr').remove();
        });

        // Persist changes to the database when save button is clicked
        $('#save-flow-btn').on('click', function() {

            var cardId = window.getParameterByName('cardId');
            if (cardId == null) {
                alert('Unable to create a new new flow outside of the context of a card.');
                return;
            }

            var $flowName = $('#flow-name');
            var $defaultFlow = $('#default-flow-switch');
            var $roomSetup = $('#room-setup-id');

            var flowObject = {
                FlowDescription: $flowName.val(),
                DefaultFlow: $defaultFlow.is(':checked'),
                RoomSetupID: $roomSetup.val(),
                CardID: cardId
            };

            /**
             * Create new steps for the flow
             * @param flowId
             */
            var createSteps = function(flowId) {
                var steps = [];
                $('#flow-steps-list').find('tr').each(function() {
                    var $this = $(this);
                    var step = {
                        StepDuration: $this.find('.flow-step-duration').val(),
                        StepID: $this.find('.flow-step-id').val()
                    };
                    steps.push(step);
                });

                if (steps.length == 0) {
                    reloadPage(flowId);
                }

                flows.createFlowSteps(flowId, steps, function() {
                    reloadPage(flowId);
                });
            };

            if (flowId != null) {
                flowObject.FlowID = flowId;
                flows.update(flowId, flowObject, reloadPage);
            } else {
                flows.save(flowObject, createSteps);
            }
        });
    };

    /**
     * Reloads the page for the specified flowId.
     * @param newFlowId
     */
    var reloadPage = function(newFlowId) {
        window.setTimeout(function() {
            window.location = '/flow.html?flowId=' + newFlowId;
        }, 200);
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});