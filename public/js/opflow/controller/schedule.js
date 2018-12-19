/**
 * /schedule.html page.
 */
define(['jquery',
    'handlebars',
    'lodash',
    'select2',
    'moment',
    'opflow/model/patient',
    'opflow/model/surgery',
    'opflow/controller/communicator-partial',
    'text!opflow/view/schedule/app-content-header.html',
    'text!opflow/view/schedule/surgery-chat-overview.html',
    'text!opflow/view/schedule/room-overview-template.html'], 
    function ($, hbr, lodash, select2, moment, patient, surgery, communicatorPartial, headerTemplate, surgeryOverviewTemplate, roomOverviewTemplate) {

        //will be used to trace the date along
        var showDate = new Date();
        var selectedDay = "";

        var compiledSurgeryOverviewTemplate = hbr.compile(surgeryOverviewTemplate);
        var compiledRoomOverviewTemplate = hbr.compile(roomOverviewTemplate);
        
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {
        var $searchCriteria = $('.search-criteria');

        // scroll current hour into view
        var hour = moment().hour();
        var $hourCell = $('.schedule-table th[data-hour="' + hour + '"]');
        if ($hourCell.length > 0) {
            $hourCell[0].scrollIntoView();
        }

        $('#roomList').hide();

        $('#roomChecked').click(function(event) {   
            if(this.checked) {
                $('#roomList').show();
                getRoomList();
            }
        });

        $searchCriteria.on('change', '#scheduleRoom', function () {
            executeScheduleSearch();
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

        $searchCriteria.on('click', '#userChecked', function (event) { 
            if(this.checked) {
                $('#roomList').hide();
                executeScheduleSearch();
            }
        });

        $('#activeTable').on('click', '.surgery-chat-btn', function (event) {
            event.preventDefault();

            var surgeryId = $(event.target).data('surgery-id');
            var patient = $(event.target).data('patient');
            loadSurgeryCommunication(surgeryId, patient);
        });

        initPage();
    };

    var initPage = function() {

        surgery.getScheduleHeader(function(data) {
            // Insert the compiled app-header-template into the DOM.
            var compiledHeader = hbr.compile(headerTemplate);
            $('.search-criteria').html(compiledHeader(data));

            //Using showDate, we check the day of the week, and populate the calendar on initilization
            loadDates();
            executeScheduleSearch();

            $('#scheduleRoom').hide();
        });
    };

        var loadSurgeryCommunication = function(surgeryId, patient) {
            $('#surgery-chat-modal').modal('show');

            communicatorPartial.init(surgeryId, null, null); 

            surgery.get(surgeryId, function (data) {
                var context = {
                    Surgery: data,
                    Patient: patient
                }
                $('#surgery-chat-overview').html(compiledSurgeryOverviewTemplate(context));
            });
        };

    var executeScheduleSearch = function () {
        $('#search-patient').val(''); // would have unwanted effects if left populated
        var specialtyId = $('#search-specialty').val();
        var roomId = $('#search-room').val();
        var surgeonId = $('#search-surgeon').val();
        var bundleId = $('#search-bundle').val();
        var procedureId = $('#search-procedure').val();
        
        // Have to format into datetime for db: YYYY-MM-DDT00:00:00
        var surgeryDate = showDate.getFullYear() + '-' + (showDate.getMonth() + 1) + '-' + showDate.getDate() + ' 00:00:00';

        surgery.getRoomOverview(
            specialtyId,
            roomId,
            surgeonId,
            bundleId,
            procedureId,
            surgeryDate,
            function (data) {
                populateSchedule(data);
            }
        );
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

    var populateSchedule = function (scheduleData) {
        if (scheduleData == null)
            return;

        //run through and check if active, and write that out, or inactive, and write that out
        var patientFilter = $('#search-patient').val().toLowerCase();

        $.each(scheduleData, function (i, roomOverview) {
            $.each(roomOverview.RoomSummary, function (index, schedule) {
                schedule.openCase = schedule.SurgeryStatus == 'O';

                var lastName = '';
                var firstName = '';
                if (schedule.Patient != null && schedule.Patient.LastName != null)
                    lastName = schedule.Patient.LastName.toLowerCase();
                if (schedule.Patient != null && schedule.Patient.FirstName != null)
                    firstName = schedule.Patient.FirstName.toLowerCase();

                schedule.showPatient = (patientFilter === '' || lastName.indexOf(patientFilter) !== -1
                    || firstName.indexOf(patientFilter) !== -1) ? '' : 'display:none';
            });
        });

        $('#activeTable').html(compiledRoomOverviewTemplate(scheduleData));
    };
        
    // Initialize the page.
    init();

    // Public API
    return {};
});