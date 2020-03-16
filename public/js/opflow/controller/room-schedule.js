/**
 * /schedule.html page.
 */
define(['jquery',
    'handlebars',
    'lodash',
    'select2',
    'moment',
        'opflow/model/room',
    'opflow/model/patient',
    'opflow/model/surgery',
        'opflow/model/specialty',
    'opflow/controller/communicator-partial',
    'text!opflow/view/schedule/surgery-chat-overview.html',
    'text!opflow/view/schedule/room-overview-template.html'], 
    function ($, hbr, lodash, select2, moment, room, patient, surgery, specialty, communicatorPartial, surgeryOverviewTemplate, roomOverviewTemplate) {

        //will be used to trace the date along
        var showDate = new Date();
        var selectedDay = "";

        var rooms = [];

        var compiledSurgeryOverviewTemplate = hbr.compile(surgeryOverviewTemplate);
        var compiledRoomOverviewTemplate = hbr.compile(roomOverviewTemplate);
        
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {
        var $roomsTab = $('#rooms-tab');
        
        $roomsTab.on('click', '.search-case-button', function () {
            executeScheduleSearch();
        });

        $roomsTab.on('click', '.clear-search-button', function () {
            clearCaseSearch();
        });

        $roomsTab.on('change', '.search-specialty', function () {
            executeSurgeonSearch();
        });

        $roomsTab.on('change', '.search-room-group', function () {
            executeRoomGroupSearch();
        });

        $roomsTab.on('click', '.date-button', function (e) {
            selectDate($(this));
        });

        $roomsTab.on('click', '.backWeek', function () {
            showDate = showDate.subtractWeek();
            
            loadDates($('#rooms-tab'));

            executeScheduleSearch();
        });

        $roomsTab.on('click', '.nextWeek', function () {
            showDate = showDate.addWeek();

            loadDates($('#rooms-tab'));

            executeScheduleSearch();
        });

        $roomsTab.on('click', '.surgery-chat-btn', function (event) {
            event.preventDefault();

            var surgeryId = $(event.target).data('surgery-id');
            var patient = $(event.target).data('patient');
            loadSurgeryCommunication(surgeryId, patient);
        });

        initPage();
    };

    var initPage = function () {

        executeScheduleSearch();
    };

        var executeSurgeonSearch = function () {
            var $searchTab = $('#rooms-tab');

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

        var executeRoomGroupSearch = function () {
            var $roomsTab = $('#rooms-tab');

            var $searchRoom = $roomsTab.find('.search-room');
            var roomGroupId = $roomsTab.find('.search-room-group').val();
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

        var clearCaseSearch = function () {
            $('.search-specialty').val('');
            $('.search-room').val('');
            $('.search-room-group').val('');
            $('.search-surgeon').val('');
            $('.search-count-status').val(null).trigger('change');

            $('.search-surgeon').empty();
            $('.search-surgeon').append('<option value="">Select Specialty First</option>');

            executeRoomGroupSearch();
        };

    var executeScheduleSearch = function () {
        var $container = $('#rooms-tab');

        var specialtyId = $container.find('.search-specialty').val();
        var roomGroupId = $container.find('.search-room-group').val();
        var roomId = $container.find('.search-room').val();
        var surgeonId = $container.find('.search-surgeon').val();
        var countStatus = $container.find('.search-count-status').val();

        // Have to format into datetime for db: YYYY-MM-DDT00:00:00
        var surgeryDate = showDate.getFullYear() + '-' + (showDate.getMonth() + 1) + '-' + showDate.getDate() + ' 00:00:00';

        surgery.getRoomOverview(
            specialtyId,
            roomGroupId,
            roomId,
            surgeonId,
            surgeryDate,
            countStatus,
            function (data) {
                populateSchedule(data);
            }
        );
    };

    var selectDate = function (button) {
        $('#rooms-tab').find('.date-button').css('background', 'white');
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
            var $roomsTab = $('#rooms-tab');

            //Grab months and year automatically to apply to page, need to list them out in an array or they won't appear in words
            var months = [
                "January", "February", "March", "April", "May", "June", "July", "August", "September", "October",
                "November", "December"
            ];
            $roomsTab.find('.month-label').html(months[showDate.getMonth()]);
            $roomsTab.find('.year-label').html(showDate.getFullYear());

            //set all elements in table to not bold, just in case they were set to bold already
            $roomsTab.find('.date-button').css('font-weight', '');

            var dayOfWeek = showDate.getDay();

            $roomsTab.find('.date-button[data-date=' + dayOfWeek + ']')
                .css('font-weight', 'Bold')
                .css('background-color', '#5D9CEC');

            $roomsTab.find('.sundayDay').html(showDate.addDays(0 - dayOfWeek));
            $roomsTab.find('.mondayDay').html(showDate.addDays(1 - dayOfWeek));
            $roomsTab.find('.tuesdayDay').html(showDate.addDays(2 - dayOfWeek));
            $roomsTab.find('.wednesdayDay').html(showDate.addDays(3 - dayOfWeek));
            $roomsTab.find('.thursdayDay').html(showDate.addDays(4 - dayOfWeek));
            $roomsTab.find('.fridayDay').html(showDate.addDays(5 - dayOfWeek));
            $roomsTab.find('.saturdayDay').html(showDate.addDays(6 - dayOfWeek));
    };

    var populateSchedule = function (scheduleData) {
        if (scheduleData == null)
            return;

        $.each(scheduleData, function (i, roomOverview) {
            $.each(roomOverview.RoomSummary, function (index, schedule) {
                schedule.openCase = schedule.SurgeryStatus == 'O';
            });
        });

        $('#rooms-table').html(compiledRoomOverviewTemplate(scheduleData));
    };

        
    // Initialize the page.
    init();

    // Public API
    return {

        centerTime : function () {
            // scroll current hour into view
            var hour = moment().hour();
            var $hourCell = $('.rooms-table th[data-hour="' + hour + '"]');
            if ($hourCell.length > 0) {
                $hourCell[0].scrollIntoView();
            }
        }
    };
});