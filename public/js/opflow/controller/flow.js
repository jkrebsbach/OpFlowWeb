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
    'opflow/model/rooms',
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
    rooms,
    cards,
    headerTemplate,
    flowPartial,
    debriefController,
    editNotificationModal
    ) {

    var flowId = null;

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
        flowPartial.init(function() {});

        // For existing flows, initialize the "Edit Flow" button
        if (flowId != null) {
            flows.get(flowId, function(data) {
                initializeScreen();
                debriefController.setFlowOnly(true);
                debriefController.loadFlow(data);
                debriefController.assignRefreshCommand(function() {
                    reloadPage(flowId);
                });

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

    var initializeScreen = function () {
        var context = {};

        console.log('a');

        // Populate page header
        // TODO: Replace hard-coded SpecialtyID with the SpecialtyID of the currently logged in user.
        bundles.findBySpecialtyId(4, function (bundles) {
            context.bundles = bundles;

            console.log('b');

            // TODO: Replace hard-coded specialty id with the specialty id of the currently logged in user.
            procedures.findBySpecialtyId(4, function (procedures) {
                context.procedures = procedures;
                context.opflow = OpFlow;

                console.log('c');

                // TODO: Refactor the entire render/initialize cycle so that this API call does not need to be made twice.
                flows.get(flowId, function(data) {
                    context.FlowDescription = data.FlowDescription;
                    context.FlowID = data.FlowID;
                    context.TimesUsed = data.TimesUsed;
                    context.OwnerLastName = data.OwnerLastName;
                    context.CardID = data.CardID;

                    console.log('d');

                    // TODO: Refactor this controller to use a single API call to getDetails.
                    flows.getDetails(flowId, null, function(data) {
                        context.delays = data.SurgeryDelays;

                        console.log('e');

                        cards.getDetails(context.CardID, function(data) {

                            console.log('f');
                            console.log(data);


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
        rooms.getSetups(function(data) {
            $.each(data, function() {
                var html = '<option value="' + this.RoomSetupID + '">' + this.SetupName + '</option>';
                $('#room-setup-id').append(html);
            });
        });

        // Event handler for Add Step button
        $('#add-step-btn').on('click', function(e) {
            e.preventDefault();
            var html = '<tr><td><input type="text" class="flow-step-name"></td><td><input type="text" class="flow-step-duration"></td></tr>';
            $('#flow-steps-list').append(html);
        });

        // Persist changes to the database when save button is clicked
        $('#save-flow-btn').on('click', function() {

            var cardId = window.getParameterByName('cardId');
            if (cardId == null) {
                alert('Unable to create a new new flow outside of the context of a card.');
                return;
            }

            var $flowName = $('#flow-name');
            var $roomSetup = $('#room-setup-id');

            var flowObject = {
                FlowDescription: $flowName.val(),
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
                        StepDescription: $this.find('.flow-step-name').val()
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