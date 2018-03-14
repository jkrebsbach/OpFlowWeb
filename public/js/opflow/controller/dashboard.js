/**
 * /dashboard.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'slider',
    'text!opflow/view/dashboard/app-content-header.html',
    'text!opflow/view/card-list/use-counts.html',
    'opflow/model/cards',
    'opflow/model/communicator',
    'opflow/model/dashboard',
    'opflow/model/flows',
    'opflow/model/item',
    'opflow/model/surgery'
],  function (
    $,
    hbr,
    lodash,
    slider,
    headerTemplate,
    cardItemUseCountTemplate,
    cards,
    communicator,
    dashboard,
    flows,
    item,
    surgery
) {
    // Which card, flow, patient, and room are assigned to this surgery
    var surgeryId = 1;
    var cardId = null;
    var flowId = null;
    var patientId = null;
    var roomId = null;
    var stepId = null;

    var surgeryInstructions = null;
    var flowSteps = null;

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

        // Event handler for Start Surgery button
        $('#content-app-heading').on('click', '#start-surgery-link', function (e) {
            startSurgery();
        });

        // Event handler for Next Step button
        $('.dashboard-footer').on('click', '#next-flow-step-link', function (e) {
            nextFlowStep();
        });

        // Event handler for Next Step button
        $('.chat-panel').on('click', '#dashboard-chat-panel-send', function (e) {
            sendCommunication();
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

                loadSurgeryTimings();
                loadSurgeryChat();
            });


        setupItemCountTabs(); 
    };

    var loadSurgeryTimings = function () {
        // Compile handlebars templates while waiting for ajax response
        var dashboardHeaderTemplate = hbr.compile($('#flow-header-overview-template').html());

        // Populate page header
        flows.getSurgeryTimings(flowId,
            surgeryId,
            function(data) {
                flowSteps = data;
                $.each(flowSteps,
                    function(index, flowStep) {
                        flowStep.ButtonCss = stepStatusClass(flowStep.StepStatus);

                        if (flowStep.StepStatus == 'O')
                            stepId = flowStep.StepID;
                    });

                var context = {
                    Header: surgery,
                    FlowSteps: flowSteps
                };

                $('#flow-header-overview').html(dashboardHeaderTemplate(context));

                var activeStep = _.find(flowSteps, { StepStatus: 'O' });
                loadStepToDashboard(activeStep == null ? 1 : activeStep.StepID);
            });
    };

    var loadSurgeryChat = function() {

        communicator.findSurgeryMessages(surgeryId,
            function (data) {
                var surgeryChatTemplate = hbr.compile($('#surgery-chat-template').html());
                var chatPanel = $('#surgery-chat-panel');
                chatPanel.html(surgeryChatTemplate(data))
                    .scrollTop(chatPanel[0].scrollHeight);
            });
    }

    var loadInstructions = function (stepId) {
        var instructions = _.filter(surgeryInstructions, { StepID: stepId });

        var stepInstructionTemplate = hbr.compile($('#flow-step-instruction-template').html());
        $.each(instructions,
            function(index, instruction) {
                instruction.RoleColor = window.APP_ROLE_COLORS[instruction.RoleID];
            });

        $('#flowStepInstructions').html(stepInstructionTemplate(instructions));
    }

    var loadStepToDashboard = function (stepId) {
        $('#flowStepButtons .btn').removeClass('btn-info');
        $('#flowStepButtons [data-step-id="' + stepId + '"]').addClass('btn-info');

        var startTime;
        var stepDuration = 0;
        var procedureDuration = 0;
        $.each(flowSteps,
            function (index, flowStep) {
                if (flowStep.StepID == stepId) {
                    //startTime = Date.parse(flowStep.StartTime);
                    stepDuration += flowStep.StepDuration;
                }
                if (flowStep.StepID >= stepId) {
                    procedureDuration += flowStep.StepDuration;
                }
            });

        //var stepFinish = new Date(startTime.getTime() + stepDuration * 60 * 1000);
        //var procedureFinish = new Date(startTime.getTime() + procedureDuration * 60 * 1000);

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
    };

    /*
     * Start the surgery
     */
    var startSurgery = function () {
        if (stepId != null) {
            alert('Surgery already started - can\'t start over again...');
            return;
        }

        dashboard.startSurgery(surgeryId, function(data) {
            alert('Surgery is started');  
        });
    };
    
    /*
     * Advance to the next step
     */
    var nextFlowStep = function () {
        if (stepId == flowSteps.length) {
            alert('You are already on the last step.');
            return;
        }

        dashboard.moveNextStep(surgeryId, function (data) {
            loadSurgeryTimings();
            alert('Moved to next step');
        });
    }

    /*
     * Setup tray and other item count tabs
     * */
    var setupItemCountTabs = function() {

        item.getTrays(function(data) {
            $.each(data,
                function(index, tray) {
                    // create the tab
                    $('<li><a href="#tab' +
                        tray.TrayID +
                        '" data-toggle="tab">' +
                        tray.TrayName +
                        '</a></li>').prependTo('#tray-tab-list');

                    // create the tab content
                    $('<div class="tab-pane" id="tab' +
                        tray.TrayID +
                        '" data-type="tray" data-tray-id="' +
                        tray.TrayID +
                        '">' +
                        tray.TrayName +
                        ' content</div>').prependTo('#tray-tab-content');
                });

            setupTab($('#tray-tab-content .tab-pane:first'));

            // make the first tab active
            $('#tray-tab-list a:first').tab('show');  

        });

    };

    /*
     * Send chat message to server
     * */
    var sendCommunication = function () {
        var message = $('#surgery-chat-text').val();
        if (message == '')
            return;
    
        communicator.sendSurgeryMessage(surgeryId, message, function (data) {
            $('#surgery-chat-text').val('');
            loadSurgeryChat();
        });
    }

    /*
     * Traverse tabs recursively, populating with data
     * */
    var currentAjaxTab;
    var setupTab = function (currentTab) {
        currentAjaxTab = currentTab;

        var itemType = currentTab.data("type");
        var trayId = currentTab.data("tray-id");

        item.find(itemType, trayId, true,
            function (data) {
                var context = { items: data };
                var itemCountsTemplate = hbr.compile(cardItemUseCountTemplate);
                currentAjaxTab.html(itemCountsTemplate(context));

                currentAjaxTab.find('.slider').slider({
                    formatter: function(value) {
                        return 'Current value: ' + value;
                    }
                });

                currentAjaxTab.find('.slider').on("slideStop",
                    function(slideEvt) {
                        var slider = $(slideEvt.currentTarget).data('slider-id');
                        $('span[data-slider-val="' + slider + '"]').text(slideEvt.value);
                    });

                var nextTab = currentAjaxTab.next();
                if (nextTab.length > 0)
                    setupTab(nextTab);
            });
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});