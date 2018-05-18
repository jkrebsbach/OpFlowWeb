/**
 * /schedule.html page.
 */
define(['jquery',
    'handlebars',
    'lodash',
    'select2',
    'opflow/controller/debrief',
    'opflow/model/schedule',
    'opflow/model/room',
    'opflow/model/patient',
    'opflow/model/surgery',
    'text!opflow/view/case/app-content-header.html',
    'text!opflow/view/case/surgery-list.html'],
    function ($, hbr, lodash, select2, debriefController, schedule, room, patient, surgery, headerTemplate, surgeryTemplate) {

        //will be used to trace the date along
        var showDate = new Date();
        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            //PopulateDataTable();
            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(headerTemplate);
            var context = { opflow: OpFlow };

            // Insert the compiled app-header-template into the DOM.
            $('#content-app-heading').html(compiledHeader(context));

            $('#roomList').hide();

            $('#roomChecked').click(function (event) {
                if (this.checked) {
                    $('#roomList').show();
                    getRoomList();
                }
            });

            $('#roomList').on('change', function () {
                executeSearch();
            });

            $('#activeTable').on('click', '.debrief-button', function (e) {
                loadDebriefDialog($(this));
            });

            $('.date-button').on('click', function (e) {
                selectDate($(this));
            });

            $('#userChecked').click(function (event) {
                if (this.checked) {
                    $('#roomList').hide();
                    executeSearch();
                }
            });

            //Using showDate, we check the day of the week, and populate the calendar on initilization
            loadDates();
            executeSearch();

        };

        var loadDebriefDialog = function (button) {
            var surgeryId = button.data('surgery-id');
            surgery.get(surgeryId, function (data) {
                surgery.map(data);

                debriefController.loadSurgeryDebriefData(surgery);
                $('#surgery-debrief-modal').modal('show');
            });
        };

        var selectDate = function (button) {
            $('.date-button').css('background', 'white');
            $(button).css('background', 'yellow');

            var date = button.data('date');
            showDate = showDate.findDay(showDate.getDay() * -1 + date);

            executeSearch();
        };

        $('#backWeek').click(function () {

            showDate = showDate.subtractWeek();
            loadDates();

            executeSearch();
        });

        $('#nextWeek').click(function () {
            showDate = showDate.addWeek();
            loadDates();

            executeSearch();
        });

        //Grab the day and add days for next button
        Date.prototype.addDays = function (daysToAdd) {
            var dat = new Date(this.valueOf());
            dat.setDate(dat.getDate() + daysToAdd);
            var dateNumber = dat.getDate();
            return dateNumber;
        }

        Date.prototype.addWeek = function () {
            var dat = new Date(this.valueOf());
            dat.setDate(dat.getDate() + 7);
            return dat;
        }

        Date.prototype.subtractWeek = function () {
            var dat = new Date(this.valueOf());
            dat.setDate(dat.getDate() - 7);
            return dat;
        }

        Date.prototype.findDay = function (daysToAdd) {
            var dat = new Date(this.valueOf());
            dat.setDate(dat.getDate() + daysToAdd);
            return dat;
        }

        var loadDates = function () {
            //Grab months and year automatically to apply to page, need to list them out in an array or they won't appear in words
            var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            $('#month').html(months[showDate.getMonth()]);
            $('#year').html(showDate.getFullYear());

            //set all elements in table to not bold, just in case they were set to bold already
            $('.date-button').css('font-weight', '');

            var dayOfWeek = showDate.getDay();

            $('.date-button[data-date=' + dayOfWeek + ']')
                .css('font-weight', 'Bold')
                .css('background', 'yellow');

            $('#sundayDay').html(showDate.addDays(0 - dayOfWeek)); 
            $('#mondayDay').html(showDate.addDays(1 - dayOfWeek));
            $('#tuesdayDay').html(showDate.addDays(2 - dayOfWeek));
            $('#wednesdayDay').html(showDate.addDays(3 - dayOfWeek));
            $('#thursdayDay').html(showDate.addDays(4 - dayOfWeek));
            $('#fridayDay').html(showDate.addDays(5 - dayOfWeek));
            $('#saturdayDay').html(showDate.addDays(6 - dayOfWeek));
        }

        //API Calls below
        var executeSearch = function () {
            var roomId = $('#roomList').val();

            //Have to format into datetime for db: YYYY-MM-DDT00:00:00
            var dateParm = showDate.getFullYear() + '-' + (showDate.getMonth() + 1) + '-' + showDate.getDate() + ' 00:00:00';

            //alert(dateParm);
            if ($('#' + 'roomChecked').is(":checked")) {
                surgery.roomSchedule(
                    roomId,
                    dateParm,
                    function (data) {
                        populateSchedule(data);
                    }
                );
            }
            else {
                surgery.getCases(
                    dateParm,
                    function (data) {
                        populateSchedule(data);
                    }
                );
            }
        }

        function populateSchedule(scheduleData) {
            $("#activeTable td").remove();
            $("#openTable td").remove();

            var patients = new Array();
            $.each(scheduleData, function(i, schedule) {
                patients.push(schedule.PatientID);
            });

            //run through and check if active, and write that out, or inactive, and write that out
            patient.getList(JSON.stringify(patients), function (data) {

                $.each(scheduleData, function (i, schedule) {
                    schedule.openCase = schedule.SurgeryStatus == 'O';
                    schedule.Patient = _.find(data, { 'PatientID': schedule.PatientID });
                });

                var compiledHeader = hbr.compile(surgeryTemplate);
                $('#activeTable').html(compiledHeader(scheduleData));
            });
        }


        function getRoomList() {
            room.get(
                null, null, function (data) {
                    $('#roomList').empty();
                    $.each(data, function (i, item) {
                        $('#roomList').append($('<option>', {
                            value: item.RoomID,
                            text: item.RoomDescription
                        }));
                    });

                    executeSearch();
                }
            );
        }

        // Initialize the page.
        init();

        // Public API
        return {};
    });