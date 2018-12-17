/**
 * /schedule.html page.
 */
define(['jquery',
    'handlebars',
    'lodash',
    'select2',
    'opflow/model/patient',
    'opflow/model/surgery',
    'text!opflow/view/schedule/app-content-header.html',
    'text!opflow/view/schedule/room-overview-template.html'], 
    function ($, hbr, lodash, select2, patient, surgery, headerTemplate, roomOverviewTemplate) {

    //will be used to trace the date along
    var showDate = new Date();
    var selectedDay = "";

    var compiledRoomOverviewTemplate = hbr.compile(roomOverviewTemplate);
        
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        //PopulateDataTable();
        // Asynchronously load and compile the content-app-header template for this page.
        
        var $searchCriteria = $('.search-criteria');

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

    var executeScheduleSearch = function () {
        $('#search-patient').val(''); // would have unwanted effects if left populated
        var roomId = $('#scheduleRoom').val();

        // Have to format into datetime for db: YYYY-MM-DDT00:00:00
        var dateParm = showDate.getFullYear() + '-' + (showDate.getMonth() + 1) + '-' + showDate.getDate() + ' 00:00:00';

        surgery.getRoomOverview(
            roomId,
            dateParm,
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
        $.each(scheduleData, function (i, roomOverview) {
            $.each(roomOverview.RoomSummary, function (index, schedule) {
                schedule.openCase = schedule.SurgeryStatus == 'O';
            });
        });

        $('#activeTable').html(compiledRoomOverviewTemplate(scheduleData));
    };
        
    // Initialize the page.
    init();

    // Public API
    return {};
});