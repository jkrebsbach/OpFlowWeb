/**
 * /cases.html page.
 */
define(['jquery',
    'handlebars',
    'lodash',
    'opflow/controller/debrief',
    'opflow/controller/team-assignment-partial',
    'opflow/model/schedule',
    'opflow/model/room',
    'opflow/model/patient',
    'opflow/model/surgery',
    'opflow/model/specialty',
    'moment',
    'datepicker',
    'text!opflow/view/cases/search-criteria-template.html',
    'text!opflow/view/cases/surgery-list.html'],
    function (
        $,
        hbr,
        lodash,
        debriefController,
        teamAssignmentController,
        schedule,
        room,
        patient,
        surgery,
        specialty,
        moment,
        datepicker,
        searchCriteriaTemplate,
        surgeryTemplate
        ) {

        //will be used to trace the date along
        var showDate = new Date();
        
        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            var $searchCriteria = $('.search-criteria');

            $searchCriteria.on('click', '#roomChecked', function (event) {
                if (this.checked) {
                    $('#scheduleRoom').show();
                    executeScheduleSearch();
                }
            });

            $searchCriteria.on('click', '#userChecked', function (event) {
                if (this.checked) {
                    $('#scheduleRoom').hide();
                    executeScheduleSearch();
                }
            });

            $('.search-criteria').on('shown.bs.tab', 'a[data-toggle="tab"]', function (e) {
                var target = $(e.target).attr("href"); // activated tab
                if (target == '#search-tab') {
                    executeCaseSearch();
                } else {
                    executeScheduleSearch();
                }
            });

            $searchCriteria.on('change', '#search-specialty', function () {
                executeSurgeonSearch();
            });

            $searchCriteria.on('change', '#scheduleRoom', function () {
                executeScheduleSearch();
            });

            $searchCriteria.on('click', '#searchCaseButton', function () {
                executeCaseSearch();
            });

            $searchCriteria.on('click', '#clearSearchButton', function () {
                clearCaseSearch();
            });

            $searchCriteria.on('click', '.date-button', function (e) {
                selectDate($(this));
            });

            $searchCriteria.on('click', '#backWeek', function () {
                showDate = showDate.subtractWeek();
                loadDates();
                executeScheduleSearch();
            });

            $searchCriteria.on('click', '#nextWeek', function () {
                showDate = showDate.addWeek();
                loadDates();

                executeScheduleSearch();
            });

            var $activeTable = $('#activeTable');

            $activeTable.on('click', '.debrief-button', function (e) {
                loadDebriefDialog($(this));
            });

            $activeTable.on('click', '.review-button', function (e) {
                reviewSurgery($(this));
            });

            $activeTable.on('click', '.delete-surgery-button', function (e) {
                e.preventDefault();
                deleteSurgery($(this));
            });

            $activeTable.on('click', '.surgery-link', function(e) {
                openSurgery($(this));
            });

            $('.surgery-select-all').on('click', function () {
                toggleSelectAll($(this));
            });

            $('.update-assignment-button').on('click', function () {
                showTeamAssignmentDialog();
            });

            initPage();
        };

        var initPage = function() {

            schedule.getHeader(function (data) {

                // Asynchronously load and compile the search criteria template for this page.
                var criteriaTemplate = hbr.compile(searchCriteriaTemplate);

                teamAssignmentController.loadUsers(data.Users);

                // Insert the compiled app-header-template into the DOM.
                $('.search-criteria').html(criteriaTemplate(data));

                //Using showDate, we check the day of the week, and populate the calendar on initilization
                loadDates();
                executeScheduleSearch();

                $('.datepicker').datetimepicker({
                    format: 'MM/DD/YYYY'
                });

                $('#scheduleRoom').hide();
            });
        };


        var showTeamAssignmentDialog = function() {
            var selectedSurgeries = new Array();
            $.each($('.surgery-event'),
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

        var deleteSurgery = function (button) {
            var proceed = confirm('Delete this surgery from Operative Flow?');

            if (!proceed)
                return;

            var surgeryId = button.data('surgery-id');

            surgery.delete(surgeryId, function (data) {
                var activeTab = $('.nav-tabs li.active');
                if (activeTab.data('tab-name') == 'schedule-tab')
                    executeScheduleSearch();
                else
                    executeCaseSearch();
            });
        };

        var selectDate = function (button) {
            $('.date-button').css('background', 'white');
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

        var loadDates = function() {
            //Grab months and year automatically to apply to page, need to list them out in an array or they won't appear in words
            var months = [
                "January", "February", "March", "April", "May", "June", "July", "August", "September", "October",
                "November", "December"
            ];
            $('#month').html(months[showDate.getMonth()]);
            $('#year').html(showDate.getFullYear());

            //set all elements in table to not bold, just in case they were set to bold already
            $('.date-button').css('font-weight', '');

            var dayOfWeek = showDate.getDay();

            $('.date-button[data-date=' + dayOfWeek + ']')
                .css('font-weight', 'Bold')
                .css('background-color', '#5D9CEC');

            $('#sundayDay').html(showDate.addDays(0 - dayOfWeek));
            $('#mondayDay').html(showDate.addDays(1 - dayOfWeek));
            $('#tuesdayDay').html(showDate.addDays(2 - dayOfWeek));
            $('#wednesdayDay').html(showDate.addDays(3 - dayOfWeek));
            $('#thursdayDay').html(showDate.addDays(4 - dayOfWeek));
            $('#fridayDay').html(showDate.addDays(5 - dayOfWeek));
            $('#saturdayDay').html(showDate.addDays(6 - dayOfWeek));
        };

        var executeSurgeonSearch = function () {
            $("#search-surgeon").prop("disabled", false);
            var specialtyId = $('#search-specialty').val();

            specialty.getSurgeonBySpecialty(specialtyId, function (data) {
                var searchSurgeon = $('#search-surgeon');
                searchSurgeon.empty();
                searchSurgeon.append($('<option value=""></option>'));
                $.each(data, function (i, item) {
                    searchSurgeon.append($('<option>', {
                        value: item.UserID,
                        text: item.LastName
                    }));
                });
            });
        };

        var clearCaseSearch = function() {
            $('#search-specialty').val('');
            $('#search-room').val('');
            $('#search-surgeon').val('');
            $('#search-patient').val('');
            $('#search-start').val('');
            $('#search-end').val('');


            $('#search-surgeon').empty();
            $('#search-surgeon').append('<option value="">Select Specialty First</option>');
        };

        var executeCaseSearch = function () {
            var specialtyId = $('#search-specialty').val();
            var roomId = $('#search-room').val();
            var surgeonId = $('#search-surgeon').val();
            var bundleId = $('#search-bundle').val();
            var procedureId = $('#search-procedure').val();

            var startDate = $('#search-start').val();
            var endDate = $('#search-end').val();

            if (specialtyId == '' &&
                roomId == '' &&
                bundleId == '' &&
                procedureId == '' &&
                startDate == '' &&
                endDate == '') {
                return 'Must provide a search criteria'; 
            }

            surgery.searchCases(
                surgeonId,
                roomId,
                bundleId,
                procedureId,
                startDate,
                endDate,
                function (data) {
                    populateSchedule(data);
                }
            );
        };

        var executeScheduleSearch = function () {
            $('#search-patient').val(''); // would have unwanted effects if left populated
            var roomId = $('#scheduleRoom').val();

            // Have to format into datetime for db: YYYY-MM-DDT00:00:00
            var dateParm = showDate.getFullYear() + '-' + (showDate.getMonth() + 1) + '-' + showDate.getDate() + ' 00:00:00';

            if ($('#roomChecked').is(":checked")) {
                surgery.roomSchedule(
                    roomId,
                    dateParm,
                    function (data) {
                        populateSchedule(data);
                    }
                );
            } else {
                surgery.getCases(
                    dateParm,
                    function (data) {
                        populateSchedule(data);
                    }
                );
            }
        };

        var populateSchedule = function (scheduleData) {
            if (scheduleData == null)
                return;

            $("#activeTable td").remove();
            $("#openTable td").remove();

            var patients = new Array();
            $.each(scheduleData, function(i, schedule) {
                patients.push(schedule.PatientID);
            });

            //run through and check if active, and write that out, or inactive, and write that out
            patient.getList(JSON.stringify(patients), function (data) {
                var patientFilter = $('#search-patient').val().toLowerCase();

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

                    schedule.showPatient = (patientFilter === '' || lastName.indexOf(patientFilter) !== -1
                        || firstName.indexOf(patientFilter) !== -1) ? '' : 'display:none';
                });

                var compiledHeader = hbr.compile(surgeryTemplate);
                $('#activeTable').html(compiledHeader(scheduleData));
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });