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

    var surgeryInstructions = null;
    var flowSteps = null;
    var surgeryItems = null;
    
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

        // Event handler for Update Item Use Count button
        $('#select-counts-modal').on('click', '.count-type-switch', function (e) {
            toggleCountMode();
        });

        // Event handler for Select Flow button
        $('#flow-header-overview').on('click', 'button.flow-step', function (e) {
            loadStepToDashboard($(this).data('step-id'));
        });

        // Event handler for Counts modal dialog button
        $('#content-app-heading').on('click', '#select-counts-modal-link', function (e) {
            showSelectSurgeryCountsModal();
        });

        // Event handler for Next Step button
        $('#content-app-heading').on('click', '.count-increase', function (e) {
            increaseCounts($(this).data('type'));
        });

        // Event handler for Start Surgery button
        $('#flow-header-overview').on('click', '#start-surgery-link', function (e) {
            startSurgery();
        });

        // Event handler for Start Surgery button
        $('#flow-header-overview').on('click', '#start-surgery-link', function (e) {
            finishSurgery();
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
     * Switch between counts and usages of item count dialog.
     * @param itemId
     */
    var toggleCountMode = function () {
        var countToggle = $('.count-type-switch').is(":checked");
        var countLabel = countToggle ? 'Counts' : 'Usages';

        $('.count-type-label').text(countLabel);
        if (countToggle) {
            $('.item-usage').hide();
            $('.item-count').show();
        } else {
            $('.item-count').hide();
            $('.item-usage').show();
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

                surgery.map(data);
                console.log(data);

                loadSurgeryTimings();
                loadSurgeryChat();
                setupItemCountTabs(); 
            });
    };

    var loadSurgeryTimings = function () {
        // Compile handlebars templates while waiting for ajax response
        var dashboardHeaderTemplate = hbr.compile($('#flow-header-overview-template').html());

        // Populate page header
        flows.getSurgeryTimings(surgery.FlowID,
            surgeryId,
            function(data) {
                flowSteps = data;
                $.each(flowSteps,
                    function(index, flowStep) {
                        flowStep.ButtonCss = stepStatusClass(flowStep.StepStatus);

                        if (flowStep.StepStatus == 'O')
                            surgery.StepID = flowStep.StepID;
                    });

                var context = {
                    Header: surgery,
                    FlowSteps: flowSteps
                };

                $('#flow-header-overview').html(dashboardHeaderTemplate(context));

                var activeStep = _.find(flowSteps, { StepStatus: 'O' });
                loadStepToDashboard(activeStep == null ? null : activeStep.StepID);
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

    var updateStepTimings = function (curStep) {
        var surgeryStart = (surgery.ScheduleDateTime == null ? moment() : moment(surgery.ScheduleDateTime));
        var stepStart = moment(surgeryStart.format('YYYY-MM-DD') + ' ' + curStep.StartTime,
            'YYYY-MM-DD HH:mm:ss');
        
        var surgeryFinish = surgeryStart.add(surgery.TotalMinutes, 'minutes');
        var stepFinish = stepStart.add(curStep.StepDuration, 'minutes');
        
        var surgerySpan = Math.floor(surgeryFinish.diff(moment()) / 1000);
        var stepSpan = Math.floor(stepFinish.diff(moment()) / 1000);

        var surgeryMins = Math.floor(surgerySpan / 60);
        var stepMins = Math.floor(stepSpan / 60);

        var surgerySecs = ('00' + Math.floor(surgerySpan / 60)).slice(-2);
        var stepSecs = ('00' + Math.floor(stepSpan / 60)).slice(-2);

        $('.procedure-countdown').text(surgeryMins + ':' + surgerySecs);
        $('.step-countdown').text(stepMins + ':' + stepSecs);

        $('.procedure-countdown').removeClass('procedure-countdown-valid')
            .removeClass('procedure-countdown-error')
            .addClass(surgerySpan > 0 ? 'procedure-countdown-valid' : 'procedure-countdown-error');

        $('.step-countdown').removeClass('step-countdown-valid')
            .removeClass('step-countdown-error')
            .addClass(surgerySpan > 0 ? 'step-countdown-valid' : 'step-countdown-error');
    }

    var loadStepToDashboard = function (stepId) {
        $('#flowStepButtons .btn').removeClass('btn-info');


        if (stepId == null) {
            $('#next-flow-step-link').text('START');
        } else if (stepId == _.last(flowSteps).StepID) {
            $('#next-flow-step-link').text('FINISH');
        } else {
            $('#flowStepButtons [data-step-id="' + stepId + '"]').addClass('btn-info');
        }

        var curStep = _.find(flowSteps, { StepID: stepId });
        if (curStep == null) {
            $('.step-countdown').text('N/A');
            $('.procedure-countdown').text('N/A');
        } else {
            updateStepTimings(curStep);
        }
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


        if (surgeryInstructions == null) {
            // Populate page header
            flows.getInstructions(surgery.FlowID, function (data) {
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
        toggleCountMode(); // Make sure modal is initialized
        $('#select-counts-modal').modal('show');
    };

    /**
     * Increase the needle/sharps count
     */
    var increaseCounts = function (countType) {
        var input = (countType == 'needle' ? '#needle-count-input' : '#sharp-count-input');

        $(input).val(parseInt($(input).val()) + 1);
    };

    /*
     * Start the surgery
     */
    var startSurgery = function () {
        if (stepId != null) {
            alert('Surgery already started - can\'t start over again...');
            return;
        }

    };

    /*
     * Start the surgery
     */
    var startSurgery = function () {
        if (stepId != null) {
            alert('Surgery already started - can\'t start over again...');
            return;
        }

        dashboard.startSurgery(surgeryId, function (data) {
            alert('Surgery is started');
        });
    };
    
    /*
     * Advance to the next step
     */
    var nextFlowStep = function () {
        if (stepId == null) {
            dashboard.startSurgery(surgeryId, function (data) {
                loadSurgeryTimings();
                alert('Surgery is started');
            });
            return;
        }

        if (stepId == flowSteps.length) {
            dashboard.finishSurgery(surgeryId, function (data) {
                loadSurgeryTimings();
                alert('Surgery is finished');
            });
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

        cards.getSurgeryItems(surgery.CardID,
            function(data) {
                surgeryItems = {
                    Supplies: _.filter(data, { ItemType: 'SUPPLY', CountNeeded: true }),
                    Instruments: _.filter(data, { ItemType: 'INSTRUMENT', CountNeeded: true }),
                    Trays: _.filter(data, { ItemType: 'TRAY', CountNeeded: true })
                };

                setupTab($('#tray-tab-content #supplies'), surgeryItems.Supplies);
                setupTab($('#tray-tab-content #instruments'), surgeryItems.Instruments);

                $.each(surgeryItems.Trays,
                    function (index, tray) {
                        item.getTrayItems(tray.ItemID, function (data) {
                            // create the tab
                            $('<li><a href="#tab' +
                                tray.ItemID +
                                '" data-toggle="tab">' +
                                tray.ItemDescription +
                                '</a></li>').prependTo('#tray-tab-list');

                            // create the tab content
                            $('<div class="tab-pane" id="tab' +
                                tray.ItemID +
                                '" data-type="tray" data-tray-id="' +
                                tray.ItemID +
                                '"></div>').prependTo('#tray-tab-content');

                            setupTab($('#tray-tab-content .tab-pane[data-tray-id="' + tray.ItemID + '"]'), data);

                            // make the first tab active
                            if (index == surgeryItems.Trays.length - 1)
                                $('#tray-tab-list a:first').tab('show');
                        });
                    });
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
     * Traverse tabs recursively, populate item table with data
     * */
    var setupTab = function (currentTab, items) {
        var context = { items: items };
        var itemCountsTemplate = hbr.compile(cardItemUseCountTemplate);
        currentTab.html(itemCountsTemplate(context));

        currentTab.find('.slider').slider({
            formatter: function(value) {
                return 'Current value: ' + value;
            }
        });

        currentTab.find('.slider').on("slideStop",
            function(slideEvt) {
                var slider = $(slideEvt.currentTarget).data('slider-id');
                $('span[data-slider-val="' + slider + '"]').text(slideEvt.value);
            });
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});