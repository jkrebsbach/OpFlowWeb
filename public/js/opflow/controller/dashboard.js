/**
 * /dashboard.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'select2',
    'slider',
    'text!opflow/view/dashboard/app-content-header.html',
    'text!opflow/view/dashboard/use-counts.html',
    'text!opflow/view/dashboard/card-items.html',
    'text!opflow/view/dashboard/surgery-debrief.html',
    'opflow/model/bundles',
    'opflow/model/cards',
    'opflow/model/communicator',
    'opflow/model/dashboard',
    'opflow/model/flows',
    'opflow/model/image',
    'opflow/model/item',
    'opflow/model/rooms',
    'opflow/model/surgery',
    'text!opflow/view/partials/surgery-list.html',
    'text!opflow/view/partials/surgery-user-grid.html',
    'text!opflow/view/partials/flow-procedure-list.html'
],  function (
    $,
    hbr,
    lodash,
    select2,
    slider,
    headerTemplate,
    cardItemUseCountTemplate,
    cardItemCountTemplate,
    surgeryDebriefTemplate,
    bundles,
    cards,
    communicator,
    dashboard,
    flows,
    image,
    item,
    rooms,
    surgery,
    surgeryListTemplate,
    surgeryUserGridTemplate,
    flowProcedureListTemplate
) {
    // Which card, flow, patient, and room are assigned to this surgery
    var surgeryId = window.currentSurgeryId();
    
    var procedures;
    var users;
    var roomSetup;

    var surgeryInstructions = null;
    var flowSteps = null;
    var curStep = null;
    var surgeryItemCounts = null;
    var surgeryCommunication = null;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Event handler for Update Item Use Count button
        $('#select-counts-modal').on('click', '.update-use-count-button', function (e) {
            updateSurgeryItemUseCounts();
        });

        // Event handler for New Item For Use button
        $('#select-counts-modal').on('click', '.new-item-button', function (e) {
            showNewItemSurgeryUseModel($(this).data('item-type'));
        });

        $('#new-item-modal').on('click', '.add-new-item-button', function(e) {
            addNewItemSurgeryUse();
        });

        // Event handler for select-all switch command
        $('#select-counts-modal').on('click', '.select-all', function (e) {
            toggleSelectAll($(this));
        });

        // Event handler to update totals on slider changes command
        $('#select-counts-modal').on('slideStop', '.slider', function (e) {
            calculateTotals();
        });

        // Event handler to update totals when custom usage changes
        $('#select-counts-modal').on('input', 'input.custom-item-usage', function (e) {
            calculateTotals();
        });

        // Event handler to update totals when counts change
        $('#select-counts-modal').on('click', 'input.item-count-pass', function (e) {
            calculateTotals();
        });

        // Event handler for Select Flow button
        $('#content-app-heading').on('click', 'button.flow-step', function (e) {
            loadStepToDashboard($(this).data('step-id'));
        });

        // Event handler for Counts modal dialog button
        $('#content-app-heading').on('click', '#select-counts-modal-link', function (e) {
            showSelectSurgeryCountsModal();
        });

        // Event handler for Debrief modal dialog button
        $('#content-app-heading').on('click', '#surgery-debrief-modal-link', function (e) {
            showSurgeryDebriefModal();
        });

        // Event handler for update debrief configuration button
        $('.surgery-debrief-element').on('click', 'button.surgery-debrief-update', function (e) {
            updateSurgeryDebrief();
        });

        // Event handler for add item to debrief configuration modal dialog button
        $('.surgery-debrief-element').on('click', 'span.icon', function (e) {
            showDebriefInsertModal($(this));
        });

        // Event handler for add item to debrief configuration button
        $('#debrief-insert-modal').on('click', 'button.debrief-insert-button', function (e) {
            insertDebriefItem($(this));
        });

        // Event handler for Next Step button
        $('#content-app-heading').on('click', '.count-increase', function (e) {
            adjustCounts($(this).data('type'), +1);
        });

        // Event handler for Next Step button
        $('#content-app-heading').on('click', '.count-decrease', function (e) {
            adjustCounts($(this).data('type'), -1);
        });

        // Event handler for Next Step button
        $('.dashboard-footer').on('click', '#next-flow-step-link', function (e) {
            nextFlowStep();
        });

        // Event handler for Toggle Delay button
        $('.dashboard-footer').on('click', '#delay-toggle-button', function (e) {
            toggleDelay();
        });

        // Event handler for Toggle Delay button
        $('#delay-resume-modal').on('click', '.resume-surgery-delay-button', function (e) {
            resumeDelay();
        });

        $('.select2Theme').select2({ width: '300px' });

        // Event handler for Next Step button
        $('.chat-panel').on('click', '.dashboard-chat-panel-send', function (e) {
            sendCommunication($(this).data('chat-section'));
        });


        $('#communication-group-panel').on('click', '.list-group-item', function(e) {
            toggleSurgeonCommunicationPanel($(this));
        });

        // Populate the page with data
        refreshPage();

        // Refresh chat dialog every 20 seconds
        setInterval(loadChatPanels, 20 * 1000);

        // Refresh countdown timers every 1 seconds
        setInterval(updateStepTimings, 1 * 1000);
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

    var tabOpen = false;
    var slidersObjects = {};

    var initSliders = function () {
        calculateTotals();

        // make sure we've opened the tab window
        if (!tabOpen)
            return;

        var activeTab = $('#select-counts-modal div.tab-pane.active');

        if (activeTab.length > 0 && slidersObjects[activeTab.attr('id')] == null) {
            activeTab.find('.slider').slider({});

            slidersObjects[activeTab.attr('id')] = true;
        }
    }

    /**
     * Assigns a item use count for this surgery.
     * @param itemId
     */
    var updateSurgeryItemUseCounts = function () {
        var updatedItemCounts = new Array();
        var updatedInstrumentCounts = new Array();

        $.each($('#tray-tab-content div.tab-pane'),
            function (typeIndex, itemTypeElement) {
                var currentType = $(itemTypeElement);
                var itemType = currentType.data('type');

                $.each(currentType.find('tr.item-usage-count'),
                    function (index, itemCountRowElement) {
                        var itemCountRow = $(itemCountRowElement);

                        itemCount = {
                            ItemID: itemCountRow.data('item-id'),
                            Pass1: itemCountRow.find('[data-count-index="1"]').is(':checked'),
                            Pass2: itemCountRow.find('[data-count-index="2"]').is(':checked'),
                            Pass3: itemCountRow.find('[data-count-index="3"]').is(':checked'),
                            Usage: itemCountRow.find('input.slider').val()
                        };

                        var customUsage = itemCountRow.find('input.custom-item-usage').val();
                        if (customUsage != '') {
                            itemCount.Usage = customUsage;
                        }

                        if (itemType == 'tray')
                            updatedInstrumentCounts.push(itemCount);
                        else
                            updatedItemCounts.push(itemCount);
                    });

            });

        surgery.updateItemUsedQuantity(surgeryId, updatedItemCounts, updatedInstrumentCounts, function (data) {
            window.location.reload();
        });
    };

    var calculateTotals = function () {
        var activeTab = $('#select-counts-modal div.tab-pane.active');
        var itemRows = activeTab.find('tr.item-usage-count');

        var totalCount = 0;
        var usageCount = 0;
        var addedCount = 0;

        var count1 = 0;
        var count2 = 0;
        var count3 = 0;

        $.each(itemRows,
            function(index, itemRowElement) {
                var itemRow = $(itemRowElement);
                var itemAdded = 0;

                var itemUsage = itemRow.find('input.slider').val();
                var itemQuantity = itemRow.find('input.slider').data('slider-max');
                var custom = itemRow.find('.custom-item-usage').val();

                var pass1 = itemRow.find('input[data-count-index="1"]').is(':checked');
                var pass2 = itemRow.find('input[data-count-index="2"]').is(':checked');
                var pass3 = itemRow.find('input[data-count-index="3"]').is(':checked');

                var itemCount = itemQuantity;

                if (custom != '')
                    itemUsage = custom;

                itemUsage = parseInt(itemUsage);
                itemQuantity = parseInt(itemQuantity);

                if (itemUsage > itemQuantity) {
                    itemAdded += (itemUsage - itemQuantity);
                    itemCount = itemUsage;
                }

                totalCount += itemCount;
                usageCount += itemUsage;
                addedCount += itemAdded;
                
                count1 += (pass1 ? itemCount : 0);
                count2 += (pass2 ? itemCount : 0);
                count3 += (pass3 ? itemCount : 0);

                itemRow.find('.item-count-added').text(itemAdded == 0 ? '' : itemAdded);
            });

        $('.item-count-total').text(totalCount);

        $('.item-count-pass[data-count-index="1"]').text(count1);
        $('.item-count-pass[data-count-index="2"]').text(count2);
        $('.item-count-pass[data-count-index="3"]').text(count3);

        $('.usage-count-total').text(usageCount);
        $('.usage-count-added').text(addedCount);
        
    }


    /**
     * Refresh all tabs on the page.
     */
    var toggleSelectAll = function (toggleSwitch) {
        var countIndex = toggleSwitch.data('count-index');
        var activeTab = $('#select-counts-modal div.tab-pane.active');

        activeTab.find('input[data-count-index="' + countIndex + '"]')
            .prop('checked', toggleSwitch.is(':checked'));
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
                loadCardItems();
                loadRoomSetup();
                setupItemCountTabs();
            });
    };

    var loadSurgeryTimings = function () {
        // Populate page header
        curStep = null;

        flows.getSurgeryTimings(surgery.FlowID, surgeryId, function(data) {
            flowSteps = data;
            $.each(flowSteps,
                function(index, flowStep) {
                    flowStep.ButtonCss = stepStatusClass(flowStep.StepStatus);

                    if (flowStep.StepStatus == 'O') {
                        surgery.StepID = flowStep.StepID;
                        curStep = flowStep;
                    }
                });

            var context = {
                Header: surgery,
                FlowSteps: flowSteps
            };

            var compiledHeader = hbr.compile(headerTemplate);
            $('#content-app-heading').html(compiledHeader(context));

            loadStepToDashboard(surgery.StepID);
            
            // Additional header details go here...
            loadSurgeryUsers();
            loadSurgeryProcedures();

        });
    };

    var loadChatPanels = function() {
        communicator.findSurgeryMessages(surgeryId,
            function (data) {
                surgeryCommunication = data;

                var surgeryChatTemplate = hbr.compile($('#surgery-chat-template').html());
                var chatPanel = $('#surgery-chat-panel');
                chatPanel.html(surgeryChatTemplate(data))
                    .scrollTop(chatPanel[0].scrollHeight);
            });

        if (users != null) {
            var primarySurgeon = _.first(users, { RoleID: 1, OrderNbr: 1 });
            if (primarySurgeon != null) {
                communicator.findMessageGroups(primarySurgeon.UserID,
                    function (data) {
                        // exclude current surgery from the list
                        var groups = _.filter(data,
                            function(group) {
                                return group.SurgeryID != null && group.SurgeryID !== surgeryId;
                            });

                        var surgeryChatTemplate = hbr.compile($('#communication-group-template').html());
                        var communicationGroupPanel = $('#communication-group-panel');
                        communicationGroupPanel.html(surgeryChatTemplate(groups));

                        $.each(groups,
                            function(index, group) {
                                communicator.findSurgeryMessages(group.SurgeryID,
                                    function (chatData) {
                                        if (chatData.length > 0) {
                                            var surgeryId = chatData[0].SurgeryID;

                                            var surgeryChatTemplate = hbr.compile($('#surgery-chat-template').html());
                                            var surgeryChatPanel = $('#communication-group-panel .panelly[data-surgery-id="' + surgeryId + '"]');
                                            surgeryChatPanel.html(surgeryChatTemplate(chatData));
                                        }
                                        
                                    });


                            });
                    });
            }
        }
    }

    var loadSurgeryProcedures = function () {
        bundles.getProcedures(surgery.BundleID,
            function (data) {
                procedures = data;
                var procedureTemplate = hbr.compile(flowProcedureListTemplate);
                var procedurePanel = $('#flow-procedure-list');
                procedurePanel.html(procedureTemplate(data));
            });
    }

    var loadSurgeryUsers = function () {
        surgery.getUsers(surgery.CaseID,
            function (data) {
                users = data;

                $.each(users, function (index, user) {
                    user.RoleColor = window.APP_ROLE_COLORS[user.RoleID];
                });

                var surgeons = _.filter(users, { RoleID: 1 });

                var surgeonTemplate = hbr.compile(surgeryListTemplate);
                var surgeonPanel = $('#flow-surgeon-list');
                surgeonPanel.html(surgeonTemplate(surgeons));

                var nonSurgeons = _.filter(users,
                    function (user) {
                        return user.RoleID != 1;
                    });
                var userGridTemplate = hbr.compile(surgeryUserGridTemplate);
                var userGridPanel = $('#surgery-user-grid');
                userGridPanel.html(userGridTemplate(nonSurgeons));

                loadChatPanels();
            });
    }

    var loadCardItems = function() {
        cards.getCardItems(surgery.CardID,
            function (data) {
                var instrumentItems = _.filter(data, { ItemType: 'INSTRUMENT' });
                var disposableItems = _.filter(data, { ItemType: 'SUPPLY' });

                var instruments = {
                    ItemType: 'INSTRUMENTS',
                    Items: instrumentItems,
                    ItemTotal: _.sumBy(instrumentItems, 'QtyOpen')
                };
                var disposables = {
                    ItemType: 'DISPOSABLES',
                    Items: disposableItems,
                    ItemTotal: _.sumBy(disposableItems, 'QtyOpen')
                };

                var itemCountTemplate = hbr.compile(cardItemCountTemplate);
                $('.card-item-table-instrument').html(itemCountTemplate(instruments));
                $('.card-item-table-disposable').html(itemCountTemplate(disposables));
            });
    }

    var loadRoomSetup = function () {
        rooms.getSetup(surgery.RoomSetupID,
            function (data) {
                if (data.length == 0)
                    return;

                roomSetup = data[0];

                var equipmentListTemplate = hbr.compile($('#equipment-list-template').html());
                var equipmentPanel = $('.equipment-table-list');
                equipmentPanel.html(equipmentListTemplate(roomSetup.SetupEquipment));

                roomSetup.PatientPositionUrl = image.patientPositionUrl(roomSetup.PatientPositionID);

                var roomSetupTemplate = hbr.compile($('#room-setup-template').html());
                var roomSetupPanel = $('.room-setup-images');
                roomSetupPanel.html(roomSetupTemplate(roomSetup));
            });
    }

    var loadInstructions = function (stepId) {
        var instructions = _.filter(surgeryInstructions, { StepID: stepId });

        var stepInstructionTemplate = hbr.compile($('#flow-step-instruction-template').html());
        $.each(instructions,
            function(index, instruction) {
                instruction.RoleColor = window.APP_ROLE_COLORS[instruction.RoleID];
            });

        $('.flow-step-instructions').html(stepInstructionTemplate(instructions));
    }

    var procedureCountdownDiv = null;
    var stepCountdownDiv = null;
    var delayCountdownDiv = null;
    var delayCountdownIcon = null;

    var updateStepTimings = function () {
        if (procedureCountdownDiv == null) {
            procedureCountdownDiv = $('#procedure-countdown');
            stepCountdownDiv = $('#step-countdown');
            delayCountdownDiv = $('#delay-countdown');
            delayCountdownIcon = $('#delay-countdown-icon');
        }


        if (surgery == null || surgery.StepID == null || curStep == null) {
            stepCountdownDiv.text('N/A');
            procedureCountdownDiv.text('N/A');
            return;
        }

        var delayDuration = '';

        if (surgery.DelayStartDateTime == null) {
            delayCountdownIcon.removeClass('icon-control-play')
                .addClass('icon-control-pause');

        } else {
            delayCountdownIcon.removeClass('icon-control-pause')
                .addClass('icon-control-play');

            var delayStart = moment(surgery.DelayStartDateTime);
            var delaySpan = Math.floor(delayStart.diff(moment()) / 1000);

            var delayMins = delaySpan > 0 ? Math.floor(delaySpan / 60) : Math.ceil(delaySpan / 60);
            var delaySecs = ('00' + Math.abs(delaySpan % 60)).slice(-2);

            delayDuration = delayMins + ':' + delaySecs;
        }

        delayCountdownDiv.text(delayDuration);

        var surgeryStart = (surgery.ScheduleDateTime == null ? moment() : moment(surgery.ScheduleDateTime));
        var stepStart = moment(surgeryStart.format('YYYY-MM-DD') + ' ' + curStep.StartTime,
            'YYYY-MM-DD HH:mm:ss');
        
        var surgeryFinish = surgeryStart.add(surgery.TotalMinutes, 'minutes');
        var stepFinish = stepStart.add(curStep.StepDuration, 'minutes');
        
        var surgerySpan = Math.floor(surgeryFinish.diff(moment()) / 1000);
        var stepSpan = Math.floor(stepFinish.diff(moment()) / 1000);

        var surgeryMins = surgerySpan > 0 ? Math.floor(surgerySpan / 60) : Math.ceil(surgerySpan / 60);
        var stepMins = stepSpan > 0 ? Math.floor(stepSpan / 60) : Math.ceil(stepSpan / 60);
        
        var surgerySecs = ('00' + Math.abs(surgerySpan % 60)).slice(-2);
        var stepSecs = ('00' + Math.abs(stepSpan % 60)).slice(-2);

        procedureCountdownDiv.text(surgeryMins + ':' + surgerySecs);
        stepCountdownDiv.text(stepMins + ':' + stepSecs);

        procedureCountdownDiv.removeClass('procedure-countdown-valid')
            .removeClass('procedure-countdown-error')
            .addClass(surgerySpan > 0 ? 'procedure-countdown-valid' : 'procedure-countdown-error');

        stepCountdownDiv.removeClass('step-countdown-valid')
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
     * Displays the Select Surgery Counts modal
     */
    var showSelectSurgeryCountsModal = function () {
        tabOpen = true;
        $('#select-counts-modal').modal('show');

        initSliders();
    };

    /**
     * Displays the Select Surgery Counts modal
     */
    var showSurgeryDebriefModal = function () {
        $('#surgery-debrief-modal').modal('show');

        dashboard.getDebriefPhrases(surgery.FlowID, surgery.SurgeryID,
            function(data) {
                var context = data;

                context.SelectedRoomSetup =
                    _.find(data.RoomSetups, { RoomSetupID: surgery.RoomSetupID });
                context.FlowSteps = flowSteps;
                context.Roles = window.APP_ROLES_NAMES;

                context.Surgery = surgery;
                context.Messaging = surgeryCommunication;

                var debriefTemplate = hbr.compile(surgeryDebriefTemplate);
                $('.surgery-debrief-element').html(debriefTemplate(context));

                $('select.flow-room-setup').val(surgery.RoomSetupID);

                // wire up select boxes to their appropriate initial values
                $.each($('div.category-phases select'), function(index, element) {
                    var select = $(element);
                    var initialValue = select.data('initial-value');
                    if (initialValue != '')
                        select.val(initialValue);
                });
            });
    };

    /**
     * Commit changes to surgery debrief properties
     */
    var updateSurgeryDebrief = function () {
        var revisedPhrases = new Array();

        // make sure all active phrases have step & role assigned
        $.each($('div.category-phrase'), function(index, flowPhraseElement) {
            var flowPhrase = $(flowPhraseElement);
            var phraseActive = flowPhrase.find('input').is(':checked');
            var stepId = flowPhrase.find('select.flow-step-select').val();
            var roleId = flowPhrase.find('select.flow-role-select').val();
            var comments = flowPhrase.find('input.flow-surgery-comments').val();

            if (phraseActive) {

                if (stepId === '' || roleId === '') {
                    alert('Must provide step & role for all active phrases');
                    revisedPhrases = null;
                    return false;
                }
            }
            revisedPhrases.push({
                SmartPhraseID: flowPhrase.data('smart-phrase'),
                PhraseActive: phraseActive,
                FlowStepID: stepId,
                RoleID: roleId,
                PhraseComment: comments
            });
        });

        if (revisedPhrases == null)
            return;

        dashboard.updateDebrief(surgery.FlowID, surgeryId, revisedPhrases, function (data) {
            $('#surgery-debrief-modal').modal('hide');
        });
    }

    /*
     * Allow user to provider context for item being added
     */
    var showDebriefInsertModal = function(actionElement) {
        $('#debrief-insert-modal').modal('hide');
        $('#surgery-debrief-modal').modal('hide');

        $('#debrief-insert-modal').modal('show');

        var type = actionElement.data('type');
        var section = actionElement.data('section');

        var insertAction = 'Add action item for surgery';
        if (actionElement.data('type') === 'phrase') {
            insertAction = 'New smart phrase for category: ' + actionElement.data('section');
        }

        // preserve data to retrieve later
        $('.debrief-insert-button').data('type', type)
            .data('section', section);

        $('#debrief-insert-action').text(insertAction);
    };

    /**
     * Add item to debrief configuration for flow
     */
    var insertDebriefItem = function(actionButton) {
        var itemText = $('.debrief-item-title').val();

        if (itemText == '') {
            alert('Please provide a description');
            return;
        }

        var type = actionButton.data('type');
        var section = actionButton.data('section');

        if (type === 'phrase') {
            // insert new smart phrase
            dashboard.newSmartPhrase(section, itemText, function(data) {
                // refresh surgery debrief modal with new information
                showSurgeryDebriefModal();
            });
        } else {
            // add action item to surgery
            dashboard.newActionItem(surgeryId, itemText, function(data) {
                // refresh surgery debrief modal with new information
                showSurgeryDebriefModal();
            });
        }

        
    }

    /**
     * Displays the New Item For Surgery Use modal
     */
    var showNewItemSurgeryUseModel = function(itemType) {
        $('#new-item-modal').modal('show');

        item.find(itemType, null, null, function (items) {
            items = _.sortBy(items, 'ItemDescription');

            var newItemSelect = $('select.new-item-select');
            newItemSelect.empty();
            $('input.new-item-quantity').val();

            $.each(items, function(index, currentItem) {
                newItemSelect.append($('<option></option>').val(currentItem.ItemID).html(currentItem.ItemDescription));
            });
        });
    }

    /***
     * Add new item to surgery for use
     */
    var addNewItemSurgeryUse = function() {
        var quantity = $('.new-item-quantity').val();

        if (quantity == '') {
            alert('Please enter quantity');
            return;
        }
    }

    /**
     * Adjust the needle/sharps count
     */
    var adjustCounts = function (countType, increment) {
        var input = (countType == 'needle' ? '#needle-count-input' : '#sharp-count-input');
        var newVal = parseInt($(input).val()) + increment;

        $(input).val(newVal < 0 ? 0 : newVal);
    };

    /*
     * Advance to the next step
     */
    var nextFlowStep = function () {
        if (surgery.StepID == null) {
            dashboard.startSurgery(surgeryId, function (data) {
                loadSurgeryTimings();
                alert('Surgery is started');
            });
            return;
        }

        if (surgery.StepID == flowSteps.length) {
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
     * Toggle status of surgery delay
     */
    var toggleDelay = function() {
        if (surgery.DelayStartDateTime == null) {
            // start surgery delay
            var startTime = moment().format('YYYY-MM-DDTHH:mm:ss');
            surgery.DelayStartDateTime = startTime;

            dashboard.toggleDelay(surgeryId, startTime, null, null, function (data) {
                // delay started
            });
        } else {
            // prompt user to end surgery delay
            $('#delay-resume-modal').modal('show');

            dashboard.findSurgeryDelayReasons(function (reasons) {
                var delayReasonSelect = $('select.delay-reason-select');
                delayReasonSelect.empty();
                
                $.each(reasons, function (index, reason) {
                    delayReasonSelect.append($('<option></option>').val(reason.ReasonID).html(reason.ReasonDescription));
                });
            });
        }
    }

    /*
     * Resume surgery from surgery delay given delay reason
     */
    var resumeDelay = function () {
        var delayReason = $('.delay-reason-select').val();
        surgery.DelayStartDateTime = null;

        var endTime = moment().format('YYYY-MM-DDTHH:mm:ss');

        dashboard.toggleDelay(surgeryId, null, endTime, delayReason, function (data) {
            $('#delay-resume-modal').modal('hide');
        });
    }

    /*
     * Setup tray and other item count tabs
     * */
    var setupItemCountTabs = function() {

        surgery.getCardItemCounts(surgery.SurgeryID,
            function (data) {
                surgeryItemCounts = data;

                setupTab($('#tray-tab-content #supplies'), { ItemType: 'SUPPLY', Items: data.Supplies });
                setupTab($('#tray-tab-content #instruments'), { ItemType: 'INSTRUMENT', Items: data.Instruments });

                $.each(data.Trays, function (trayItemID, trayItems) {
                    // create the tab
                    $('<li><a href="#tab' +
                        trayItemID +
                        '" data-toggle="tab">' +
                        trayItems[0].ItemType +
                        '</a></li>').prependTo('#tray-tab-list');

                    // create the tab content
                    $('<div class="tab-pane" id="tab' +
                        trayItemID +
                        '" data-type="tray" data-tray-id="' +
                        trayItemID +
                        '"></div>').prependTo('#tray-tab-content');

                    setupTab($('#tray-tab-content .tab-pane[data-tray-id="' + trayItemID + '"]'),
                        { ItemType: 'INSTRUMENT', Items: trayItems });

                });

                // make the first tab active
                $('#tray-tab-list a:first').tab('show');


                $('#select-counts-modal').on('shown.bs.tab', function (e) {
                    // https://github.com/seiyria/bootstrap-slider/issues/396 - seiyria ticks not rendering in modal properly
                    initSliders();
                });
        });
    };

    /*
     * Send chat message to server
     * */
    var sendCommunication = function (chatSection) {
        var chatMessage = $('#' + chatSection + '-chat-text');

        var message = chatMessage.val();
        if (message == '')
            return;
    
        chatMessage.val('');
        communicator.sendSurgeryMessage(surgeryId, message, function (data) {
            loadChatPanels();
        });
    }

    /*
     * 
     * */
    var toggleSurgeonCommunicationPanel = function(sectionHeader) {
        if (sectionHeader.children("span").hasClass("pull-right icon-arrow-right")) {
            sectionHeader.children("span").removeClass("pull-right icon-arrow-right").addClass("pull-right icon-arrow-down");
        }
        else {
            sectionHeader.children("span").removeClass("pull-right icon-arrow-down").addClass("pull-right icon-arrow-right");
        }
        sectionHeader.next(".panelly").slideToggle(function () {
            var check = $(this).is(':hidden');
            if (check) {
                console.log('up');
            } else {
                console.log('down');
            }
        });
    }

    /*
     * Traverse tabs recursively, populate item table with data
     * */
    var setupTab = function (currentTab, context) {

        var usageTotal = 0;
        var addedTotal = 0;
        $.each(context.Items,
            function(index, item) {
                var sliderLabels = '[';
                var strDelim = '';

                for (var index = 0; index <= item.Quantity; index++) {
                    sliderLabels += strDelim + index;
                    strDelim = ',';
                }

                sliderLabels += ']';

                item.SliderLabels = sliderLabels;

                usageTotal += item.Usage;
                var added = item.Usage - item.Quantity;
                if (added > 0)
                    addedTotal += added;
            });

        var itemCountsTemplate = hbr.compile(cardItemUseCountTemplate);
        currentTab.html(itemCountsTemplate(context));

        currentTab.find('.usage-count-custom').text(usageTotal);
        currentTab.find('.usage-count-added').text(addedTotal);
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});