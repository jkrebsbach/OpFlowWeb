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
        surgeryTemplate,
        auditSearchModal) {

        //will be used to trace the date along
        var showDate = new Date();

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

            $searchTab.on('change', '.search-specialty', function () {
                executeSurgeonSearch();
            });

            $searchTab.on('change', '.search-room-group', function () {
                executeRoomGroupSearch();
            });

            $searchTab.on('click', '#searchCaseButton', function () {
                executeCaseSearch();
            });

            $searchTab.on('click', '.clear-search-button', function () {
                clearCaseSearch();
            });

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
                
                teamAssignmentController.loadUsers(data.Users);

                // Insert the compiled app-header-template into the DOM.
                $('#tray-audit-modal').html(compiledAuditSearch(data));
                $('#schedule-tab').html(compiledScheduleTable(data));
                $('#rooms-tab').html(compiledRoomsTable(data));
                $('#search-tab').html(compiledSearchCriteria(data));
                
                //Using showDate, we check the day of the week, and populate the calendar on initilization
                loadDates($('.search-criteria'));
                executeScheduleSearch();
                
                // vendor has special view
                if (OpFlow.AuthorizedUser.RoleID == 10) {
                    $('.vendor-restricted').hide();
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

            cards.search(null, surgeonId, null, function (data) {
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
            $('.search-count-status').val(null).trigger('change');

            $('.search-surgeon').empty();
            $('.search-surgeon').append('<option value="">Select Specialty First</option>');
        };

        var executeCaseSearch = function () {
            var $searchTab = $('#search-tab');
            var specialtyId = $searchTab.find('.search-specialty').val();
            var roomGroupId = $searchTab.find('.search-room-group').val();
            var roomId = $searchTab.find('.search-room').val();
            var surgeonId = $searchTab.find('.search-surgeon').val();
            var procedureId = $searchTab.find('.search-procedure').val();
            var countStatus = $searchTab.find('.search-count-status').val();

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
                surgeonId,
                roomGroupId,
                roomId,
                procedureId,
                countStatus,
                startDate,
                endDate,
                function (data) {
                    populateSchedule(data, $resultsTable);
                }
            );
        };

        var executeScheduleSearch = function () {
            $('.search-patient').val(''); // would have unwanted effects if left populated
            
            // Have to format into datetime for db: YYYY-MM-DDT00:00:00
            var dateParm = showDate.getFullYear() + '-' + (showDate.getMonth() + 1) + '-' + showDate.getDate() + ' 00:00:00';
            var $resultsTable = $('#schedule-table');

            var countStatus = $('#schedule-tab').find('.search-count-status').val();
            
            $resultsTable.html('searching...');
            surgery.getCases(dateParm, countStatus, function (data) {
                    populateSchedule(data, $resultsTable);
                });
        };

        var populateSchedule = function (scheduleData, $resultsTable) {
            if (scheduleData == null)
                return;
            
            var patients = new Array();
            $.each(scheduleData, function(i, schedule) {
                patients.push(schedule.PatientID);
            });

            scheduleData = applyTargetFilters(scheduleData);

            //run through and check if active, and write that out, or inactive, and write that out
            patient.getList(patients, function (data) {
                var patientFilter = $('.search-patient').val().toLowerCase();

                var dailyCounts, dailyAudits; dailyCounts = dailyAudits = 0;
                $.each(scheduleData, function (i, schedule) {
                    var surgeryUser = _.find(schedule.SurgeryUsers, { UserID: OpFlow.AuthorizedUser.UserID });

                    schedule.openCase = schedule.SurgeryStatus == 'O';
                    schedule.needReview = (surgeryUser != null && surgeryUser.RoleID == 1 && surgeryUser.SurgeryReview == null);
                    schedule.Patient = _.find(data, { 'PatientID': schedule.PatientID });

                    var lastName = '';
                    var firstName = '';
                    if (schedule.Patient != null && schedule.Patient.LastName != null)
                        lastName = schedule.Patient.LastName.toLowerCase();
                    if (schedule.Patient != null && schedule.Patient.FirstName != null)
                        firstName = schedule.Patient.FirstName.toLowerCase();

                    dailyCounts += schedule.CountSurgery ? 1 : 0;
                    dailyAudits += schedule.AuditSurgery ? 1 : 0;

                    schedule.showPatient = (patientFilter === '' || lastName.indexOf(patientFilter) !== -1
                        || firstName.indexOf(patientFilter) !== -1) ? '' : 'display:none;';
                    if (schedule.SurgeryCountType != null) {
                        // Counted surgery - when audit blue, else lightblue
                        schedule.showAudit = schedule.AuditSurgery ? 'background-color:blue;color: white;' : 'background-color:lightblue;';
                    } else {
                        schedule.showAudit = schedule.AuditSurgery ? 'background-color:pink;' : '';
                        schedule.showCount = schedule.CountSurgery ? 'background-color:lightgreen;' : '';
                    }
                });

                $('#daily-counts').html(dailyCounts);
                $('#daily-audits').html(dailyAudits);

                var compiledHeader = hbr.compile(surgeryTemplate);
                $resultsTable.html(compiledHeader(scheduleData));
            });
        };

        var applyTargetFilters = function (scheduleData) {
            var countPriority = $('#count-priority-filter').val();
            var auditPriority = $('#audit-priority-filter').val();
            
            var result = new Array();
            $.each(scheduleData, function (idx, surgery) {
                if ((countPriority == '' || surgery.ProposalStatus == priorityFilter) &&
                    (countPriority == '' || surgery.SurgeonStatus == priorityFilter) &&
                    (auditPriority == '' || surgery.AuditStatus == priorityFilter))
                    result.push(surgery);
            });

            return result;
        }

        // Initialize the page.
        init();

        // Public API
        return {};
    });