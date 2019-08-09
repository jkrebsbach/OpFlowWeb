/**
 * /dashboard.html page.
 */
define([
    'jquery',
    'handlebars',
    'downloadjs',
    'lodash',
    'select2',
    'slider',
    'moment',
    'text!opflow/view/dashboard/app-content-header.html',
    'text!opflow/view/dashboard/flow-step-template.html',
    'text!opflow/view/dashboard/new-item-modal-template.html',
    'text!opflow/view/dashboard/card-historical-usage-template.html',
    'text!opflow/view/dashboard/use-counts.html',
    'text!opflow/view/dashboard/new-search-item-template.html',
    'text!opflow/view/dashboard/new-create-item-template.html',
    'text!opflow/view/dashboard/tray-questions.html',
    'text!opflow/view/dashboard/tray-audit-overview.html',
    'text!opflow/view/tray-rationalization/tray-configuration-item-list.html',   
    'opflow/controller/debrief',
    'opflow/controller/card-item-edit',
    'opflow/controller/surgery-procedure',
    'opflow/controller/surgery-surgeon',
    'opflow/controller/team-assignment-partial',
    'opflow/controller/tray-rationalization-partial',
    'opflow/model/cards',
    'opflow/model/dashboard',
    'opflow/model/flows',
    'opflow/model/item',
    'opflow/model/room',
    'opflow/model/surgery',
    'opflow/model/tray-rationalization',
    'opflow/controller/communicator-partial',
    'opflow/controller/flow-partial',
    'opflow/controller/lightbox-controller',
    'opflow/controller/room-setup-partial',
    'text!opflow/view/partials/surgery-surgeon-list.html',
    'text!opflow/view/partials/surgery-user-grid.html',
    'text!opflow/view/partials/flow-procedure-list.html',
    'text!opflow/view/dashboard/room-summary.html',
    'text!opflow/view/card/shared-card-template.html',
    'text!opflow/view/partials/flow-step-instructions-template.html'
], function (
    $,
    hbr,
    downloadjs,
    lodash,
    select2,
    slider,
    moment,
    headerTemplate,
    flowStepTemplate,
    newItemModalTemplate,
    cardHistoricalUsageTemplate,
    cardItemUseCountTemplate,
    newSearchItemTemplate,
    newCreateItemTemplate,
    trayQuestionsTemplate,
    trayAuditTemplate,
    trayRationalizationTemplate,
    debriefController,
    cardItemEditController,
    surgeryProcedureController,
    surgerySurgeonController,
    teamAssignmentController,
    trayRationalizationPartial,
    cards,
    dashboard,
    flows,
    item,
    room,
    surgery,
    trayRationalization,
    communicatorPartial,
    flowPartial,
    lightboxPartial,
    roomSetupPartial,
    surgeryListTemplate,
    surgeryUserGridTemplate,
    flowProcedureListTemplate,
    roomSummaryTemplate,
    cardTemplate,
    flowStepInstructionsTemplate
) 
{
    // Which card, flow, patient, and room are assigned to this surgery
    var surgeryId = window.currentSurgeryId();

    var roomSetup;

    var activeCountTab = null;
    var flowSteps = null;
    var trays = null;
    var collections = null;
    var proposedTrays = null;
    var curStep = null;
    var remainingTime = 0;

    var compiledHeaderTemplate = hbr.compile(headerTemplate);
    var compiledFlowStepTemplate = hbr.compile(flowStepTemplate);
    var itemCountsTemplate = hbr.compile(cardItemUseCountTemplate);
    var compiledNewSearchItemTemplate = hbr.compile(newSearchItemTemplate);
    var compiledNewCreateItemTemplate = hbr.compile(newCreateItemTemplate);
    var compiledTrayQuestionsTemplate = hbr.compile(trayQuestionsTemplate);
    var compiledCardTemplate = hbr.compile(cardTemplate);
    var compiledNewItemModalTemplate = hbr.compile(newItemModalTemplate);
    var compiledTrayAuditTemplate = hbr.compile(trayAuditTemplate);
    var compiledTrayRationalizationTemplate = hbr.compile(trayRationalizationTemplate);
            
        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {
            var $contentAppHeading = $('#content-app-heading');

            communicatorPartial.setupSurgeryChangedMethod(surgeryChanged);

            $('#exit').click(function () {
                screenfull.exit();
            });

            var $selectCountsModal = $('#select-counts-modal');

            $selectCountsModal.on('click', '.update-use-count-button', function (e) {
                updateSurgeryItemUseCounts();
            });

            $selectCountsModal.on('click', '.new-item-btn', function (e) {
                showNewItemSurgeryUseModel($(this));
            });

            $selectCountsModal.on('click', '.export-item-btn', function (e) {
                exportItemCsv($(this));
            });

            $selectCountsModal.on('click', '.save-configuration-btn', saveTrayProposal);
            $selectCountsModal.on('click', '.export-configuration-btn', exportTrayProposal);
            $selectCountsModal.on('click', '.audit-complete-btn', completeTrayAudit);
            $selectCountsModal.on('click', '#manage-tray-btn', trayRationalizationPartial.manageProposals);
            $selectCountsModal.on('click', '#instrument-tray-btn', trayRationalizationPartial.customInstrument);
            $selectCountsModal.on('click', '.item-delete', trayRationalizationPartial.deleteProposedTrayInstrument);
            
            $selectCountsModal.on('click', '.new-tray-button', function (e) {
                showNewItemSurgeryTrayModel($(this));
            });

            $selectCountsModal.on('click', '.select-all', function (e) {
                toggleSelectAll($(this));
            });

            $selectCountsModal.on('click', '.apply-filter-btn', function (e) {
                applyItemFilter($(this));
            });

            $selectCountsModal.on('click', '.clear-filter-btn', function (e) {
                clearItemFilter($(this));
            });

            $selectCountsModal.on('slideStop', '.slider', function (e) {
                calculateTotals();
            });

            $selectCountsModal.on('input', 'input.custom-item-added', function (e) {
                calculateTotals();
            });

            $selectCountsModal.on('change', 'select', function (e) {
                calculateTotals();
            });
            
            $selectCountsModal.on('click', 'input.item-count-pass', function (e) {
                calculateTotals();
            });

            $selectCountsModal.on('click', '.tray-opened-flag', function (e) {
                toggleTrayOpen($(this));
            });

            $('#new-item-modal').on('click', '.add-new-item-btn', function (e) {
                addNewItemSurgeryUse($(this));
            });

            $('#new-item-modal').on('click', '.extra-search-item-btn', function (e) {
                e.preventDefault();

                extraNewItemSurgeryUse($(this));
            });
            
            $('#new-item-modal').on('click', '.delete-search-item-btn', function (e) {
                e.preventDefault();

                deleteNewItemSurgeryUse($(this));
            });
            
            $('#new-item-modal').on('click', '.create-new-item-btn', function (e) {
                createNewItemSurgeryUse($(this));
            });
            
            $('#new-item-modal').on('click', '.extra-create-item-btn', function (e) {
                e.preventDefault();

                extraCreateNewItemSurgeryUse($(this));
            });
            
            $('#new-item-modal').on('click', '.delete-create-item-btn', function (e) {
                e.preventDefault();

                deleteCreateNewItemSurgeryUse($(this));
            });
            
            $('#new-item-modal').on('click', '.new-vendor-item-btn', function (e) {
                showNewVendorItem($(this));
            });

            $('#new-tray-modal').on('click', '.add-new-tray-button', function (e) {
                addNewTraySurgeryUse($(this));
            });

            // Event handler to update totals when custom usage changes
            $('#new-tray-modal').on('change', 'select.new-tray-category', function (e) {
                updateNewTrayOptions();
            });

            //// Event handler for Select Flow Step button
            $('#content-flow-steps').on('click', 'button.flow-step', function (e) {
                loadStepDetails($(this).data('step-id'));
            });

            // Event handler for Debrief modal dialog button
            $contentAppHeading.on('click', '#surgery-staff-change-modal-link', function (e) {
                showStaffChangeModal();
            });

            // Event handler for Counts modal dialog button
            $contentAppHeading.on('click', '#select-counts-modal-link', function (e) {
                showSelectSurgeryCountsModal();
            });
            
            // Event handler for Counts modal dialog button
            $contentAppHeading.on('click', '#historical-usage-modal-link', function (e) {
                showHistoricalUsageModal();
            });

            // Event handler for Increase Count button
            $contentAppHeading.on('click', '.count-increase', function (e) {
                adjustCounts($(this).data('type'), +1);
            });

            // Event handler for Decrease Count button
            $contentAppHeading.on('click', '.count-decrease', function (e) {
                adjustCounts($(this).data('type'), -1);
            });

            // Event handler for Decrease Count button
            $contentAppHeading.on('click', '.user-remove-sign', function (e) {
                removeUser($(this));
            });

            // Event handler for Next Step button
            $('#content-flow-steps').on('click', '#next-flow-step-link', function (e) {
                nextFlowStep();
            });

            // Event handler for Toggle Delay button
            $('#content-flow-steps').on('click', '#delay-toggle-button', function (e) {
                toggleDelay();
            });

            // Event handler for Debrief modal dialog button
            $('#debrief-modal-container').on('click', '.staff-change-submit-button', function (e) {
                updateStaffChanges();
            });

            // Event handler for Toggle Delay button
            $('#delay-resume-modal').on('click', '.resume-surgery-delay-button', function (e) {
                resumeDelay();
            });

            $('#delay-resume-modal').on('click', '.delay-append-button', function (e) {
                showCustomDelayModal();
            });

            $('#custom-delay-reason-modal').on('click', '.add-delay-reason-button', function (e) {
                addCustomDelayReason();
            });

            // Event handler for Select Card modal
            $('#card-items').on('click', '#edit-card-item-modal-link', function (e) {
                showEditCardModal();
            });

            // Event handler for Select Card modal
            $('#card-items').on('click', '#add-card-item-modal-link', function (e) {
                showAddCardItemModal();
            });

            // Event handler for Toggle Delay button
            $('#dashboard-help-btn').on('click', function (e) {
                $('#dashboard-help-modal').modal('show');
            });

            // Event handler for Toggle Delay button
            $('#dashboard-notify-btn').on('click', function (e) {
                notifyAdministrator();
            });

            $('.select2Theme').select2({ width: '300px' });


            // Populate the page with data
            refreshPage();

            debriefController.assignRefreshCommand(refreshPage);
        };

        var stepStatusClass = function (statusName) {
            switch (statusName) {
                case 'O':
                    return 'btn-success';
                case 'U':
                    return 'btn-danger';
                default:
                    return 'btn-default';
            }
        };

        var getActiveTab = function() {
            var $activeCategory = $('#categories-tab div.category-tab.active');

            if ($activeCategory.attr('id') == 'counts-tab') {
                return $('#counts-tab div.tab-pane.active');
            }

            return $activeCategory;
        };

        var tabOpen = false;
        var slidersObjects = {};

        var initSliders = function () {
            calculateTotals();

            // make sure we've opened the tab window
            if (!tabOpen)
                return;

            var $activeTab = getActiveTab();

            if ($activeTab.length > 0 && slidersObjects[$activeTab.attr('id')] == null) {
                // Dynamic visibility on supply tab causing headaches
                if ($activeTab.data('type') == 'SUPPLY')
                    $activeTab.find('.qty-setup').slider({});
                else
                    $activeTab.find('.slider').slider({});

                slidersObjects[$activeTab.attr('id')] = true;
            }
        };

        var surgeryChanged = function (propertyName, surgeryId) {
            // redraw appropriate section of dashboard based on propertyName
            if (propertyName == 'FLOW') {
                loadSurgeryTimings();
            }
        };

        var updateSurgeryItemUseCounts = function () {
            var updatedItemCounts = new Array();
            var updatedProposedCounts = new Array();
            var updatedInstrumentCounts = new Array();
            var updatedAnswers = new Array();
            var surgeryCpts = new Array();

            var proceed = true;

            var $countTabs = $('#tray-tab-content div.tab-pane');
            $countTabs = $.merge($countTabs, $('#supplies'));
            $countTabs = $.merge($countTabs, $('#instruments'));

            $.each($countTabs, function (typeIndex, itemTypeElement) {
                    var $currentType = $(itemTypeElement);
                    var itemType = $currentType.data('type');
                    var trayId = $currentType.data('tray-id');

                    $.each($currentType.find('tr.item-usage-count'),
                        function (index, itemCountRowElement) {
                            var $itemCountRow = $(itemCountRowElement);

                            if (itemType == 'collection') {
                                trayId = $itemCountRow.data('tray-id');
                            }

                            var itemCount = {
                                ItemID: $itemCountRow.data('item-id'),
                                TrayID: trayId,
                                UsageType: $itemCountRow.find('.item-usage-type').val(),
                                RoleID: $itemCountRow.find('.item-requestor').val(),
                                Usage: $itemCountRow.find('input.qty-usage').val(),
                                Setup: $itemCountRow.find('input.qty-setup').val()
                            };

                            var customUsage = $itemCountRow.find('input.custom-item-added').val();
                            if (customUsage != '') {
                                itemCount.Usage = customUsage;
                            }

                            if (itemType == 'SUPPLY') {
                                if (itemCount.Usage != itemCount.Setup) {
                                    if (itemCount.Requestor == '' || itemCount.UsageType == '') {
                                        alert('Supply & usage don\'t match - Please provide requestor & reason for used supplies not open at setup');
                                        proceed = false;
                                        return false;
                                    }
                                }
                            }

                            if (itemType == 'tray' || itemType == 'collection')
                                updatedInstrumentCounts.push(itemCount);
                            if (itemType == 'proposed')
                                updatedProposedCounts.push(itemCount);
                            else
                                updatedItemCounts.push(itemCount);
                        });

                    // check if we are safe to save
                    if (!proceed)
                        return false;
                    
                    $.each($currentType.find('div.tray-question'),
                        function (index, trayQuestionElement) {
                            var $trayQuestion = $(trayQuestionElement);

                            var trayQuestion = {
                                QuestionID: $trayQuestion.data('question-id'),
                                Answer: $trayQuestion.find('input').val()
                            };
    
                            updatedAnswers.push(trayQuestion);
                        });
                });

            // check if we are safe to save
            if (!proceed)
                return false;

            surgeryCpts.push($('#cpt-code-1').val());
            surgeryCpts.push($('#cpt-code-2').val());
            surgeryCpts.push($('#cpt-code-3').val());
            surgery.CountComments = $('#count-comments').val();

            $('#select-counts-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            surgery.updateItemUsedQuantity(surgeryId, updatedItemCounts, updatedInstrumentCounts, updatedProposedCounts, updatedAnswers, surgeryCpts, surgery.CountComments, function (data) {
                window.location.reload();
            });
        };

        var updateStaffChanges = function (button) {
            var staffChange = $("input[name='staff-changes']:checked").val();
            surgery.StaffChange = staffChange;

            surgery.updateStaffChange(surgeryId, staffChange, function (data) {
                $('#surgery-staff-change-modal').modal('hide');
                renderStaffChanges();
            });
        };

        var validateAudit = function(instrumentId, trayId, quantity) {
            if (trayId == null)
                return;

            var $instrument = $('.instrument-row[data-instrument-id=' + instrumentId + ']');
            if ($instrument.length == 0) 
                return;

            var proposedQty = $instrument.find('.config-quantity').val();
            proposedQty = proposedQty == '' ? 0 : parseInt(proposedQty);

            if (quantity > proposedQty) {
                $instrument.addClass('highlight-tray');
                $instrument.prop('title', 'Usage ' + quantity + ' exceeds proposed tray quantity ' + proposedQty);
            } else {
                $instrument.removeClass('highlight-tray');
                $instrument.prop('title', '');
            }
        };

        var calculateTotals = function () {
            var $activeTab = getActiveTab();
            var itemRows = $activeTab.find('tr.item-usage-count');
            var itemType = $activeTab.data('type');

            var totalSetup = 0;
            var totalQuantity = 0;
            var usageCount = 0;
            var addedCount = 0;
            var totalCount = 0;

            $.each(itemRows,
                function (index, itemRowElement) {
                    var $itemRow = $(itemRowElement);
                    var $qtyUsage = $itemRow.find('input.qty-usage');

                    var itemSetup = $itemRow.find('input.qty-setup').val();
                    var itemUsage = $qtyUsage.val();
                    var itemQuantity = $qtyUsage.data('slider-max');
                    var itemAdded = $itemRow.find('.custom-item-added').val();

                    itemSetup = itemSetup === '' ? 0 : parseInt(itemSetup);
                    itemUsage = itemUsage === '' ? 0 : parseInt(itemUsage);
                    itemQuantity = itemQuantity === '' ? 0 : parseInt(itemQuantity);
                    itemAdded = itemAdded === '' ? 0 : parseInt(itemAdded);

                    if (itemType == 'SUPPLY') {
                        $itemRow.removeClass('highlight-tray');
                        $itemRow.prop('title', '');

                        var $usageSlider = $qtyUsage.closest('div.usage-slider');
                        if (itemSetup == -1) {
                            $usageSlider.hide();
                            $itemRow.find('select').hide();
                        } else {
                            $usageSlider.show();
                            $qtyUsage.slider({});
                        
                            if ((itemUsage + itemAdded) != itemSetup) {
                                var requestor = $itemRow.find('.item-requestor').val();
                                var usageType = $itemRow.find('.item-usage-type').val();

                                $itemRow.find('select').show();

                                if (requestor == '' || usageType == '') {
                                    $itemRow.addClass('highlight-tray');
                                    $itemRow.prop('title', 'Provide requestor and usage type for item');
                                }
                            } else {
                                $itemRow.find('select').hide();
                            }

                        }
                    }

                    if (itemSetup < 0) itemSetup = 0;
                    if (itemUsage < 0) itemUsage = 0;

                    var itemTotal = itemUsage + itemAdded;

                    validateAudit($itemRow.data('item-id'), $itemRow.data('tray-id'), itemTotal);

                    totalSetup += itemSetup;
                    totalQuantity += itemQuantity;
                    usageCount += itemUsage;
                    addedCount += itemAdded;
                    totalCount += itemTotal;

                    $itemRow.find('.item-count-total').text(itemTotal == 0 ? '' : itemTotal);
                });
            
            $('.setup-count-grand-total').text(totalSetup);
            $('.item-count-grand-total').text(totalQuantity);

            $('.usage-count-usage').text(usageCount);
            $('.usage-count-added').text(addedCount);
            $('.usage-count-total').text(totalCount);

            if (usageCount > 0) {
                // Make sure "tray opened" is active
                var $trayOpenFlag = $activeTab.find('.tray-opened-flag');
                if (!$trayOpenFlag.is(':checked')) {
                    $trayOpenFlag.prop('checked', true);
                    toggleTrayOpen($trayOpenFlag);
                }
            }
        };

        var toggleSelectAll = function ($toggleSwitch) {
            var countIndex = $toggleSwitch.data('count-index');
            var $activeTab = getActiveTab();

            $activeTab.find('input[data-count-index="' + countIndex + '"]')
                .prop('checked', toggleSwitch.is(':checked'));
        };

        var applyItemFilter = function ($filterButton) {
            var $panel = $filterButton.closest('.tab-pane');
            var filterText = $panel.find('.filter-text').val();
            applyFilter(filterText, $panel);
        };

        var clearItemFilter = function ($filterButton) {
            var $panel = $filterButton.closest('.tab-pane');
            $panel.find('.filter-text').val('');
            
            applyFilter('', $panel);
        };

        var applyFilter = function (filterText, $panel) {
            filterText = filterText.toLowerCase();

            // foreach row in panel
            $.each($panel.find('.item-usage-count'), function() {
                var $itemRow = $(this);
                if (filterText == '') {
                    $itemRow.show();
                    return;
                }

                var itemDesc = $itemRow.find('.item-description').text();
                var showItem = (itemDesc.toLowerCase().indexOf(filterText) !== -1);
                if (showItem)
                    $itemRow.show();
                else
                    $itemRow.hide();
            });
        };

        /**
         * Refresh all tabs on the page.
         */
        var refreshPage = function () {
            surgery.get(surgeryId,
                function (data) {
                    if (data == null) {
                        alert('No data available:  No surgery selected.');
                        return;
                    }

                    surgery.map(data);

                    $('#card-description').text(surgery.CardDescription);
                    debriefController.loadDebriefSurgery(surgery);
                    surgeryProcedureController.loadProcedureEditSurgery(surgery);
                    surgerySurgeonController.loadSurgeonEditSurgery(surgery);
                    teamAssignmentController.loadSurgery(surgeryId);

                    flowPartial.setFlowId(surgery.FlowID);
                    flowPartial.setSurgeryId(surgery.SurgeryID);
                    flowPartial.refreshPage(null);
                    
                    // Populate page header
                    curStep = null;

                    flows.getSurgeryTimings(surgery.FlowID, surgeryId, function (data) {
                        flowSteps = data;

                        $.each(flowSteps,
                            function (index, flowStep) {
                                flowStep.ButtonCss = stepStatusClass(flowStep.StepStatus);

                                if (flowStep.StepStatus == 'O') {
                                    surgery.StepID = flowStep.StepID;
                                    curStep = flowStep;
                                    var remainingSteps = _.filter(flowSteps, function (o) { return o.StepSequence >= curStep.StepSequence; });
                                    remainingTime = _.sumBy(remainingSteps, 'StepDuration');
                                }

                                if (surgery.PatientInTime == null && flowStep.PatientIn) {
                                    surgery.PatientInTime = flowStep.EstStartDateTime;
                                }
                                if (surgery.PatientOutTime == null && flowStep.PatientOut) {
                                    surgery.PatientOutTime = flowStep.EstStartDateTime;
                                }
                            });

                        if (surgery.PatientOutTime == null) {
                            surgery.PatientOutTime = surgery.EstFinishDateTime;
                        }

                        var context = {
                            Header: surgery,
                            FlowSteps: flowSteps
                        };

                        $('#content-app-heading').html(compiledHeaderTemplate(context));
                        $('#content-flow-steps').html(compiledFlowStepTemplate(context));

                        renderStaffChanges();

                        if (stepTimingRefresh == null) {
                            // Refresh countdown timers every 1 seconds
                            stepTimingRefresh = setInterval(updateStepTimings, 1 * 1000);
                        }

                        // Additional header details go here...
                        loadRoomSummary();
                        loadSurgeryUsers();
                        loadSurgeryProcedures();
                        loadStepToDashboard();
                    });

                    loadCardItems();
                    loadRoomSetup();
                    setupItemCountTabs();
                });
        };

        var stepTimingRefresh = null;
        var flowStepRefresh = null;
        var loadSurgeryTimings = function () {
            // Populate page header
            curStep = null;

            flows.getSurgeryTimings(surgery.FlowID, surgeryId, function (data) {
                flowSteps = data;
                var finished = false;

                $.each(flowSteps,
                    function (index, flowStep) {
                        flowStep.ButtonCss = stepStatusClass(flowStep.StepStatus);

                        if (flowStep.StepStatus == 'C') {
                            finished = true;
                        }
                        if (flowStep.StepStatus == 'O') {
                            finished = false;
                            surgery.StepID = flowStep.StepID;
                            curStep = flowStep;
                            var remainingSteps = _.filter(flowSteps, function (o) { return o.StepSequence >= curStep.StepSequence; });
                            remainingTime = _.sumBy(remainingSteps, 'StepDuration');
                        }
                    });

                if (finished) {
                    surgery.SurgeryStatus = 'C';
                }

                var context = {
                    Header: surgery,
                    FlowSteps: flowSteps
                };

                $('#content-flow-steps').html(compiledFlowStepTemplate(context));

                loadStepToDashboard();
                refreshCountdownElements();
            });
        };

        var loadRoomSummary = function () {
            surgery.getRoomSummary(surgery.SurgeryID, function (data) {
                var compiledRoomSummary = hbr.compile(roomSummaryTemplate);
                var context = {
                    Surgery: surgery,
                    RoomSummary: data
                };

                $('#room-summary').html(compiledRoomSummary(context));
                refreshCountdownElements();
            });
        };


        var loadSurgeryProcedures = function () {
            surgery.getProcedures(surgery.SurgeryID,
                function (data) {
                    if (data.length == 0) {
                        $('#flow-procedure-list').html('No bundle assigned to surgery');
                    } else {
                        var procedureTemplate = hbr.compile(flowProcedureListTemplate);
                        $('#flow-procedure-list').html(procedureTemplate(data));
                    }
                });
        };

        var loadSurgeryUsers = function () {
            surgery.getUsers(surgery.SurgeryID,
                function (data) {
                    roomSetupPartial.injectSurgeryUsers(data);

                    $.each(data,
                        function (index, user) {
                            user.RoleColor = window.APP_ROLE_COLORS[user.RoleID];
                        });

                    var surgeons = _.filter(data, { RoleID: 1 });

                    var surgeonTemplate = hbr.compile(surgeryListTemplate);
                    var surgeonPanel = $('#flow-surgeon-list');
                    surgeonPanel.html(surgeonTemplate(surgeons));

                    var nonSurgeons = _.filter(data,
                        function (user) {
                            return user.RoleID != 1;
                        });
                    var userGridTemplate = hbr.compile(surgeryUserGridTemplate);
                    var userGridPanel = $('#surgery-user-grid');
                    userGridPanel.html(userGridTemplate(nonSurgeons));

                    // return any other messages for the primary surgeon
                    var primarySurgeon = _.first(surgeons, { RoleID: 1, OrderNbr: 1 });

                    communicatorPartial.init(surgery.SurgeryID, primarySurgeon, null);
                });
        };

        var loadCardItems = function () {
            if (surgery.CardID == null) {
                return;
            }

            surgery.getCardItems(surgery.SurgeryID, function (items) {
                    $('.card-target').each(function () {
                        var groups = _.groupBy(items, 'ItemType');
                        var groupData = new Array();
                        groupData.push({
                            GroupName: 'Equipment',
                            Items: groups.EQUIPMENT
                        });
                        groupData.push({
                            GroupName: 'Instrument',
                            Items: groups.INSTRUMENT
                        });
                        groupData.push({
                            GroupName: 'Medication',
                            Items: groups.MEDICATION
                        });
                        groupData.push({
                            GroupName: 'Supply',
                            Items: groups.SUPPLY
                        });
                        
                        $(this).html(compiledCardTemplate(groupData));
                    });
            });
        };

        var loadRoomSetup = function () {
            room.getSetup(surgery.RoomSetupID,
                function (data) {
                    if (data.length == 0)
                        return;

                    roomSetup = data[0];

                    var equipmentListTemplate = hbr.compile($('#equipment-list-template').html());
                    var equipmentPanel = $('.equipment-table-list');
                    equipmentPanel.html(equipmentListTemplate(roomSetup.SetupEquipment));

                    // Render the room setup image in the Room tab
                    roomSetupPartial.showRoomSetup(surgery.RoomSetupID, true, function () { });

                });
        };

        var loadStepDetails = function (stepId) {
            loadInstructions(stepId);
            loadMediaImages(stepId);

            $('.start-notification-content').text(getStepNotification(stepId, 1));
            $('.end-notification-content').text(getStepNotification(stepId, 2));


            $('#flowStepButtons .btn').removeClass('btn-info');

            if (stepId != null) {
                var $button = $('#flowStepButtons [data-step-id="' + stepId + '"]');
                if (!$button.hasClass('btn-success'))
                    $button.addClass('btn-info');
            }
        };

        var renderStaffChanges = function () {

            if (surgery.StaffChange == null)
                surgery.StaffChange = 'YES';

            var $staffButton = $('#surgery-staff-change-modal-link');
            $staffButton.removeClass('btn-success')
                .removeClass('btn-warning')
                .removeClass('btn-danger')
                .html('Staff Changes: ' + surgery.StaffChange);

            if (surgery.StaffChange == 'YES')
                $staffButton.addClass('btn-success');
            if (surgery.StaffChange == 'ASK')
                $staffButton.addClass('btn-warning');
            if (surgery.StaffChange == 'NO')
                $staffButton.addClass('btn-danger');

            $('input[name="staff-changes"][value="' + surgery.StaffChange + '"]').prop('checked', true);
        };

        var getStepNotification = function (stepId, typeId) {
            var steps = flowPartial.getSteps();

            if (steps == null || stepId == null)
                return 'No active step';

            var step = _.find(steps, { StepID: stepId });

            if (step == null || step.StepNotifications == null)
                return 'No notifications defined';

            var phaseNotification = _.filter(step.StepNotifications, { NotificationType: typeId });

            if (phaseNotification.length == 0)
                return 'No notification defined';

            return phaseNotification[0].FlowMessage;
        };

        var loadMediaImages = function (stepId) {
            var steps = flowPartial.getSteps();

            if (steps == null || stepId == null)
                return;

            var step = _.find(steps, { StepID: stepId });

            if (step == null)
                return;

            var imageContent = hbr.compile($('#media-image-template').html());
            $('.media-images').html(imageContent(step.FlowImages));

            imageContent = hbr.compile($('#media-overview-image-template').html());
            $('.media-overview-images').html(imageContent(step.FlowImages));

            var flowImages = $('img.flow-image');
            $.each(flowImages,
                function (index, flowImage) {
                    var flowImageId = $(flowImage).data('id');
                    flows.getFlowImage(surgery.FlowID,
                        flowImageId,
                        function (data) {
                            $(flowImage).attr('src', data.DocumentBytes);
                        });
                });
        };

        var loadInstructions = function (stepId) {
            var steps = flowPartial.getSteps();

            if (steps == null)
                return;

            var roleInstructions = new Array();

            var step = _.find(steps, { StepID: stepId });
            if (step != null) {
                roleInstructions = _.orderBy(step.RoleInstructions, ['SortIndex']);
            }

            var stepInstructionTemplate = hbr.compile(flowStepInstructionsTemplate);
            $.each(roleInstructions,
                function (index, roleInstruction) {
                    roleInstruction.RoleColor = window.APP_ROLE_COLORS[roleInstruction.RoleID];
                    roleInstruction.RoleDescription =
                        _.find(window.APP_ROLES_NAMES, { RoleID: roleInstruction.RoleID }).RoleName;
                });

            $('.flow-step-instructions').html(stepInstructionTemplate(roleInstructions));
        };

        var loadStepToDashboard = function () {
            if (surgery.SurgeryStatus == 'C') {
                $('#next-flow-step-link').text('CLOSED')
                    .attr('disabled', 'disabled')
                    .attr('title', 'Surgery is closed');
            } else if (surgery.StepID == null) {
                $('#next-flow-step-link').text('START')
                    .attr('title', 'Begin setup for procedure');
            } else if (surgery.StepID == _.last(flowSteps).StepID) {
                $('#next-flow-step-link').text('FINISH')
                    .attr('title', 'Conclusion of surgery');
            } else {
                $('#next-flow-step-link').text('NEXT')
                    .attr('title', 'Progress to next step');
            }

            var showStep = surgery.StepID;

            loadStepDetails(showStep);
        };

        var procedureCountdownDiv = null;
        var stepCountdownDiv = null;
        var delayCountdownDiv = null;
        var delayCountdownIcon = null;

        var refreshCountdownElements = function () {
            procedureCountdownDiv = $('#procedure-countdown');
            stepCountdownDiv = $('#step-countdown');
            delayCountdownDiv = $('#delay-countdown');
            delayCountdownIcon = $('#delay-countdown-icon');
        };

        var updateStepTimings = function () {
            if (procedureCountdownDiv == null) {
                return; // error condition
            }


            if (surgery == null || surgery.StepID == null || curStep == null || !curStep.DashboardTime) {
                stepCountdownDiv.html('N/A');
                procedureCountdownDiv.html('N/A');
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

            var surgeryStart = (surgery.ActualStartDateTime == null ? moment() : moment(surgery.ActualStartDateTime));
            var stepStart = moment(surgeryStart.format('YYYY-MM-DD') + ' ' + curStep.StartTime);

            var surgeryFinish = stepStart.clone().add(remainingTime, 'minutes');
            var stepFinish = stepStart.add(curStep.StepDuration, 'minutes');

            var surgerySpan = Math.floor(surgeryFinish.diff(moment()) / 1000);
            var stepSpan = Math.floor(stepFinish.diff(moment()) / 1000);

            var surgeryMins = surgerySpan > 0 ? Math.floor(surgerySpan / 60) : Math.ceil(surgerySpan / 60);
            var stepMins = stepSpan > 0 ? Math.floor(stepSpan / 60) : Math.ceil(stepSpan / 60);

            var surgerySecs = ('00' + Math.abs(surgerySpan % 60)).slice(-2);
            var stepSecs = ('00' + Math.abs(stepSpan % 60)).slice(-2);

            procedureCountdownDiv.html(surgeryMins + ':' + surgerySecs);
            stepCountdownDiv.html(stepMins + ':' + stepSecs);

            procedureCountdownDiv.removeClass('procedure-countdown-valid')
                .removeClass('procedure-countdown-error')
                .addClass(surgerySpan > 0 ? 'procedure-countdown-valid' : 'procedure-countdown-error');

            stepCountdownDiv.removeClass('step-countdown-valid')
                .removeClass('step-countdown-error')
                .addClass(surgerySpan > 0 ? 'step-countdown-valid' : 'step-countdown-error');
        };

        /**
         * Displays the Select Surgery Counts modal
         */
        var showSelectSurgeryCountsModal = function () {
            tabOpen = true;
            $('#select-counts-modal').modal('show');

            initSliders();

            trayRationalization.getTrayRationalization(function(data) {
                trayRationalizationPartial.init(data.Specialties, data.Trays, data.Surgeons, data.Questions, data.Vendor, refreshAuditsModal);

                surgery.getTrayAudits(surgeryId,
                    function(data) {
                        $('#count-audit').html(compiledTrayAuditTemplate(data));
                        $('#count-audit .select2').select2({ width: '300px' });

                        var $trays = $('.tray-audit-summary');
                        $.each($trays,
                            function(idx, dom) {
                                data.Instruments = data.Audits[idx].Instruments;
                                data.ProposedTray = data.Audits[idx];
                                $(dom).find('.item-overview').html(compiledTrayRationalizationTemplate(data));
                            });

                        $.each($('select.initializable'),
                            function(index, select) {
                                var $select = $(select);
                                $select.val($select.data('original-value'));
                            });
                    });
            });
        };

    var refreshAuditsModal = function() {
        $('#select-counts-modal').modal('hide');
        showSelectSurgeryCountsModal();
    };

    var saveTrayProposal = function() {
        var $traySummary = $(this).closest('.tray-audit-summary');
        var proposedTrayId = $traySummary.data('tray-id');
        var specialtyId = $traySummary.data('specialty-id');
        var $trayInstruments = $traySummary.find('.tray-configuration-instruments .instrument-row');
        var instruments = new Array();
        var proceed = true;

        if (specialtyId == '') {
            alert('No specialty assigned to proposed tray - Please provide specialty');
            return;
        }

        $.each($trayInstruments, function(idx, row) {
            var $row = $(row);
            var instrumentId = $row.data('instrument-id');
            var quantity = $row.find('.config-quantity').val();
            var reason = $row.find('.config-reason').val();
            var comments = $row.find('.config-comments').val();
            var categoryId = $row.find('.config-category').val();
            var eponymId = $row.find('.config-eponym').val();
            var typeId = $row.find('.config-type').val();
            var description = $row.find('.config-description').val();
            var size = $row.find('.config-size').val();
            var sequence = $row.find('.config-sequence').val();
                
            if (_.find(instruments, {'Sequence' : sequence}) != null) {
                alert('Error - Sequence: ' + sequence + ' found multiple times.');
                proceed = false;
                return false;
            }

            instruments.push({
                InstrumentID: instrumentId,
                Quantity: quantity,
                Reason: reason,
                Comments: comments,
                CategoryID: categoryId,
                EponymID: eponymId,
                TypeID: typeId,
                Description: description,
                Size: size,
                Sequence: sequence
            });
        });

        if (!proceed)
            return;

        trayRationalization.updateProposedTrayItems(proposedTrayId, instruments, function(data) {
            alert('Saved');
        });
    };
    var exportTrayProposal = function() {
        var type = $(this).data('type');
        var $traySummary = $(this).closest('.tray-audit-summary');
        var proposedTrayId = $traySummary.data('tray-id');
        var proposedName = $traySummary.data('tray-name');
        trayRationalization.getProposedTrayExport(proposedTrayId, type, function(data) {
            var filename = (type == 'surgical' ? proposedName + ' Proposed Tray Configuration - SURGICAL TECH.csv'
                : proposedName + ' Proposed Tray Configuration - SPECIALIST.csv');
            var contentType = 'data: application/csv';
            download(data, filename, contentType);
        });
    };
    var completeTrayAudit = function() {
        var $traySummary = $(this).closest('.tray-audit-summary');
        var proposedTrayId = $traySummary.data('tray-id');
        var scrubTechUserId = $traySummary.find('.scrub-tech-user').val();
        
        if (scrubTechUserId == null || scrubTechUserId == '') {
            alert('Please select auditing scrub technician');
            return;
        }

        trayRationalization.updateCaseAudit(proposedTrayId, surgeryId, scrubTechUserId, 'A', function(data) {
            $traySummary.find('.scrub-tech-user').prop('disabled', 'disabled');
            $traySummary.find('.audit-comments').prop('disabled', 'disabled');
            $traySummary.find('.audit-complete-btn').prop('disabled', 'disabled').text('Audit Complete');
        });
    };

        /**
         * Displays the Select Staff Change modal
         */
        var showStaffChangeModal = function () {
            $('#surgery-staff-change-modal').modal('show');
            renderStaffChanges();
        };

        var showHistoricalUsageModal = function () {
            $('#historical-usage-modal').modal('show');

            cards.getUsageHistory(surgery.SurgeryID, function (data) {
                var compiledTemplate = hbr.compile(cardHistoricalUsageTemplate);

                $('#historical-usage-data').html(compiledTemplate(data));
            });
        };

    var modalItems = null;
        var showNewItemSurgeryUseModel = function ($button) {
            var itemType = $button.data('item-type');
            var trayId = $button.closest('.tab-pane').data('tray-id');

            var $modal = $('#new-item-modal');
            $modal.modal('show');
            var $modalBody = $modal.find('.modal-body');
            $modalBody.html('Loading...');

            var tab = {
                TrayID: trayId,
                ItemType: itemType
            };

            var countNeeded = (itemType == 'SUPPLY' ? true : null);

            item.find(itemType,
                trayId,
                countNeeded,
                function (items) {
                    items = _.sortBy(items, 'ItemDescription');
                    
                    modalItems = items;

                    var context = {
                        Tab: tab,
                        Items: items
                    };

                    $modal.find('.modal-body').html(compiledNewItemModalTemplate(context));
                    $modal.find('.select2Theme').select2({ width: '300px' });
                });
        };

    var exportItemCsv = function($button) {
        var trayId = $button.closest('.tab-pane').data('tray-id');
        var itemType = $button.closest('.tab-pane').data('type');

        item.getTrayExport(surgeryId, trayId, itemType, function (data) {
            //var base64 = contentType + ';base64,' + window.base64Encode(data);
            var contentType = 'application/csv';
            var filename = 'TrayItemExport.csv';
            download(data, filename, contentType);
        });
    };

    var showNewItemSurgeryTrayModel = function($button) {
        $('#new-tray-modal').modal('show');

        if (trays == null) {
            item.find('tray', null, null, function (trayResult) {
                trays = trayResult;
                item.find('collection', null, null, function (trayCollectionResult) {
                    collections = trayCollectionResult;
                    dashboard.getProposedTrays(function(proposedCallback) {
                        proposedTrays = proposedCallback;
                        updateNewTrayOptions();
                    });
                });
            });
        } else {
            updateNewTrayOptions();
        }
    };

    var updateNewTrayOptions = function() {
        var options;
        var category = $('select.new-tray-category').val();
        if (category == '') {
            options = _.union(trays, collections);
            options = _.sortBy(options, 'ItemDescription');
        } else if (category == 'tray') {
            options = trays;
        } else if (category == 'collection') {
            options = collections;
        } 
        
        var $newTraySelect = $('select.new-tray-select');
        $newTraySelect.empty();
                
        $.each(options,
            function (index, traySet) {
                $newTraySelect.append($('<option></option>').val(traySet.ItemID)
                    .html(traySet.ItemDescription));
            });

        if (category == '' || category == 'proposed') {
            $.each(proposedTrays, function (index, traySet) {
                $newTraySelect.append($('<option></option>').val('P:' + traySet.TrayProposalID)
                    .html('PROPOSED - ' + traySet.TrayName));
            });
        }
    };

        var addNewItemSurgeryUse = function ($button) {
            var items = new Array();

            $.each($('.search-item-pnl .extra-item'), function() {
                var $searchItem = $(this);

                var quantity = $searchItem.find('.new-item-quantity').val();
                var itemId = $searchItem.find('.new-item-select').val();

                var itemType = $button.data('item-type');
                var trayId = $button.data('tray-id');
                if (trayId == '')
                    trayId = null;

                if (quantity == '') {
                    alert('Please enter quantity');
                    return;
                }

                if (itemType == 'COLLECTION') {
                    // parse tray & item out from select val
                    var tokens = itemId.split('|');
                    itemId = tokens[0];
                    trayId = tokens[1];
                }

                items.push({
                    TrayID: trayId,
                    ItemID: itemId,
                    Quantity: quantity
                });
            });
            
            surgery.addSurgeryItem(surgeryId,
                items,
                function () {
                    $('#new-item-modal').modal('hide');
                    $('.new-item-quantity').val('0');

                    reloadCountsModal();
                });
        };

    var extraNewItemSurgeryUse = function($button) {
        var context = {
            Items: modalItems
        };

        var $pnl = $('#new-item-modal').find('.search-item-pnl');

        $pnl.append(compiledNewSearchItemTemplate(context));

        $pnl.constructor('.select2Theme').select2({ width: '300px' });
    };

    var deleteNewItemSurgeryUse = function($button) {
        var $row = $button.closest('.extra-item');

        $row.remove();
    };

    var reloadCountsModal = function() {
        $('#select-counts-modal').modal('hide');
        $('#select-counts-modal').modal('show');

        $('.tray-data').remove();
        setupItemCountTabs();
    };

    var createNewItemSurgeryUse = function($button) {
        var $modal = $('#new-item-modal');
        var trayId = $modal.find('.vendor-tray-name').val();
            
        var items = new Array();

        $.each($('.create-item-pnl .extra-item'), function() {
            var $extraItem = $(this);

            var instrumentName = $modal.find('.vendor-item-description').val();
            var instrumentNbr = $modal.find('.vendor-item-nbr').val();
            var quantity = $modal.find('.vendor-quantity').val();

            if (instrumentName == '') {
                alert('Please provide instrument name');
                return;
            }
        
            if (quantity == '') {
                alert('Please provide tray instrument quantity');
                return;
            }

            items.push({
                InstrumentName: instrumentName,
                InstrumentNbr: instrumentNbr,
                Quantity: quantity
            });
        });

        item.createTrayInstrument(trayId, items, function (data) {
            $modal.modal('hide');

            reloadCountsModal();
        });
    };

    var extraCreateNewItemSurgeryUse = function($button) {
        var $pnl = $('#new-item-modal').find('.create-item-pnl');
        $pnl.append(compiledNewCreateItemTemplate({}));
        
    };

    var deleteCreateNewItemSurgeryUse = function($button) {
        var $row = $button.closest('.extra-item');

        $row.remove();
    };

    var showNewVendorItem = function($button) {
        var $modal = $('#new-item-modal');
        $modal.find('.edit-item-field').show();

        var trayId = $button.data('tray-id');
        
        $('.new-vendor-item-btn').hide();

        item.getCollectionTrays(trayId, function(trays) {
            var $vendorTraySelect = $modal.find('.vendor-tray-name');
            $vendorTraySelect.empty();
            
            $.each(trays, function (index, tray) {
                    $vendorTraySelect.append($('<option></option>').val(tray.TrayID)
                        .html(tray.TrayName));
                });

            $modal.find('.vendor-item-description').val('');
            $modal.find('.vendor-item-nbr').val('');
            $modal.find('.vendor-quantity').val('1');
        });
    };

    var addNewTraySurgeryUse = function($button) {
        var itemId = $('.new-tray-select').val();

        if (itemId.indexOf('P:') >= 0) {
            var trayProposalId = itemId.replace('P:', '');
            surgery.addProposedTray(surgeryId, trayProposalId, function() {
                $('#new-tray-modal').modal('hide');

                reloadCountsModal();
            });
        } else {
            var items = [{
                TrayID: null,
                ItemID: itemId,
                Quantity: null
            }];

            surgery.addSurgeryItem(surgeryId,
                items,
                function () {
                    $('#new-tray-modal').modal('hide');

                    reloadCountsModal();
                });
        }
    };

        var adjustCounts = function (countType, increment) {
            var input = '#' + countType + '-count-input';
            var newVal = parseInt($(input).val()) + increment;

            $(input).val(newVal < 0 ? 0 : newVal);

            surgery.SharpCount = $('#sharps-count-input').val();
            surgery.NeedleCount = $('#needle-count-input').val();
            surgery.LapCount = $('#lap-count-input').val();
            surgery.SpecimenCount = $('#specimen-count-input').val();

            dashboard.updateHeaderCounts(surgeryId, surgery.SharpCount, surgery.NeedleCount, surgery.LapCount, surgery.SpecimenCount, null);
        };

        var removeUser = function ($button) {
            var deletion = confirm('Remove user from surgery?');

            if (!deletion)
                return;

            var userId = $button.data('user-id');
            surgery.removeUser(surgery.SurgeryID, userId, function (data) {
                window.location.reload();
            });
        };

        var nextFlowStep = function () {
            var curTime = moment().format('YYYY-MM-DDTHH:mm:ss');

            if (surgery.StepID == null) {
                surgery.ActualStartDateTime = curTime;

                communicatorPartial.advanceSurgery(surgeryId,
                    curTime,
                    true,
                    function (data) {
                        // No action - catch it from web socket
                    });
                return;
            }

            communicatorPartial.advanceSurgery(surgeryId,
                curTime,
                false,
                function (data) {
                    // No action - catch it from web socket
                });
        };

        /*
         * Toggle status of surgery delay
         */
        var toggleDelay = function () {
            if (surgery.DelayStartDateTime == null) {
                // start surgery delay
                var startTime = moment().format('YYYY-MM-DDTHH:mm:ss');
                surgery.DelayStartDateTime = startTime;

                communicatorPartial.toggleDelay(surgeryId,
                    startTime,
                    null,
                    null,
                    null,
                    function (data) {
                        // delay started
                    });
            } else {
                // prompt user to end surgery delay
                $('#delay-resume-modal').modal('show');

                dashboard.findSurgeryDelayReasons(function (reasons) {
                    var delayReasonSelect = $('select.delay-reason-select');
                    delayReasonSelect.empty();

                    $.each(reasons,
                        function (index, reason) {
                            delayReasonSelect.append($('<option></option>').val(reason.ReasonID)
                                .html(reason.ReasonDescription));
                        });
                });
            }
        };

        /*
         * Resume surgery from surgery delay given delay reason
         */
        var resumeDelay = function () {
            var delayReason = $('.delay-reason-select').val();
            surgery.DelayStartDateTime = null;

            var endTime = moment().format('YYYY-MM-DDTHH:mm:ss');

            communicatorPartial.toggleDelay(surgeryId,
                null,
                endTime,
                delayReason,
                null,
                function (data) {
                    $('#delay-resume-modal').modal('hide');
                });
        };

        var showCustomDelayModal = function () {
            $('.custom-delay-reason').val('');
            $('#custom-delay-reason-modal').modal('show');
        };

        /*
         * Resume surgery from surgery delay given delay reason
         */
        var addCustomDelayReason = function () {
            var delayReason = $('.custom-delay-reason').val();
            surgery.DelayStartDateTime = null;

            var endTime = moment().format('YYYY-MM-DDTHH:mm:ss');

            communicatorPartial.toggleDelay(surgeryId,
                null,
                endTime,
                null,
                delayReason,
                function (data) {
                    var customReasonId = data;
                    $('.delay-reason-select').append($('<option></option>')
                        .attr('value', customReasonId)
                        .text(delayReason));

                    $('#custom-delay-reason-modal').modal('hide');
                    $('#delay-resume-modal').modal('hide');
                });
        };

        var showEditCardModal = function () {
            $('#edit-card-modal').modal('show');

            cardItemEditController.showSurgeryEditCard(surgery.SurgeryID, surgery.CardID);
        };

        var showAddCardItemModal = function () {
            $('#add-card-item-modal').modal('show');

            cardItemEditController.showSurgeryAddItem(surgery.SurgeryID, surgery.CardID);
        };

        var toggleTrayOpen = function ($checkbox) {
            var trayStatus = $checkbox.is(':checked');
            var trayId = $checkbox.closest('.tray-data').data('tray-id');

            if (trayId == null)
                return;

            dashboard.toggleTrayOpen(surgeryId, trayId, trayStatus, function (data) {
                //no action needed
            });
        };

        /*
         * Notify OpFlow administrator that help is needed
         */
        var notifyAdministrator = function () {
            dashboard.notifyAdministrator(surgeryId,
                function () {
                    $('#dashboard-help-modal').modal('hide');
                    alert('An administrator has been notified.');
                });
        };

        /*
         * Setup tray and other item count tabs
         * */
        var setupItemCountTabs = function () {
            surgery.getCardItemCounts(surgery.SurgeryID,
                function (data) {
                    // reset sliders
                    slidersObjects = {};

                    setupTab($('#supplies'), { ItemType: 'SUPPLY', Items: data.Supplies, HideTrayOpened: true });
                    setupTab($('#instruments'), { ItemType: 'INSTRUMENT', Items: data.Instruments, HideTrayOpened: true });

                    $.each(data.Collections, function (trayIndex, collection) {
                        // create the tab
                        
                        $(tabElement(collection.ItemID + 'metric', collection.ItemDescription + ' Metrics', 'collection-tab')).prependTo('#tray-tab-list');
                        $(tabElement(collection.ItemID, collection.ItemDescription, 'collection-tab')).prependTo('#tray-tab-list');
                        
                        // create the tab content
                        $(tabContent(collection.ItemID + 'metric', 'collection')).prependTo('#tray-tab-content');
                        $(tabContent(collection.ItemID, 'collection')).prependTo('#tray-tab-content');

                        $('#tab' + collection.ItemID + 'metric').html(compiledTrayQuestionsTemplate(collection));

                        setupTab($('#tray-tab-content .tab-pane[data-tray-id="' + collection.ItemID + '"]'),
                            { ItemType: 'COLLECTION', Items: collection.CollectionItems, TrayOpened: (collection.CollectionItems.length > 0) });
                    });

                    $.each(data.ProposedTrays, function (trayIndex, tray) {
                        // create the tab
                        $(tabElement(tray.TrayID, tray.TrayItems[0].TrayName, 'proposed-tab')).prependTo('#tray-tab-list');

                        // create the tab content
                        $(tabContent(tray.TrayID, 'tray')).prependTo('#tray-tab-content');

                        setupTab($('#tray-tab-content .tab-pane[data-tray-id="' + tray.TrayID + '"]'),
                            { ItemType: 'PROPOSED', Items: tray.TrayItems, TrayOpened: tray.TrayOpened });
                    });

                    $.each(data.Trays, function (trayIndex, tray) {
                        // create the tab
                        $(tabElement(tray.TrayID, tray.TrayItems[0].TrayName, 'tray-tab')).prependTo('#tray-tab-list');

                        // create the tab content
                        $(tabContent(tray.TrayID, 'tray')).prependTo('#tray-tab-content');

                        setupTab($('#tray-tab-content .tab-pane[data-tray-id="' + tray.TrayID + '"]'),
                            { ItemType: 'INSTRUMENT', Items: tray.TrayItems, TrayOpened: tray.TrayOpened });
                    });

                    $.each(data.CptCodes, function(cptIndex, cptCode) {
                        $('#cpt-code-' + (cptIndex + 1)).val(cptCode.CptCode);
                    });
                    
                    $('#count-comments').val(surgery.CountsComment);

                    // make appropriate tab active
                    if (activeCountTab == null)
                        $('#tray-tab-list a:first').tab('show');
                    else {
                        $('.tray-data a[href="' + activeCountTab + '"]').tab('show');
                    }

                    $('#categories-tab-bar').on('shown.bs.tab', function (e) {
                        // https://github.com/seiyria/bootstrap-slider/issues/396 - seiyria ticks not rendering in modal properly
                        initSliders();
                        activeCountTab = e.target.hash;
                    });

                    $('#counts-tab').on('shown.bs.tab', function (e) {
                        // https://github.com/seiyria/bootstrap-slider/issues/396 - seiyria ticks not rendering in modal properly
                        initSliders();
                        activeCountTab = e.target.hash;
                    });
                });
        };

    var tabElement = function(id, title, customClass) {
        return '<li class="tray-data"><a href="#tab' +
            id +
            '" class="' + 
            customClass + 
            '" data-toggle="tab">' +
            title +
            '</a></li>';
    };

    var tabContent = function(id, itemType) {
        return  '<div class="tab-pane tray-data" id="tab' +
            id +
            '" data-type="' +
            itemType +
            '" data-tray-id="' +
            id +
            '"></div>';
    };

        /*
         * Traverse tabs recursively, populate item table with data
         * */
        var setupTab = function ($currentTab, context) {
            context.Roles = window.APP_ROLES_NAMES;

            context.UsageCount = 0;
            context.AddedCount = 0;
            $.each(context.Items,
                function (index, item) {
                    var sliderLabels = '["N/A"';
                    var sliderTicks = '[-1';
                    
                    for (var labelIndex = 0; labelIndex <= item.Quantity; labelIndex++) {
                        sliderLabels += ',"' + labelIndex + '"';
                        sliderTicks += ',' + labelIndex;
                    }

                    sliderLabels += ']';
                    sliderTicks += ']';

                    item.SliderTicks = sliderTicks;
                    item.SliderLabels = sliderLabels;

                    context.UsageCount += item.Usage;
                    var added = item.Usage - item.Quantity;
                    if (added > 0) {
                        context.AddedCount += added;
                        item.Usage = item.Quantity;
                        item.Added = added;
                    }
                }
            );

            $currentTab.html(itemCountsTemplate(context));

            if (context.TrayOpened) {
                $currentTab.find('.tray-opened-flag').prop('checked', true);
            }
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });