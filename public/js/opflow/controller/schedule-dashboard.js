/**
 * /card-list.html page.
 */
define([
    'jquery',
    'handlebars',
    'text!opflow/view/schedule-dashboard/app-content-header.html',
<<<<<<< HEAD
    'text!opflow/view/schedule-dashboard/list.html',
    'opflow/model/communicator'
], function($, hbr, headerTemplate, listTemplate, communicator) {
=======
    'opflow/model/room',
    'opflow/model/rooms',
    'opflow/model/users',
    'opflow/model/surgery',
    'text!opflow/view/schedule-dashboard/results.html',
    'opflow/model/flows',
    'opflow/controller/flow-partial',
    'opflow/model/specialty',
    'text!opflow/view/partials/edit-surgery-modal.html'
], function(
    $,
    hbr,
    moment,
    headerTemplate,
    roomModel,
    roomsModel,
    usersModel,
    surgeryModel,
    resultsTemplate,
    flowModel,
    flowPartial,
    specialty,
    editSurgeryModal
    ) {

    var filterStartTime = moment();

    var compiledResultsTemplate = hbr.compile(resultsTemplate);

    var rooms;
>>>>>>> 7d252cadafdb44981b8533217960865bf4a1bcdf

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTemplate);
        var headerContext = { opflow: OpFlow };

<<<<<<< HEAD
        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(headerContext));

//        var listContext = {};
//        var compiledListTemplate = hbr.compile(listTemplate);
//        $('#flow-list-target').html(compiledListTemplate(listContext));
=======
        // jQuery object containing the DOM of filter results.
        var $searchResults = $('#search-results');

        var $contentAppHeading = $('#content-app-heading');

        $('#edit-surgery-modal').html(editSurgeryModal);

        // Load data into filter dropdowns
        roomModel.getGroups(function(roomGroups) {
            headerContext.roomGroups = roomGroups;
            usersModel.searchUsers(null, 1, function(surgeons) {
                headerContext.surgeons = surgeons;
                headerContext.filterDate = moment(filterStartTime).format('YYYY-MM-DD');

                // Populate the Specialty dropdown
                specialty.get(function(specialties) {
                    headerContext.specialties = specialties;

                    // Insert the compiled app-header-template into the DOM.
                    $contentAppHeading.html(compiledHeader(headerContext));

                    // Force and update of the Rooms dropdown
                    $('#room-group').trigger('room-group-selected');
                });
            });
        });

        // Update the Room dropdown when the Room Group selection changes.
        $contentAppHeading.on('change', '#room-group', function(e) {
            e.preventDefault();
            $(this).trigger('room-group-selected');
        });
        $contentAppHeading.on('room-group-selected', '#room-group', function(e) {
            roomModel.get($(this).val(), null, function(roomsData) {

                rooms = roomsData;

                var $roomsSelect = $('#room');
                $roomsSelect.find('option').remove();
                $.each(roomsData, function() {
                    var html = '<option value="' + this.RoomID + '">' + this.RoomDescription + '</option>';
                    $roomsSelect.append(html);
                });
                var html = '<option value="0" selected>None Selected</option>';
                $roomsSelect.append(html);
                $roomsSelect.val('');

                _refresh();
            });
        });

        // Event handler for date filter change (keep the time setting but update the date.
        $contentAppHeading.on('change', '#date-select', function(e) {
            var filterHour = filterStartTime.hour();
            filterStartTime = moment($(this).val());
            filterStartTime.hour(filterHour);
        });

        // Event handler for specialty dropdown
        $contentAppHeading.on('change', '.selector-specialty', function(e) {
            e.preventDefault();
            _refreshSurgeonsDropdown($(this).val());
        });

        // Event handler for search button
        $contentAppHeading.on('click', '#search-btn', function(e) {
            e.preventDefault();
            _refresh();
        });

        // Event handler for surgery information link
        $searchResults.on('click', '.surgery-info-btn', function(e) {
            e.preventDefault();

            // Get the flowId for the surgery
            surgeryModel.get($(this).data('surgery-id'), function(surgeryDetails) {
                // Get the total elapsed time of the flow associated with the surgery.

                flowPartial.setFlowId(surgeryDetails.FlowID);
                flowPartial.refreshPage();

                $('#surgery-info-modal').modal('show');

            });
        });

        // Event handler for surgery messaging link
        $searchResults.on('click', '.messaging-btn', function(e) {
            e.preventDefault();
            $('#messaging-modal').modal('show');
        });

        // Event handler for scroll left and scroll right arrows
        $searchResults.on('click', '#time-left-btn', function(e) {
            e.preventDefault();
            filterStartTime = filterStartTime.subtract(1, 'hours');
            _refresh();
        });
        $searchResults.on('click', '#time-right-btn', function(e) {
            e.preventDefault();
            filterStartTime = filterStartTime.add(1, 'hours');
            _refresh();
        });

        // Event handler for surgery edit button
        $searchResults.on('click', '.surgery-edit-btn', function(e) {
            e.preventDefault();
            showEditSurgeryModal($(this).data('surgery-id'));
        });

        $('#edit-surgery-modal').on('click', '.update-surgery-properties-button', function (e) {
            updateSurgeryProperties($(this).data('surgery-id'));
        });
    };

    /**
     * Update room / start time properties for a surgery
     */
    var updateSurgeryProperties = function (surgeryId) {
        var roomId = $('select.select-room').val();
        var startTime = $('select.surgery-start-time').val();
        var scheduleDate = $('input.surgery-schedule-date').val();
        var notificationUser = $('select.surgery-edit-broadcast').val();

        var surgeryDateTime = scheduleDate + ' ' + startTime;

        surgeryModel.updateSurgeryProperties(surgeryId, roomId, surgeryDateTime, notificationUser, function(data) {
            _refresh();
        });
    };

    /**
     * Displays the Edit Surgery modal
     */
    var showEditSurgeryModal = function (surgeryId) {

        $('.update-surgery-properties-button').data('surgery-id', surgeryId);

        $('#edit-surgery-modal').modal('show');
        // Load details for the selected surgery.
        surgeryModel.get(surgeryId, function(surgery) {
            roomsModel.find(function(roomsData) {
                $('select.select-room').empty();
                $.each(roomsData, function (i, item) {
                    $('select.select-room').append($('<option>', {
                        value: item.RoomID,
                        text: item.RoomDescription
                    }));
                });

                $('select.select-room').val(surgery.RoomID);
            });
            var startTime = moment(surgery.ScheduleDateTime).format('HH:mm');
            $('select.surgery-start-time').val(startTime);
            var scheduleDate = moment(surgery.ScheduleDateTime).format('MM/DD/YYYY');
            $('input.surgery-schedule-date').val(scheduleDate);
        });
    };

    /**
     * Refresh the Surgeons dropdown for the specialty
     * @param specialtyId
     * @private
     */
    var _refreshSurgeonsDropdown = function(specialtyId) {

        var $surgeonSelector = $('#surgeon').first();

        // Empty the current list
        $surgeonSelector.children().each(function() {
            $(this).remove();
        });

        // Load surgeons for the selected specialty from the API
        usersModel.searchUsersByOption(null, null, specialtyId, function(surgeons) {
            $.each(surgeons, function() {
                var $option = $('<option value="' + this.UserID + '">' + this.LastName + ', ' + this.FirstName + '</option>');
                $surgeonSelector.append($option);
            });
            $surgeonSelector.append($('<option value="">None Selected</option>'));
            $surgeonSelector.val('');
        });
    };

    /**
     * Calculates search results and refreshes the page.
     * @private
     */
    var _refresh = function() {

        var context = {};

        // Calculate the six times to display on the screen.
        var timeIntervals = [];
        var currentTimeInterval = filterStartTime.clone();
        var displayTimeIntervals = [];
        for (var i = 0; i < 10; i++) {
            timeIntervals.push(currentTimeInterval.format('YYYY-MM-DD HH:mm'));
            if (i % 2 == 0) {
                displayTimeIntervals.push(currentTimeInterval.format('h A'));
            }
            currentTimeInterval.add(30, 'minutes');
        }
        context.timeIntervals = timeIntervals;
        context.displayTimeIntervals = displayTimeIntervals;
        context.rooms = [];

        // Display only the room(s) selected.
        var selectedRoomId = $('#room').val();
        if (selectedRoomId == '' || selectedRoomId == 0 || selectedRoomId == null || selectedRoomId == ' ') {
            context.rooms = rooms;
        } else {
            for (var i = 0; i < rooms.length; i++) {
                if (rooms[i].RoomID == selectedRoomId) {
                    context.rooms.push(rooms[i]);
                    break;
                }
            }
        }


        for (var i = 0; i < context.rooms.length; i++) {
            context.rooms[i].surgeryStartTimes = [];
            for (var j = 0; j < context.timeIntervals.length; j++) {
                context.rooms[i].surgeryStartTimes[j] = {
                    scheduleTime:   context.timeIntervals[j],
                    surgeries: []
                };
            }
        }

        // Define search parameters
        var surgeonUserId = $('#surgeon').val();
        var roomId = $('#room').val();
        var begDate = filterStartTime.format('YYYY-MM-DD HH:mm');
        var endDate = currentTimeInterval.format('YYYY-MM-DD HH:mm');

        // Define null values for unspecified filters
        if (surgeonUserId == 0 || surgeonUserId == '') surgeonUserId = null;
        if (roomId == 0 || roomId == '') roomId = null;

        surgeryModel.searchCases(surgeonUserId, roomId, null, null, begDate, endDate, function(allSurgeries) {

            if (typeof allSurgeries == 'undefined') {
                // TODO: Display an empty schedule.
                return;
            }
            var timeIntervalStartTime;
            var surgeryStartTime;

            // Loop through all surgeries matching the filters.
            for (var allSurgeriesCounter = 0; allSurgeriesCounter < allSurgeries.length; allSurgeriesCounter++) {

                // Look for surgeries in each specified room.
                for (var contextRoomsCounter = 0; contextRoomsCounter < context.rooms.length; contextRoomsCounter++) {

                    // TODO: Replace RoomDescription with RoomID
                    if (allSurgeries[allSurgeriesCounter].RoomDescription == context.rooms[contextRoomsCounter].RoomDescription) {

                        // We found a surgery in this room.  Determine which time slot it belongs to.
                        for (var surgeryStartTimesCounter = 0; surgeryStartTimesCounter < context.rooms[contextRoomsCounter].surgeryStartTimes.length; surgeryStartTimesCounter++) {
                            timeIntervalStartTime = moment(context.rooms[contextRoomsCounter].surgeryStartTimes[surgeryStartTimesCounter].scheduleTime);
                            surgeryStartTime = moment(allSurgeries[allSurgeriesCounter].ScheduleTime);

                            if (surgeryStartTime.isSameOrAfter(timeIntervalStartTime) && surgeryStartTime.isBefore(timeIntervalStartTime.add(30, 'minutes'))) {

                                var theSurgeryId = allSurgeries[allSurgeriesCounter].SurgeryID;

                                // If we didn't do this, the counters would keep incrementing during the
                                // asynchronous ajax calls.  This code should really be refactored so that either the
                                // ajax calls are synchronous, or we just get everything we need right away from the
                                // API so these extra calls are not necessary.
                                var whichSurgery = allSurgeriesCounter;
                                var whichRoom = contextRoomsCounter;
                                var whichStartTime = surgeryStartTimesCounter;

                                // Get the flowId for the surgery
                                surgeryModel.get(theSurgeryId, function(surgeryDetails) {
                                    // Get the total elapsed time of the flow associated with the surgery.
                                    var surgeryFlowId = surgeryDetails.FlowID;

                                    flowModel.getDetails(surgeryFlowId, surgeryDetails.SurgeryID, function(flowDetails) {

                                        var elapsedTime = flowDetails.Flow.TotalMinutes;
                                        allSurgeries[whichSurgery].displayWidth = getDisplayWidth(elapsedTime);
                                        allSurgeries[whichSurgery].endTime = surgeryStartTime.add(elapsedTime, 'minutes').format('YYYY-MM-DD HH:mm');

                                        // The start time of the surgery falls within this schedule slot.
                                        context.rooms[whichRoom].surgeryStartTimes[whichStartTime].surgeries.push(allSurgeries[whichSurgery]);
                                    });
                                });
                            }
                        }
                    }
                }
            }

            // TODO: Use async ajax requests instead of waiting an arbitrary amount of time for the process to finish.
            window.setTimeout(function() {
                $('#search-results').html(compiledResultsTemplate(context));
            }, 1000);

        });


    };

    /**
     * Returns the CSS width property of the panel based on a surgery's start time and duration.
     * @param duration  int
     * @returns {number}
     */
    var getDisplayWidth = function(duration) {
        if (duration > 0 && duration < 30) {
            return 100;
        } else if (duration >= 30 && duration < 60) {
            return 200;
        } else if (duration >= 60 && duration < 90) {
            return 300;
        } else if (duration >= 90 && duration < 120) {
            return 400;
        } else if (duration >= 120 && duration < 150) {
            return 500;
        } else if (duration >= 150 && duration < 180) {
            return 600;
        } else if (duration >= 180 && duration < 210) {
            return 700;
        } else if (duration >= 210 && duration < 240) {
            return 800;
        } else if (duration >= 240 && duration < 270) {
            return 900;
        } else if (duration >= 270 && duration < 300) {
            return 1000;
        } else {
            return 200;
        }
    };

    /**
     * Retrieves the flow, calculates its entire estimated elapsed time in minutes, and passes that
     * value to the success callback.
     * @param flowId int
     * @param successCallback
     */
    var getElapsedTime = function(flowId, successCallback) {

    };

    /**
     * Returns the moment of the end time of the surgery, based on the provided start time and duration in minutes.
     * @param startTime moment
     * @param duration int
     * @returns {*}
     */
    var getEndTime = function(startTime, duration) {
        return moment();
>>>>>>> 7d252cadafdb44981b8533217960865bf4a1bcdf
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});