/**
 * /dashboard.html page.
 */
define([
    'jquery',
    'handlebars',
    'downloadjs',
    'lodash',
    'select2',
    'moment',
    'text!opflow/view/dashboard/app-content-header.html',
    'text!opflow/view/dashboard/flow-step-template.html',
    'text!opflow/view/dashboard/card-historical-usage-template.html',
    'text!opflow/view/dashboard/new-search-item-template.html',
    'text!opflow/view/dashboard/new-create-item-template.html',
    'text!opflow/view/dashboard/tray-questions.html',
    'opflow/controller/debrief',
    'opflow/controller/card-item-edit',
    'opflow/controller/surgery-procedure',
    'opflow/controller/surgery-surgeon',
    'opflow/controller/team-assignment-partial',
    'opflow/controller/counts-partial',
    'opflow/model/cards',
    'opflow/model/dashboard',
    'opflow/model/flows',
    'opflow/model/item',
    'opflow/model/room',
    'opflow/model/surgery',
    'opflow/controller/communicator-partial',
    'opflow/controller/flow-partial',
    'opflow/controller/lightbox-controller',
    'opflow/controller/room-setup-partial',
    'text!opflow/view/partials/surgery-surgeon-list.html',
    'text!opflow/view/partials/surgery-user-grid.html',
    'text!opflow/view/partials/flow-procedure-list.html',
    'text!opflow/view/dashboard/room-summary.html',
    'text!opflow/view/counts/edit-counts-template.html',
    'text!opflow/view/card/shared-card-template.html',
    'text!opflow/view/partials/flow-step-instructions-template.html'
], function (
    $,
    hbr,
    downloadjs,
    lodash,
    select2,
    moment,
    headerTemplate,
    flowStepTemplate,
    cardHistoricalUsageTemplate,
    newSearchItemTemplate,
    newCreateItemTemplate,
    trayQuestionsTemplate,
    debriefController,
    cardItemEditController,
    surgeryProcedureController,
    surgerySurgeonController,
    teamAssignmentController,
    countsPartial,
    cards,
    dashboard,
    flows,
    item,
    room,
    surgery,
    communicatorPartial,
    flowPartial,
    lightboxPartial,
    roomSetupPartial,
    surgeryListTemplate,
    surgeryUserGridTemplate,
    flowProcedureListTemplate,
    roomSummaryTemplate,
    editCountsTemplate,
    cardTemplate,
    flowStepInstructionsTemplate
) 
{
    // Which card, flow, patient, and room are assigned to this surgery
    var surgeryId = window.currentSurgeryId();

    var roomSetup;

    var flowSteps = null;
    var collections = null;
    var proposedTrays = null;
    var curStep = null;
    var remainingTime = 0;

    var compiledHeaderTemplate = hbr.compile(headerTemplate);
    var compiledFlowStepTemplate = hbr.compile(flowStepTemplate);
    var compiledNewSearchItemTemplate = hbr.compile(newSearchItemTemplate);
    var compiledNewCreateItemTemplate = hbr.compile(newCreateItemTemplate);
    var compiledTrayQuestionsTemplate = hbr.compile(trayQuestionsTemplate);
    var compiledCountsTemplate = hbr.compile(editCountsTemplate);
    var compiledCardTemplate = hbr.compile(cardTemplate);
            
        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            $('#select-counts-modal .modal-body').html(compiledCountsTemplate({}));
            
            $('#select-counts-modal').on('click', '.update-use-count-button', function (e) {
                countsPartial.updateSurgeryItemUseCounts();
            });

            var $contentAppHeading = $('#content-app-heading');

            communicatorPartial.setupSurgeryChangedMethod(surgeryChanged);

            $('#exit').click(function () {
                screenfull.exit();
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
            //$contentAppHeading.on('click', '#select-counts-modal-link', function (e) {
            //  showSelectSurgeryCountsModal();
            //});
            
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

        var surgeryChanged = function (propertyName, surgeryId) {
            // redraw appropriate section of dashboard based on propertyName
            if (propertyName == 'FLOW') {
                loadSurgeryTimings();
            }
        };

        var updateStaffChanges = function (button) {
            var staffChange = $("input[name='staff-changes']:checked").val();
            surgery.StaffChange = staffChange;

            surgery.updateStaffChange(surgeryId, staffChange, function (data) {
                $('#surgery-staff-change-modal').modal('hide');
                renderStaffChanges();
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
            $('#select-counts-modal').modal('show');
            countsPartial.init(reloadCountsModal);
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

    var reloadCountsModal = function() {
        $('#select-counts-modal').modal('hide');
        $('#select-counts-modal').modal('show');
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

                surgery.getSurgeryDelayReasons(function (reasons) {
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
            $('.custom-delay-reason-pnl').removeClass('hidden');
            $('.choose-delay-reason-pnl').addClass('hidden');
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


        // Initialize the page.
        init();

        // Public API
        return {};
    });