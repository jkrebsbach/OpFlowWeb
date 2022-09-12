 /**
 * /cases.html page.
 */
define(['jquery',
        'handlebars',
        'lodash',
        'select2',
        'moment',
        'datepicker',
        'opflow/controller/debrief',
        'opflow/controller/room-schedule',
        'opflow/controller/team-assignment-partial',
        'opflow/controller/tray-rationalization-partial',
        'opflow/model/cards',
        'opflow/model/patient',
        'opflow/model/surgery',
        'opflow/model/specialty',
        'text!opflow/view/cases/schedule-table-template.html',
        'text!opflow/view/schedule/room-table-template.html',
    'text!opflow/view/cases/search-table-template.html',
    'text!opflow/view/cases/edit-surgery-template.html',
        'text!opflow/view/cases/surgery-list.html',
        'text!opflow/view/tray-rationalization/tray-audit-search-modal.html'],
    function (
        $,
        hbr,
        lodash,
        select2,
        moment,
        datepicker,
        debriefController,
        roomScheduleController,
        teamAssignmentController,
        trayRationalizationPartial,
        cards,
        patient,
        surgery,
        specialty,
        scheduleTableTemplate,
        roomTableTemplate, 
        searchCriteriaTemplate,
        editSurgeryTemplate,
        surgeryTemplate,
        auditSearchModal) {

        //will be used to trace the date along
        var showDate = new Date();

        var caseSortField = 'ScheduleTime';
        var caseSortDir = 'asc';
        var cachedData = null;

        var compiledAuditSearch = hbr.compile(auditSearchModal);
        
        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            var $searchTab = $('#search-tab');
            var $scheduleTab = $('#schedule-tab');

            // vendor has special view
            if (OpFlow.AuthorizedUser.RoleID == 10) {
                $('.vendor-restricted').hide();
            }

            $('.search-criteria').on('shown.bs.tab', 'a[data-toggle="tab"]', function (e) {
                var target = $(e.target).attr("href"); // activated tab
                if (target == '#search-tab') {
                    //executeCaseSearch();
                } else if(target == '#rooms-tab') {
                    roomScheduleController.centerTime();
                } else {
                    //executeScheduleSearch();
                }
            });

            $searchTab.on('change', '.search-specialty', executeSurgeonSearch);
            $searchTab.on('change', '.search-room-group', executeRoomGroupSearch);

            $searchTab.on('click', '#searchCaseButton', executeCaseSearch);
            $searchTab.on('click', '.clear-search-button', clearCaseSearch);

            $searchTab.on('click', '.sort-arrow', sortCases);
            $scheduleTab.on('click', '.sort-arrow', sortCases);

            $searchTab.on('click', '.tray-schedule-btn', trayAuditSelect);
            $scheduleTab.on('click', '.tray-schedule-btn', trayAuditSelect);

            $searchTab.on('click', '.change-card-btn', changeCard);
            $scheduleTab.on('click', '.change-card-btn', changeCard);

            $scheduleTab.on('change', '#scheduleRoom', function () {
                executeScheduleSearch();
            });

            $searchTab.on('click', '.surgery-select-all', function () {
                toggleSelectAll($(this));
            });

            $searchTab.on('click', '.update-assignment-button', function () {
                showTeamAssignmentDialog($(this));
            });

            $scheduleTab.on('click', '.date-button', function (e) {
                selectDate($(this));
            });

            $scheduleTab.on('change', '.surgery-show-deleted', executeScheduleSearch);
            $scheduleTab.on('change', '.filter-type', executeScheduleSearch);
            $scheduleTab.on('change', '.search-count-status', executeScheduleSearch);

            $scheduleTab.on('click', '.backWeek', function () {
                showDate = showDate.subtractWeek();
                loadDates($('#schedule-tab'));

                executeScheduleSearch();
            });

            $scheduleTab.on('click', '.nextWeek', function () {
                showDate = showDate.addWeek();
                loadDates($('#schedule-tab'));

                executeScheduleSearch();
            });

            $scheduleTab.on('click', '.debrief-button', function (e) {
                loadDebriefDialog($(this));
            });

            $scheduleTab.on('click', '.review-button', function (e) {
                reviewSurgery($(this));
            });

            $scheduleTab.on('click', '.est-complete-button', function (e) {
                e.preventDefault();
                e.stopPropagation();

                showEditEstCompTime($(this));
            });

            $scheduleTab.on('click', '.edit-time-button', function (e) {
                e.preventDefault();
                e.stopPropagation();

                showEditSurgeryDetails($(this));
            });

            $scheduleTab.on('click', '.delete-surgery-button', function (e) {
                e.preventDefault();
                deleteSurgery($(this));
            });

            $scheduleTab.on('click', '.surgery-link', function(e) {
                openSurgery($(this));
            });

            $scheduleTab.on('click', '.surgery-select-all', function () {
                toggleSelectAll($(this));
            });

            $scheduleTab.on('click', '.update-assignment-button', function () {
                showTeamAssignmentDialog($(this));
            });

            $('#counts-audit-modal').on('click', '#add-audit-btn', function (e) {
                e.preventDefault();
                $('#counts-audit-modal').modal('hide');
                trayRationalizationPartial.showSearchAuditCase(e);
            });
            $('#counts-audit-modal').on('click', '#add-count-btn', function (e) {
                e.preventDefault();
                $('#counts-audit-modal').modal('hide');
                trayRationalizationPartial.showSearchCountCase(e);
            });

            $('#change-card-modal').on('click', '#save-card-btn', updateCard);
            $('#est-comp-time-modal').on('click', '#save-est-comp-time-btn', updateEstCompTime);
            $('#surgery-edit-modal').on('click', '#save-surgery-data-btn', updateSurgeryData);

            initPage();
        };

        var initPage = function() {

            surgery.getScheduleHeader(function (data) {

                data.PHILocation = OpFlow.AuthorizedUser.PHILocation;

                trayRationalizationPartial.init(data.Specialties, data.Trays, data.Surgeons, data.Questions, refreshAuditsModal);

                var $proposals = $('.configure-tray-select');
                $proposals.empty();
                $proposals.append($('<option></option>').val('').html('N/A'));

                $.each(data.Proposals, function (index, proposal) {
                    $proposals.append($('<option></option>').val(proposal.TrayProposalID)
                        .html(proposal.TrayName));
                });

                // Asynchronously load and compile the search criteria template for this page.
                var compiledScheduleTable = hbr.compile(scheduleTableTemplate);
                var compiledRoomsTable = hbr.compile(roomTableTemplate);
                var compiledSearchCriteria = hbr.compile(searchCriteriaTemplate);
                var compiledEditSurgery = hbr.compile(editSurgeryTemplate);
                
                teamAssignmentController.loadUsers(data.Users);

                // Insert the compiled app-header-template into the DOM.
                $('#tray-audit-modal').html(compiledAuditSearch(data));
                $('#schedule-tab').html(compiledScheduleTable(data));
                $('#rooms-tab').html(compiledRoomsTable(data));
                $('#search-tab').html(compiledSearchCriteria(data));
                $('#surgery-edit-modal').html(compiledEditSurgery(data));
                
                //Using showDate, we check the day of the week, and populate the calendar on initilization
                loadDates($('.search-criteria'));
                executeScheduleSearch();
                
                // vendor has special view
                if (OpFlow.AuthorizedUser.RoleID == 10) {
                    $('.vendor-restricted').hide();
                }

                var startDate = window.getParameterByName('startDate');
                var endDate = window.getParameterByName('endDate');
                if (startDate != null && endDate != null) {
                    $('.search-start').val(startDate);
                    $('.search-end').val(endDate);

                    $('a[href="#search-tab"]').tab('show');
                    executeCaseSearch();
                }

                $('.datepicker').datetimepicker({
                    format: 'MM/DD/YYYY'
                });

                $('.select2').select2({width: '400px'});
                $('#scheduleRoom').hide();
            });
        };


        var showTeamAssignmentDialog = function ($selectAllButton) {
            var $currentTable = $selectAllButton.closest('table');

            var selectedSurgeries = new Array();
            $.each($currentTable.find('.surgery-event'),
                function(i, surgeryEvent) {
                    var selected = $(surgeryEvent).find('.surgery-select').is(':checked');
                    if (selected) {
                        selectedSurgeries.push($(surgeryEvent).data('surgery-id'));
                    }
                });

            if (selectedSurgeries.length === 0) {
                alert('No surgeries selected');
                return;
            }

            teamAssignmentController.loadSurgeries(selectedSurgeries);
        };
        var trayAuditSelect = function (e) {
            e.preventDefault();

            $('#counts-audit-modal').modal('show');
        };
        var changeCard = function (e) {
            e.preventDefault();
            e.stopPropagation();

            var surgeonId = $(this).data('surgeon-id');
            var cardId = $(this).data('card-id');
            var surgeryId = $(this).data('surgery-id');

            var $modal = $('#change-card-modal');
            $modal.modal('show');
            var $button = $modal.find('#save-card-btn');
            $button.data('surgery-id', surgeryId);
            var $select = $modal.find('#surgeon-card');
            $select.empty();

            cards.search(null, surgeonId, null, null, null, function (data) {
                $.each(data, function (i, card) {
                    $select.append($('<option>', {
                        value: card.CardID,
                        text: card.CardDescription
                    }));
                });

                $select.val(cardId);
            });
        };
        var updateCard = function (e) {
            var $modal = $('#change-card-modal');

            var surgeryId = $modal.find('#save-card-btn').data('surgery-id');
            var cardId = $modal.find('#surgeon-card').val();

            surgery.assignCard(surgeryId, cardId, function (data) {
                $modal.modal('hide');
                refreshAuditsModal();
            });
        };
        var updateEstCompTime = function (e) {
            var estCompTime = $('#comp-hour').val() + ':' + $('#comp-minute').val();
            var surgeryId = $('#save-est-comp-time-btn').data('surgery-id');

            surgery.updateEstCompTime(surgeryId, estCompTime, function (data) {
                $('#est-comp-time-modal').modal('hide');
                refreshAuditsModal();
            });
        };
        var updateSurgeryData = function (e) {
            var $modal = $('#surgery-edit-modal');
            var scheduleDate = $modal.find('.schedule-date').val();
            var scheduleTime = $('#schedule-hour').val() + ':' + $('#schedule-minute').val();
            var roomId = $('#schedule-room').val();
            var surgeryId = $('#save-surgery-data-btn').data('surgery-id');

            var surgeryDateTime = scheduleDate + ' ' + scheduleTime;

            surgery.updateSurgeryProperties(surgeryId, roomId, surgeryDateTime, null, null, function (data) {
                $modal.modal('hide');
                refreshAuditsModal();
            });
        };
        var openSurgery = function(surgeryRow) {
            var surgeryId = surgeryRow.closest('tr').data('surgery-id');

            window.location = '/dashboard.html?surgeryId=' + surgeryId;
        };

        var toggleSelectAll = function(selectAllToggle) {
            var selected = selectAllToggle.is(':checked');

            $('.surgery-select').prop('checked', selected);
        };

        var loadDebriefDialog = function (button) {
            var surgeryId = button.data('surgery-id');
            surgery.get(surgeryId, function (data) {
                surgery.map(data);

                debriefController.loadSurgeryDebriefData(surgery);
                $('#surgery-debrief-modal').modal('show');
            });
        };

        var reviewSurgery = function (button) {
            var proceed = confirm('Is the review for this surgery complete?');

            if (!proceed)
                return;

            var surgeryId = button.data('surgery-id');
            var timestamp = moment().format('YYYY-MM-DD HH:mm');

            button.hide();
            button.closest('td').find('button.debrief-button').show();
            
            surgery.surgeonReviewComplete(surgeryId, timestamp, function (data) {
                // No action needed...
            });
        };

        var deleteSurgery = function ($button) {
            var proceed = confirm('Delete this surgery from Operative Flow?');

            if (!proceed)
                return;

            var surgeryId = $button.data('surgery-id');

            surgery.delete(surgeryId, function (data) {
                var activeTab = $('.nav-tabs li.active');
                if (activeTab.data('tab-name') == 'schedule-tab')
                    executeScheduleSearch();
                else
                    executeCaseSearch();
            });
        };

        var showEditEstCompTime = function ($button) {
            var surgeryId = $button.data('surgery-id');
            
            $('#comp-hour').val($button.data('hour'));
            $('#comp-minute').val($button.data('minute'));

            $('#save-est-comp-time-btn').data('surgery-id', surgeryId);
            $('#est-comp-time-modal').modal('show');
        };

        var showEditSurgeryDetails = function ($button) {
            var surgeryId = $button.data('surgery-id');

            var $modal = $('#surgery-edit-modal');
            $modal.find('.schedule-date').val($button.data('date'));
            $modal.find('#schedule-hour').val($button.data('hour'));
            $modal.find('#schedule-minute').val($button.data('minute'));
            $modal.find('#schedule-room').val($button.data('room'));

            $('#save-surgery-data-btn').data('surgery-id', surgeryId);
            $modal.modal('show');
        }

        var selectDate = function (button) {

            $('#schedule-tab').find('.date-button').css('background', 'white');
            $(button).css('background-color', '#5D9CEC');

            var date = button.data('date');
            showDate = showDate.findDay(showDate.getDay() * -1 + date);

            executeScheduleSearch();
        };


        //Grab the day and add days for next button
        Date.prototype.addDays = function(daysToAdd) {
            var dat = new Date(this.valueOf());
            dat.setDate(dat.getDate() + daysToAdd);
            var dateNumber = dat.getDate();
            return dateNumber;
        };

        Date.prototype.addWeek = function() {
            var dat = new Date(this.valueOf());
            dat.setDate(dat.getDate() + 7);
            return dat;
        };

        Date.prototype.subtractWeek = function() {
            var dat = new Date(this.valueOf());
            dat.setDate(dat.getDate() - 7);
            return dat;
        };

        Date.prototype.findDay = function(daysToAdd) {
            var dat = new Date(this.valueOf());
            dat.setDate(dat.getDate() + daysToAdd);
            return dat;
        };

        var loadDates = function ($container) {

            //Grab months and year automatically to apply to page, need to list them out in an array or they won't appear in words
            var months = [
                "January", "February", "March", "April", "May", "June", "July", "August", "September", "October",
                "November", "December"
            ];
            $container.find('.month-label').html(months[showDate.getMonth()]);
            $container.find('.year-label').html(showDate.getFullYear());

            //set all elements in table to not bold, just in case they were set to bold already
            $container.find('.date-button').css('font-weight', '');

            var dayOfWeek = showDate.getDay();

            $container.find('.date-button[data-date=' + dayOfWeek + ']')
                .css('font-weight', 'Bold')
                .css('background-color', '#5D9CEC');

            $container.find('.sundayDay').html(showDate.addDays(0 - dayOfWeek));
            $container.find('.mondayDay').html(showDate.addDays(1 - dayOfWeek));
            $container.find('.tuesdayDay').html(showDate.addDays(2 - dayOfWeek));
            $container.find('.wednesdayDay').html(showDate.addDays(3 - dayOfWeek));
            $container.find('.thursdayDay').html(showDate.addDays(4 - dayOfWeek));
            $container.find('.fridayDay').html(showDate.addDays(5 - dayOfWeek));
            $container.find('.saturdayDay').html(showDate.addDays(6 - dayOfWeek));
        };

        var executeSurgeonSearch = function () {
            var $searchTab = $('#search-tab');

            var $searchSurgeon = $('.search-surgeon');
            $searchSurgeon.prop("disabled", false);
            var specialtyId = $searchTab.find('.search-specialty').val();

            specialty.getSurgeonBySpecialty(specialtyId, function (data) {
                $searchSurgeon.empty();
                $searchSurgeon.append($('<option value=""></option>'));
                $.each(data, function (i, item) {
                    $searchSurgeon.append($('<option>', {
                        value: item.UserID,
                        text: item.LastName
                    }));
                });
            });
        };

        var refreshAuditsModal = function () {
            executeScheduleSearch();
            executeCaseSearch();
        };            

        var executeRoomGroupSearch = function () {
            var $searchTab = $('#search-tab');

            var $searchRoom = $searchTab.find('.search-room');
            var roomGroupId = $searchTab.find('.search-room-group').val();
            $searchRoom.val('');

            $.each($searchRoom.find('option'), function (i, item) {
                var $option = $(item);
                if ($option.val() == '' || roomGroupId == '' || $option.data('group-id') == roomGroupId) {
                    $option.removeAttr('disabled').show();
                } else {
                    $option.attr('disabled', 'disabled').hide();
                }
            });
        };

        var clearCaseSearch = function() {
            $('.search-specialty').val('');
            $('.search-room').val('');
            $('.search-surgeon').val('');
            $('.search-patient').val('');
            $('.search-start').val('');
            $('.search-end').val('');
            $('.search-count-status').val('');

            $('.search-surgeon').empty();
            $('.search-surgeon').append('<option value="">Select Specialty First</option>');
        };

        var sortCases = function (e) {
            e.preventDefault();

            var $target = $(this);
            caseSortField = $target.data('sort-by');
            caseSortDir = $target.data('sort-dir');

            var $resultsTable = $target.closest('.tab-pane').find('table tbody');

            populateSchedule(cachedData, $resultsTable);
        };

        var executeCaseSearch = function () {
            var $searchTab = $('#search-tab');
            var specialtyId = $searchTab.find('.search-specialty').val();
            var roomGroupId = $searchTab.find('.search-room-group').val();
            var roomId = $searchTab.find('.search-room').val();
            var surgeonId = $searchTab.find('.search-surgeon').val();
            var procedureId = $searchTab.find('.search-procedure').val();
            var countStatus = $searchTab.find('.search-count-status').val();
            var showDeleted = $searchTab.find('.surgery-show-deleted').is(':checked');

            var startDate = $searchTab.find('.search-start').val();
            var endDate = $searchTab.find('.search-end').val();

            var $resultsTable = $('#search-table');
            $resultsTable.html('searching...');

            if (specialtyId == '' &&
                roomGroupId == '' &&
                roomId == '' &&
                procedureId == '' &&
                startDate == '' &&
                endDate == '') {
                return 'Must provide a search criteria'; 
            }

            surgery.searchCases(
                specialtyId,
                surgeonId,
                roomGroupId,
                roomId,
                procedureId,
                countStatus,
                showDeleted,
                startDate,
                endDate,
                function (data) {
                    cachedData = data;
                    populateSchedule(data, $resultsTable);
                }
            );
        };

        var executeScheduleSearch = function () {
            $('.search-patient').val(''); // would have unwanted effects if left populated
            
            // Have to format into datetime for db: YYYY-MM-DDT00:00:00
            var dateParm = showDate.getFullYear() + '-' + (showDate.getMonth() + 1) + '-' + showDate.getDate() + ' 00:00:00';
            var $resultsTable = $('#schedule-table');

            var showDeleted = $('#schedule-tab').find('.surgery-show-deleted').is(':checked');
            var countStatus = $('#schedule-tab').find('.search-count-status').val();
            
            $resultsTable.html('searching...');
            surgery.getCases(dateParm, showDeleted, countStatus, function (data) {
                cachedData = data;
                populateSchedule(data, $resultsTable);
            });
        };

        var populateSchedule = function (scheduleData, $resultsTable) {
            if (scheduleData == null)
                return;

            var dailyCounts, dailyAudits; dailyCounts = dailyAudits = 0;            

            $.each(scheduleData, function (idx, group) {
                group.Schedule = _.orderBy(group.Schedule, [caseSortField], [caseSortDir]);
                group.Schedule = applyTargetFilters(group.Schedule);
                group.Schedule = applyRoomGroupFilters(group.Schedule);

                $.each(group.Schedule, function (i, schedule) {
                    var surgeryUser = _.find(schedule.SurgeryUsers, { UserID: OpFlow.AuthorizedUser.UserID });

                    schedule.openCase = schedule.SurgeryStatus == 'O';
                    schedule.needReview = (surgeryUser != null && surgeryUser.RoleID == 1 && surgeryUser.SurgeryReview == null);

                    dailyCounts += schedule.CountSurgery ? 1 : 0;
                    dailyAudits += schedule.AuditSurgery ? 1 : 0;

                    if (schedule.SurgeryCountType != null) {
                        // Counted surgery - when audit blue, else lightblue
                        schedule.showAudit = schedule.AuditSurgery ? 'background-color:blue;color: white;' : 'background-color:lightblue;';
                    } else {
                        if (schedule.AuditSurgery)
                            schedule.showAudit = 'background-color:pink;';
                        else if (schedule.CountSurgery)
                            schedule.showCount = 'background-color:lightgreen;';
                        else if (schedule.SurgeryStatus == 'X')
                            schedule.showDeleted = 'background-color:orange;';
                    }
                });
            });

            $('#daily-counts').html(dailyCounts);
            $('#daily-audits').html(dailyAudits);

            var compiledHeader = hbr.compile(surgeryTemplate);
            $resultsTable.html(compiledHeader(scheduleData));
        };

        var applyTargetFilters = function (scheduleData) {
            var priority = $('#priority-filter').val();
            
            var result = new Array();
            $.each(scheduleData, function (idx, surgery) {
                if (priority == '' ||
                    (surgery.PriorityStatus == priority
                        || surgery.SurgeonStatus == priority
                        || surgery.AuditStatus == priority))
                    result.push(surgery);
            });

            return result;
        }

        var applyRoomGroupFilters = function (scheduleData) {
            var roomGroupId = $('#room-group-filter').val();

            var result = new Array();
            $.each(scheduleData, function (idx, surgery) {
                if (roomGroupId == '' ||
                    (surgery.RoomGroupID == roomGroupId))
                    result.push(surgery);
            });

            return result;
        }

        // Initialize the page.
        init();

        // Public API
        return {};
    });